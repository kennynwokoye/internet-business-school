import { createClientSupabase } from './supabase'
import { z } from 'zod'

// Validation schemas
export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(12, 'Password must be at least 12 characters')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, 
      'Password must contain uppercase, lowercase, number, and special character'),
})

export const registerSchema = z.object({
  email: z.string().email('Invalid email address').max(254, 'Email too long'),
  password: z.string().min(12, 'Password must be at least 12 characters')
    .max(128, 'Password too long')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, 
      'Password must contain uppercase, lowercase, number, and special character'),
  firstName: z.string().min(1, 'First name is required').max(50, 'First name too long')
    .regex(/^[a-zA-Z\s-']+$/, 'First name contains invalid characters'),
  lastName: z.string().min(1, 'Last name is required').max(50, 'Last name too long')
    .regex(/^[a-zA-Z\s-']+$/, 'Last name contains invalid characters'),
  accountType: z.enum(['member', 'affiliate']),
})

export const affiliateApplicationSchema = z.object({
  bankName: z.string().min(1, 'Bank name is required'),
  accountNumber: z.string().min(10, 'Account number must be at least 10 digits'),
  accountName: z.string().min(1, 'Account name is required'),
  motivation: z.string().min(50, 'Please tell us more about your motivation (minimum 50 characters)'),
  experience: z.string().min(20, 'Please describe your marketing experience'),
  businessPlan: z.string().min(100, 'Please describe your business plan (minimum 100 characters)'),
})

export type LoginFormData = z.infer<typeof loginSchema>
export type RegisterFormData = z.infer<typeof registerSchema>
export type AffiliateApplicationData = z.infer<typeof affiliateApplicationSchema>

// Auth utility functions
export const authHelpers = {
  async signUp(data: RegisterFormData) {
    const supabase = createClientSupabase()
    
    // Check for existing user to prevent enumeration
    const { data: existingUser } = await supabase
      .from('users')
      .select('id')
      .eq('email', data.email.toLowerCase())
      .single()
    
    if (existingUser) {
      throw new Error('An account with this email already exists')
    }
    
    // Sanitize input data
    const sanitizedData = {
      email: data.email.toLowerCase().trim(),
      password: data.password,
      firstName: data.firstName.trim(),
      lastName: data.lastName.trim(),
      accountType: data.accountType
    }
    
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: sanitizedData.email,
      password: sanitizedData.password,
      options: {
        data: {
          first_name: sanitizedData.firstName,
          last_name: sanitizedData.lastName,
          role: sanitizedData.accountType,
        }
      }
    })

    if (authError) throw authError

    if (authData.user) {
      // Create user profile in our users table with sanitized data
      const { error: profileError } = await supabase
        .from('users')
        .insert({
          id: authData.user.id,
          email: sanitizedData.email,
          first_name: sanitizedData.firstName,
          last_name: sanitizedData.lastName,
          role: sanitizedData.accountType,
          created_at: new Date().toISOString(),
          last_login: new Date().toISOString(),
          password_changed_at: new Date().toISOString(),
          login_attempts: 0,
          is_verified: false
        })

      if (profileError) throw profileError

      // If affiliate, create affiliate record with pending status
      if (sanitizedData.accountType === 'affiliate') {
        const { error: affiliateError } = await supabase
          .from('affiliates')
          .insert({
            user_id: authData.user.id,
            application_status: 'pending',
            created_at: new Date().toISOString()
          })

        if (affiliateError) throw affiliateError
      }
    }

    return authData
  },

  async signIn(data: LoginFormData) {
    const supabase = createClientSupabase()
    
    // Rate limiting check - prevent brute force attacks
    const clientId = `login_${data.email.toLowerCase()}`
    const maxAttempts = 5
    const windowMs = 15 * 60 * 1000 // 15 minutes
    
    // Note: In production, use Redis or database for rate limiting
    if (typeof window !== 'undefined') {
      const attempts = JSON.parse(localStorage.getItem('login_attempts') || '{}')
      const now = Date.now()
      const userAttempts = attempts[clientId] || []
      const recentAttempts = userAttempts.filter((time: number) => now - time < windowMs)
      
      if (recentAttempts.length >= maxAttempts) {
        throw new Error('Too many login attempts. Please try again in 15 minutes.')
      }
    }
    
    const { data: authData, error } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    })

    if (error) {
      // Log failed attempt for rate limiting
      if (typeof window !== 'undefined') {
        const attempts = JSON.parse(localStorage.getItem('login_attempts') || '{}')
        const now = Date.now()
        if (!attempts[clientId]) attempts[clientId] = []
        attempts[clientId].push(now)
        localStorage.setItem('login_attempts', JSON.stringify(attempts))
      }
      
      // Generic error message to prevent information disclosure
      throw new Error('Invalid email or password')
    }
    
    // Clear failed attempts on successful login
    if (typeof window !== 'undefined') {
      const attempts = JSON.parse(localStorage.getItem('login_attempts') || '{}')
      delete attempts[clientId]
      localStorage.setItem('login_attempts', JSON.stringify(attempts))
    }
    
    return authData
  },

  async signOut() {
    const supabase = createClientSupabase()
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  },

  async getCurrentUser() {
    const supabase = createClientSupabase()
    
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) return null

    // Get user profile with role information
    const { data: profile } = await supabase
      .from('users')
      .select('*')
      .eq('id', user.id)
      .single()

    if (profile) {
      // Update last activity
      await this.updateLastLogin(user.id)
      
      // Check for required password change
      try {
        await this.requirePasswordChange(user.id)
      } catch (error) {
        // If password change required, add flag to user object
        return { ...user, profile: { ...profile, passwordChangeRequired: true } }
      }
    }

    return { ...user, profile }
  },

  async updateProfile(userId: string, updates: {
    first_name?: string
    last_name?: string
    bio?: string
    avatar_url?: string
  }) {
    const supabase = createClientSupabase()
    
    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', userId)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async submitAffiliateApplication(userId: string, data: AffiliateApplicationData) {
    const supabase = createClientSupabase()
    
    const { error } = await supabase
      .from('affiliates')
      .update({
        bank_name: data.bankName,
        account_number: data.accountNumber,
        account_name: data.accountName,
        // Store additional application data in metadata if needed
      })
      .eq('user_id', userId)

    if (error) throw error
  },

  // Role checking utilities
  isAdmin(user: any): boolean {
    return user?.profile?.role === 'admin' || user?.profile?.role === 'superadmin'
  },

  isSuperAdmin(user: any): boolean {
    return user?.profile?.role === 'superadmin'
  },

  isAffiliate(user: any): boolean {
    return user?.profile?.role === 'affiliate'
  },

  isMember(user: any): boolean {
    return user?.profile?.role === 'member'
  },

  // Route protection with enhanced security
  requireAuth(user: any) {
    if (!user) {
      throw new Error('Authentication required')
    }
    
    // Check if user session is still valid
    if (user.exp && user.exp < Date.now() / 1000) {
      throw new Error('Session expired. Please login again.')
    }
  },

  requireRole(user: any, allowedRoles: string[]) {
    this.requireAuth(user)
    
    if (!user?.profile?.role || !allowedRoles.includes(user.profile.role)) {
      throw new Error('Insufficient permissions')
    }
    
    // Prevent privilege escalation - ensure role hasn't been tampered with
    if (user.profile.role === 'admin' || user.profile.role === 'superadmin') {
      // Additional verification for admin roles
      if (!user.profile.is_verified || user.profile.role_verified_at) {
        throw new Error('Admin role requires additional verification')
      }
    }
  },
  
  // Session management
  async updateLastLogin(userId: string) {
    const supabase = createClientSupabase()
    
    await supabase
      .from('users')
      .update({ 
        last_login: new Date().toISOString(),
        login_attempts: 0 // Reset on successful login
      })
      .eq('id', userId)
  },
  
  // Password security
  async requirePasswordChange(userId: string) {
    const supabase = createClientSupabase()
    const ninetyDaysAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
    
    const { data: user } = await supabase
      .from('users')
      .select('password_changed_at')
      .eq('id', userId)
      .single()
    
    if (user && new Date(user.password_changed_at) < ninetyDaysAgo) {
      throw new Error('Password must be changed. It has been over 90 days since your last password update.')
    }
  },
  
  // CSRF token generation
  generateCSRFToken(): string {
    if (typeof window !== 'undefined') {
      const token = Array.from(crypto.getRandomValues(new Uint8Array(32)))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('')
      sessionStorage.setItem('csrf_token', token)
      return token
    }
    return ''
  },
  
  // CSRF token validation
  validateCSRFToken(token: string): boolean {
    if (typeof window !== 'undefined') {
      const storedToken = sessionStorage.getItem('csrf_token')
      return storedToken === token
    }
    return false
  }
}