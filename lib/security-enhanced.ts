// Enhanced security utilities for IBS platform
import crypto from 'crypto'
import { NextRequest } from 'next/server'

// Input sanitization
export class SecurityUtils {
  // XSS Protection
  static sanitizeHTML(input: string): string {
    if (typeof input !== 'string') return ''
    
    return input
      .replace(/[<>'"&]/g, (char) => {
        const entities: Record<string, string> = {
          '<': '&lt;',
          '>': '&gt;',
          '"': '&quot;',
          "'": '&#x27;',
          '&': '&amp;'
        }
        return entities[char] || char
      })
      .trim()
  }

  // SQL Injection Protection
  static sanitizeSQL(input: string): string {
    if (typeof input !== 'string') return ''
    
    return input
      .replace(/['";\\]/g, '')  // Remove dangerous SQL chars
      .replace(/--/g, '')       // Remove SQL comments
      .replace(/\/\*/g, '')     // Remove SQL block comments
      .replace(/\*\//g, '')
      .trim()
  }

  // File path sanitization
  static sanitizeFilePath(input: string): string {
    if (typeof input !== 'string') return ''
    
    return input
      .replace(/\.\./g, '')     // Remove directory traversal
      .replace(/[<>:"|?*]/g, '') // Remove invalid file chars
      .replace(/^\/+|\/+$/g, '') // Remove leading/trailing slashes
      .trim()
  }

  // URL sanitization
  static sanitizeURL(input: string): string {
    if (typeof input !== 'string') return ''
    
    try {
      const url = new URL(input)
      // Only allow specific protocols
      if (!['http:', 'https:', 'mailto:'].includes(url.protocol)) {
        return ''
      }
      return url.toString()
    } catch {
      return ''
    }
  }

  // Generate secure random token
  static generateSecureToken(length: number = 32): string {
    return crypto.randomBytes(length).toString('hex')
  }

  // Generate CSRF token
  static generateCSRFToken(): string {
    return crypto.randomBytes(32).toString('base64url')
  }

  // Validate CSRF token
  static validateCSRFToken(token: string, sessionToken: string): boolean {
    if (!token || !sessionToken) return false
    
    try {
      return crypto.timingSafeEqual(
        Buffer.from(token, 'base64url'),
        Buffer.from(sessionToken, 'base64url')
      )
    } catch {
      return false
    }
  }

  // Rate limiting key generator
  static generateRateLimitKey(ip: string, identifier: string): string {
    const hasher = crypto.createHash('sha256')
    hasher.update(`${ip}:${identifier}`)
    return hasher.digest('hex').substring(0, 16)
  }

  // Secure password hashing
  static async hashPassword(password: string): Promise<string> {
    const salt = crypto.randomBytes(16)
    const iterations = 100000
    const keyLength = 64
    
    return new Promise((resolve, reject) => {
      crypto.pbkdf2(password, salt, iterations, keyLength, 'sha256', (err, derivedKey) => {
        if (err) reject(err)
        else resolve(`${salt.toString('hex')}:${derivedKey.toString('hex')}`)
      })
    })
  }

  // Verify password
  static async verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
    const [saltHex, keyHex] = hashedPassword.split(':')
    if (!saltHex || !keyHex) return false

    const salt = Buffer.from(saltHex, 'hex')
    const key = Buffer.from(keyHex, 'hex')
    const iterations = 100000
    const keyLength = 64

    return new Promise((resolve, reject) => {
      crypto.pbkdf2(password, salt, iterations, keyLength, 'sha256', (err, derivedKey) => {
        if (err) reject(err)
        else {
          try {
            resolve(crypto.timingSafeEqual(key, derivedKey))
          } catch {
            resolve(false)
          }
        }
      })
    })
  }
}

// Request validation and sanitization
export class RequestValidator {
  private request: NextRequest
  private errors: string[] = []

  constructor(request: NextRequest) {
    this.request = request
  }

  // Validate request origin
  validateOrigin(allowedOrigins: string[]): this {
    const origin = this.request.headers.get('origin')
    const referer = this.request.headers.get('referer')
    
    if (!origin && !referer) {
      this.errors.push('Missing origin and referer headers')
      return this
    }

    const requestOrigin = origin || (referer ? new URL(referer).origin : '')
    
    if (!allowedOrigins.includes(requestOrigin)) {
      this.errors.push(`Invalid origin: ${requestOrigin}`)
    }

    return this
  }

  // Validate request method
  validateMethod(allowedMethods: string[]): this {
    if (!allowedMethods.includes(this.request.method)) {
      this.errors.push(`Invalid method: ${this.request.method}`)
    }
    return this
  }

  // Validate content type
  validateContentType(allowedTypes: string[]): this {
    const contentType = this.request.headers.get('content-type') || ''
    const baseType = contentType.split(';')[0].trim()
    
    if (!allowedTypes.includes(baseType)) {
      this.errors.push(`Invalid content type: ${baseType}`)
    }
    return this
  }

  // Validate request size
  validateSize(maxSize: number): this {
    const contentLength = this.request.headers.get('content-length')
    if (contentLength && parseInt(contentLength) > maxSize) {
      this.errors.push(`Request too large: ${contentLength} bytes`)
    }
    return this
  }

  // Check for suspicious patterns in URL
  validateURL(): this {
    const url = this.request.url
    const suspiciousPatterns = [
      /\.\./,                    // Directory traversal
      /[<>'"]/,                 // XSS attempts
      /union.*select/i,         // SQL injection
      /javascript:/i,           // JavaScript protocol
      /data:/i,                 // Data URLs (can be suspicious)
      /vbscript:/i,            // VBScript protocol
      /%00/,                    // Null byte injection
      /\.(conf|ini|log|bak)$/i  // Config/log files
    ]

    for (const pattern of suspiciousPatterns) {
      if (pattern.test(url)) {
        this.errors.push(`Suspicious URL pattern detected: ${pattern.source}`)
        break
      }
    }

    return this
  }

  // Get validation results
  getErrors(): string[] {
    return this.errors
  }

  isValid(): boolean {
    return this.errors.length === 0
  }
}

// File upload security
export class FileUploadValidator {
  private static readonly ALLOWED_MIME_TYPES = [
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp',
    'application/pdf',
    'text/plain'
  ]

  private static readonly MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB
  private static readonly DANGEROUS_EXTENSIONS = [
    '.exe', '.bat', '.cmd', '.com', '.pif', '.scr', '.vbs', '.js',
    '.jar', '.php', '.asp', '.jsp', '.pl', '.py', '.sh', '.rb'
  ]

  static validateFile(file: File): { isValid: boolean; errors: string[] } {
    const errors: string[] = []

    // Check file size
    if (file.size > this.MAX_FILE_SIZE) {
      errors.push(`File too large: ${file.size} bytes (max: ${this.MAX_FILE_SIZE})`)
    }

    // Check MIME type
    if (!this.ALLOWED_MIME_TYPES.includes(file.type)) {
      errors.push(`Invalid file type: ${file.type}`)
    }

    // Check file extension
    const extension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'))
    if (this.DANGEROUS_EXTENSIONS.includes(extension)) {
      errors.push(`Dangerous file extension: ${extension}`)
    }

    // Check for null bytes in filename
    if (file.name.includes('\0')) {
      errors.push('Null byte in filename')
    }

    return {
      isValid: errors.length === 0,
      errors
    }
  }

  // Generate safe filename
  static generateSafeFilename(originalName: string): string {
    const extension = originalName.substring(originalName.lastIndexOf('.'))
    const nameWithoutExt = originalName.substring(0, originalName.lastIndexOf('.'))
    
    const safeName = nameWithoutExt
      .replace(/[^a-zA-Z0-9.-]/g, '_')  // Replace unsafe chars
      .substring(0, 100)                // Limit length
    
    const timestamp = Date.now()
    const random = crypto.randomBytes(4).toString('hex')
    
    return `${safeName}_${timestamp}_${random}${extension}`
  }
}

// Session security
export class SessionSecurity {
  private static readonly SESSION_TIMEOUT = 30 * 60 * 1000 // 30 minutes
  private static readonly MAX_SESSIONS_PER_USER = 5

  // Generate secure session token
  static generateSessionToken(): string {
    return crypto.randomBytes(48).toString('base64url')
  }

  // Validate session timestamp
  static isSessionValid(timestamp: number): boolean {
    return Date.now() - timestamp < this.SESSION_TIMEOUT
  }

  // Generate secure cookie options
  static getSecureCookieOptions(isDevelopment: boolean = false) {
    return {
      httpOnly: true,
      secure: !isDevelopment,
      sameSite: 'strict' as const,
      maxAge: this.SESSION_TIMEOUT / 1000,
      path: '/'
    }
  }
}

// API security helpers
export class APISecurityGuard {
  // Validate API key
  static validateAPIKey(apiKey: string, validKeys: string[]): boolean {
    if (!apiKey || !validKeys.length) return false
    
    return validKeys.some(validKey => 
      crypto.timingSafeEqual(
        Buffer.from(apiKey),
        Buffer.from(validKey)
      )
    )
  }

  // Generate API signature
  static generateSignature(payload: string, secret: string): string {
    return crypto
      .createHmac('sha256', secret)
      .update(payload)
      .digest('hex')
  }

  // Verify API signature
  static verifySignature(payload: string, signature: string, secret: string): boolean {
    const expectedSignature = this.generateSignature(payload, secret)
    
    try {
      return crypto.timingSafeEqual(
        Buffer.from(signature, 'hex'),
        Buffer.from(expectedSignature, 'hex')
      )
    } catch {
      return false
    }
  }

  // Rate limiting with exponential backoff
  static calculateBackoffDelay(attemptCount: number): number {
    const baseDelay = 1000 // 1 second
    const maxDelay = 60000 // 1 minute
    
    const delay = Math.min(baseDelay * Math.pow(2, attemptCount), maxDelay)
    return delay + Math.random() * 1000 // Add jitter
  }
}

// Security audit logging
export class SecurityAuditLogger {
  static logSecurityEvent(event: {
    type: 'AUTH_FAILURE' | 'RATE_LIMIT' | 'SUSPICIOUS_REQUEST' | 'FILE_UPLOAD' | 'API_ABUSE'
    ip: string
    userAgent?: string
    userId?: string
    details: Record<string, unknown>
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
  }): void {
    const logEntry = {
      timestamp: new Date().toISOString(),
      ...event,
      // Remove sensitive data from logs
      details: this.sanitizeLogData(event.details)
    }

    // In production, send to security monitoring service
    if (process.env.NODE_ENV === 'production') {
      // Send to monitoring service (Sentry, DataDog, etc.)
      console.warn('SECURITY_EVENT:', JSON.stringify(logEntry))
    } else {
      console.warn('SECURITY_EVENT:', logEntry)
    }
  }

  private static sanitizeLogData(data: Record<string, unknown>): Record<string, unknown> {
    const sanitized = { ...data }
    
    // Remove sensitive fields
    const sensitiveFields = ['password', 'token', 'secret', 'key', 'authorization']
    
    for (const field of sensitiveFields) {
      if (field in sanitized) {
        sanitized[field] = '[REDACTED]'
      }
    }

    return sanitized
  }
}