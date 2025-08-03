'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { createClientSupabase } from '@/lib/supabase'
import toast from 'react-hot-toast'
import Link from 'next/link'

const passwordResetSchema = z.object({
  email: z.string().email('Invalid email address').max(254, 'Email too long'),
})

const newPasswordSchema = z.object({
  password: z.string()
    .min(12, 'Password must be at least 12 characters')
    .max(128, 'Password too long')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
      'Password must contain uppercase, lowercase, number, and special character'
    ),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
})

type PasswordResetData = z.infer<typeof passwordResetSchema>
type NewPasswordData = z.infer<typeof newPasswordSchema>

interface PasswordResetFormProps {
  mode: 'request' | 'reset'
  accessToken?: string
}

export function PasswordResetForm({ mode, accessToken }: PasswordResetFormProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [emailSent, setEmailSent] = useState(false)
  const [attempts, setAttempts] = useState(0)
  const maxAttempts = 3

  const {
    register: registerReset,
    handleSubmit: handleSubmitReset,
    formState: { errors: resetErrors },
  } = useForm<PasswordResetData>({
    resolver: zodResolver(passwordResetSchema),
  })

  const {
    register: registerNewPassword,
    handleSubmit: handleSubmitNewPassword,
    formState: { errors: passwordErrors },
    watch
  } = useForm<NewPasswordData>({
    resolver: zodResolver(newPasswordSchema),
  })

  const password = watch('password', '')

  // Rate limiting for password reset requests
  const checkRateLimit = (): boolean => {
    if (typeof window === 'undefined') return true
    
    const lastResetAttempt = localStorage.getItem('last_password_reset')
    const resetAttempts = parseInt(localStorage.getItem('password_reset_attempts') || '0')
    
    if (lastResetAttempt) {
      const timeSinceLastAttempt = Date.now() - parseInt(lastResetAttempt)
      const cooldownPeriod = 60 * 1000 // 1 minute between requests
      
      if (timeSinceLastAttempt < cooldownPeriod) {
        toast.error('Please wait before requesting another password reset')
        return false
      }
    }
    
    if (resetAttempts >= maxAttempts) {
      const firstAttempt = localStorage.getItem('first_password_reset_attempt')
      if (firstAttempt) {
        const timeSinceFirst = Date.now() - parseInt(firstAttempt)
        const lockoutPeriod = 15 * 60 * 1000 // 15 minutes lockout
        
        if (timeSinceFirst < lockoutPeriod) {
          toast.error('Too many reset attempts. Please try again in 15 minutes.')
          return false
        } else {
          // Reset attempt counter after lockout period
          localStorage.removeItem('password_reset_attempts')
          localStorage.removeItem('first_password_reset_attempt')
        }
      }
    }
    
    return true
  }

  const onSubmitResetRequest = async (data: PasswordResetData) => {
    if (!checkRateLimit()) return
    
    setIsLoading(true)
    try {
      const supabase = createClientSupabase()
      
      // Log attempt for rate limiting
      const currentAttempts = attempts + 1
      setAttempts(currentAttempts)
      
      if (typeof window !== 'undefined') {
        localStorage.setItem('last_password_reset', Date.now().toString())
        localStorage.setItem('password_reset_attempts', currentAttempts.toString())
        
        if (currentAttempts === 1) {
          localStorage.setItem('first_password_reset_attempt', Date.now().toString())
        }
      }
      
      const { error } = await supabase.auth.resetPasswordForEmail(data.email, {
        redirectTo: `${window.location.origin}/auth/reset-password`,
      })

      if (error) throw error

      setEmailSent(true)
      toast.success('Password reset email sent! Check your inbox.')
    } catch (error: any) {
      // Don't reveal if email exists or not
      toast.success('If an account with this email exists, you will receive a password reset link.')
      setEmailSent(true)
    } finally {
      setIsLoading(false)
    }
  }

  const onSubmitNewPassword = async (data: NewPasswordData) => {
    if (!accessToken) {
      toast.error('Invalid or expired reset link')
      return
    }

    setIsLoading(true)
    try {
      const supabase = createClientSupabase()
      
      const { error } = await supabase.auth.updateUser({
        password: data.password
      })

      if (error) throw error

      // Update password_changed_at in user profile
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        await supabase
          .from('users')
          .update({ 
            password_changed_at: new Date().toISOString(),
            login_attempts: 0 // Reset failed login attempts
          })
          .eq('id', user.id)
      }

      toast.success('Password updated successfully!')
      
      // Clear any stored reset attempts
      if (typeof window !== 'undefined') {
        localStorage.removeItem('password_reset_attempts')
        localStorage.removeItem('first_password_reset_attempt')
        localStorage.removeItem('last_password_reset')
      }
      
      // Redirect to login
      window.location.href = '/auth/login'
    } catch (error: any) {
      toast.error(error.message || 'Failed to update password')
    } finally {
      setIsLoading(false)
    }
  }

  // Password strength indicator
  const getPasswordStrength = (password: string) => {
    let score = 0
    if (password.length >= 12) score++
    if (/[a-z]/.test(password)) score++
    if (/[A-Z]/.test(password)) score++
    if (/\d/.test(password)) score++
    if (/[@$!%*?&]/.test(password)) score++
    if (password.length >= 16) score++
    
    return score
  }

  const passwordStrength = getPasswordStrength(password)
  const strengthLabels = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong', 'Very Strong']
  const strengthColors = ['bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-blue-500', 'bg-green-500', 'bg-green-600']

  if (mode === 'request') {
    if (emailSent) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-accent-300 py-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-md w-full space-y-8">
            <div className="text-center">
              <div className="mx-auto h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
                <span className="text-green-600 text-2xl">✓</span>
              </div>
              <h2 className="mt-6 text-center hero-title">Check Your Email</h2>
              <p className="mt-2 text-center body-text">
                If an account with this email exists, we've sent you a password reset link.
              </p>
              <div className="mt-6">
                <Link
                  href="/auth/login"
                  className="font-montserrat font-medium text-secondary hover:text-secondary-700 transition-colors"
                >
                  Back to Login
                </Link>
              </div>
            </div>
          </div>
        </div>
      )
    }

    return (
      <div className="min-h-screen flex items-center justify-center bg-accent-300 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          <div>
            <div className="mx-auto h-12 w-12 brand-gradient rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xl">IBS</span>
            </div>
            <h2 className="mt-6 text-center hero-title">Reset Your Password</h2>
            <p className="mt-2 text-center body-text">
              Enter your email address and we'll send you a link to reset your password.
            </p>
          </div>

          <form className="mt-8 space-y-6" onSubmit={handleSubmitReset(onSubmitResetRequest)}>
            <div>
              <label htmlFor="email" className="sr-only">Email address</label>
              <input
                {...registerReset('email')}
                type="email"
                placeholder="Email address"
                className="input-field"
                autoComplete="email"
              />
              {resetErrors.email && (
                <p className="mt-1 text-sm text-red-600">{resetErrors.email.message}</p>
              )}
            </div>

            <div>
              <button
                type="submit"
                disabled={isLoading || attempts >= maxAttempts}
                className="group relative w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <div className="flex items-center justify-center">
                    <div className="loading-spinner mr-2"></div>
                    Sending Reset Link...
                  </div>
                ) : (
                  'Send Reset Link'
                )}
              </button>
            </div>

            <div className="text-center">
              <Link
                href="/auth/login"
                className="font-montserrat font-medium text-secondary hover:text-secondary-700 transition-colors"
              >
                Back to Login
              </Link>
            </div>
          </form>

          {attempts > 0 && (
            <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-sm text-yellow-800">
                Attempts: {attempts}/{maxAttempts}
              </p>
            </div>
          )}
        </div>
      </div>
    )
  }

  // Reset password form
  return (
    <div className="min-h-screen flex items-center justify-center bg-accent-300 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <div className="mx-auto h-12 w-12 brand-gradient rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-xl">IBS</span>
          </div>
          <h2 className="mt-6 text-center hero-title">Set New Password</h2>
          <p className="mt-2 text-center body-text">
            Choose a strong password to secure your account.
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmitNewPassword(onSubmitNewPassword)}>
          <div className="space-y-4">
            <div>
              <label htmlFor="password" className="sr-only">New Password</label>
              <input
                {...registerNewPassword('password')}
                type="password"
                placeholder="New Password (min 12 chars: A-Z, a-z, 0-9, symbol)"
                className="input-field"
                autoComplete="new-password"
              />
              {passwordErrors.password && (
                <p className="mt-1 text-sm text-red-600">{passwordErrors.password.message}</p>
              )}
              
              {/* Password Strength Indicator */}
              {password && (
                <div className="mt-2">
                  <div className="flex items-center space-x-2">
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full transition-all ${strengthColors[passwordStrength]}`}
                        style={{ width: `${(passwordStrength / 5) * 100}%` }}
                      />
                    </div>
                    <span className="text-xs text-gray-600">
                      {strengthLabels[passwordStrength]}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div>
              <label htmlFor="confirmPassword" className="sr-only">Confirm Password</label>
              <input
                {...registerNewPassword('confirmPassword')}
                type="password"
                placeholder="Confirm New Password"
                className="input-field"
                autoComplete="new-password"
              />
              {passwordErrors.confirmPassword && (
                <p className="mt-1 text-sm text-red-600">{passwordErrors.confirmPassword.message}</p>
              )}
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="group relative w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <div className="flex items-center justify-center">
                  <div className="loading-spinner mr-2"></div>
                  Updating Password...
                </div>
              ) : (
                'Update Password'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}