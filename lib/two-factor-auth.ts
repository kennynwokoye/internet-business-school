import { createClientSupabase } from './supabase'
import * as crypto from 'crypto'

export interface TwoFactorBackupCode {
  code: string
  used: boolean
  usedAt?: string
}

export interface TwoFactorSetup {
  secret: string
  qrCodeUrl: string
  backupCodes: string[]
}

export class TwoFactorAuth {
  private static generateSecret(length: number = 32): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
    let result = ''
    const randomArray = new Uint8Array(length)
    
    if (typeof window !== 'undefined' && window.crypto) {
      window.crypto.getRandomValues(randomArray)
    } else {
      // Node.js fallback
      const nodeCrypto = require('crypto')
      randomArray.set(nodeCrypto.randomBytes(length))
    }
    
    for (let i = 0; i < length; i++) {
      result += chars[randomArray[i] % chars.length]
    }
    
    return result
  }

  private static generateBackupCodes(count: number = 8): string[] {
    const codes: string[] = []
    
    for (let i = 0; i < count; i++) {
      const code = Array.from({ length: 8 }, () => 
        Math.floor(Math.random() * 10)
      ).join('')
      codes.push(code)
    }
    
    return codes
  }

  static async setupTwoFactor(userId: string, appName: string = 'Internet Business School'): Promise<TwoFactorSetup> {
    const secret = this.generateSecret()
    const backupCodes = this.generateBackupCodes()
    
    // Generate QR code URL for TOTP apps like Google Authenticator
    const qrCodeUrl = `otpauth://totp/${encodeURIComponent(appName)}?secret=${secret}&issuer=${encodeURIComponent(appName)}`
    
    // Store in database (not enabled until user confirms)
    const supabase = createClientSupabase()
    await supabase
      .from('user_two_factor')
      .upsert({
        user_id: userId,
        secret: secret,
        backup_codes: backupCodes.map(code => ({ code, used: false })),
        enabled: false,
        created_at: new Date().toISOString()
      })
    
    return {
      secret,
      qrCodeUrl,
      backupCodes
    }
  }

  static async enableTwoFactor(userId: string, verificationCode: string): Promise<boolean> {
    const supabase = createClientSupabase()
    
    // Get the user's 2FA setup
    const { data: twoFactorData } = await supabase
      .from('user_two_factor')
      .select('secret')
      .eq('user_id', userId)
      .eq('enabled', false)
      .single()
    
    if (!twoFactorData) {
      throw new Error('Two-factor setup not found or already enabled')
    }
    
    // Verify the code
    const isValid = this.verifyTOTP(twoFactorData.secret, verificationCode)
    
    if (!isValid) {
      return false
    }
    
    // Enable 2FA
    await supabase
      .from('user_two_factor')
      .update({ 
        enabled: true,
        enabled_at: new Date().toISOString()
      })
      .eq('user_id', userId)
    
    // Update user profile
    await supabase
      .from('users')
      .update({ 
        two_factor_enabled: true,
        two_factor_enabled_at: new Date().toISOString()
      })
      .eq('id', userId)
    
    return true
  }

  static async disableTwoFactor(userId: string, verificationCode: string): Promise<boolean> {
    const supabase = createClientSupabase()
    
    // Get the user's 2FA data
    const { data: twoFactorData } = await supabase
      .from('user_two_factor')
      .select('secret')
      .eq('user_id', userId)
      .eq('enabled', true)
      .single()
    
    if (!twoFactorData) {
      throw new Error('Two-factor authentication not enabled')
    }
    
    // Verify the code
    const isValid = this.verifyTOTP(twoFactorData.secret, verificationCode)
    
    if (!isValid) {
      return false
    }
    
    // Disable 2FA
    await supabase
      .from('user_two_factor')
      .delete()
      .eq('user_id', userId)
    
    // Update user profile
    await supabase
      .from('users')
      .update({ 
        two_factor_enabled: false,
        two_factor_enabled_at: null
      })
      .eq('id', userId)
    
    return true
  }

  static async verifyTwoFactor(userId: string, code: string): Promise<boolean> {
    const supabase = createClientSupabase()
    
    // Get the user's 2FA data
    const { data: twoFactorData } = await supabase
      .from('user_two_factor')
      .select('secret, backup_codes')
      .eq('user_id', userId)
      .eq('enabled', true)
      .single()
    
    if (!twoFactorData) {
      return false
    }
    
    // Try TOTP verification first
    if (this.verifyTOTP(twoFactorData.secret, code)) {
      return true
    }
    
    // Try backup codes
    const backupCodes: TwoFactorBackupCode[] = twoFactorData.backup_codes || []
    const codeIndex = backupCodes.findIndex(
      (backupCode: TwoFactorBackupCode) => 
        backupCode.code === code && !backupCode.used
    )
    
    if (codeIndex !== -1) {
      // Mark backup code as used
      backupCodes[codeIndex].used = true
      backupCodes[codeIndex].usedAt = new Date().toISOString()
      
      await supabase
        .from('user_two_factor')
        .update({ backup_codes: backupCodes })
        .eq('user_id', userId)
      
      return true
    }
    
    return false
  }

  private static verifyTOTP(secret: string, token: string): boolean {
    const window = Math.floor(Date.now() / 30000)
    
    // Check current window and 1 window before/after for clock skew
    for (let i = -1; i <= 1; i++) {
      if (this.generateTOTP(secret, window + i) === token) {
        return true
      }
    }
    
    return false
  }

  private static generateTOTP(secret: string, window: number): string {
    // Convert base32 secret to bytes
    const key = this.base32Decode(secret)
    
    // Convert window to 8-byte buffer
    const timeBuffer = Buffer.alloc(8)
    timeBuffer.writeUInt32BE(Math.floor(window / 0x100000000), 0)
    timeBuffer.writeUInt32BE(window & 0xffffffff, 4)
    
    // Generate HMAC
    const hmac = crypto.createHmac('sha1', key)
    hmac.update(timeBuffer)
    const digest = hmac.digest()
    
    // Extract dynamic binary code
    const offset = digest[digest.length - 1] & 0x0f
    const binaryCode = 
      ((digest[offset] & 0x7f) << 24) |
      ((digest[offset + 1] & 0xff) << 16) |
      ((digest[offset + 2] & 0xff) << 8) |
      (digest[offset + 3] & 0xff)
    
    // Generate 6-digit code
    const code = binaryCode % 1000000
    return code.toString().padStart(6, '0')
  }

  private static base32Decode(encoded: string): Buffer {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
    let bits = 0
    let value = 0
    let output = ''
    
    for (const char of encoded.toUpperCase()) {
      const index = chars.indexOf(char)
      if (index === -1) continue
      
      value = (value << 5) | index
      bits += 5
      
      if (bits >= 8) {
        output += String.fromCharCode((value >>> (bits - 8)) & 255)
        bits -= 8
      }
    }
    
    return Buffer.from(output, 'binary')
  }

  static async getUserTwoFactorStatus(userId: string): Promise<{
    enabled: boolean
    backupCodesRemaining: number
  }> {
    const supabase = createClientSupabase()
    
    const { data: twoFactorData } = await supabase
      .from('user_two_factor')
      .select('enabled, backup_codes')
      .eq('user_id', userId)
      .single()
    
    if (!twoFactorData) {
      return { enabled: false, backupCodesRemaining: 0 }
    }
    
    const backupCodes: TwoFactorBackupCode[] = twoFactorData.backup_codes || []
    const remainingCodes = backupCodes.filter(code => !code.used).length
    
    return {
      enabled: twoFactorData.enabled,
      backupCodesRemaining: remainingCodes
    }
  }

  static async regenerateBackupCodes(userId: string): Promise<string[]> {
    const supabase = createClientSupabase()
    
    const newCodes = this.generateBackupCodes()
    
    await supabase
      .from('user_two_factor')
      .update({ 
        backup_codes: newCodes.map(code => ({ code, used: false })),
        backup_codes_regenerated_at: new Date().toISOString()
      })
      .eq('user_id', userId)
      .eq('enabled', true)
    
    return newCodes
  }
}

// Recovery codes for emergency access
export class RecoveryCodes {
  static async generateRecoveryCodes(userId: string): Promise<string[]> {
    const codes = Array.from({ length: 8 }, () => {
      // Generate 16-character recovery code
      return Array.from({ length: 16 }, () => 
        Math.random().toString(36)[2] || '0'
      ).join('').toUpperCase()
    })
    
    const supabase = createClientSupabase()
    await supabase
      .from('user_recovery_codes')
      .upsert({
        user_id: userId,
        codes: codes.map(code => ({ code, used: false })),
        generated_at: new Date().toISOString()
      })
    
    return codes
  }

  static async useRecoveryCode(userId: string, code: string): Promise<boolean> {
    const supabase = createClientSupabase()
    
    const { data: recoveryData } = await supabase
      .from('user_recovery_codes')
      .select('codes')
      .eq('user_id', userId)
      .single()
    
    if (!recoveryData) return false
    
    const codes = recoveryData.codes || []
    const codeIndex = codes.findIndex(
      (recoveryCode: any) => 
        recoveryCode.code === code.toUpperCase() && !recoveryCode.used
    )
    
    if (codeIndex === -1) return false
    
    // Mark code as used
    codes[codeIndex].used = true
    codes[codeIndex].usedAt = new Date().toISOString()
    
    await supabase
      .from('user_recovery_codes')
      .update({ codes })
      .eq('user_id', userId)
    
    return true
  }
}