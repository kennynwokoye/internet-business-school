'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { loginSchema, type LoginFormData, authHelpers } from '@/lib/auth'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import Link from 'next/link'

export function LoginForm() {
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true)
    try {
      await authHelpers.signIn(data)
      
      // Get user profile to determine redirect
      const user = await authHelpers.getCurrentUser()
      
      toast.success('Welcome back!')
      
      // Redirect based on user role
      if (user?.profile?.role === 'admin') {
        router.push('/admin/dashboard')
      } else if (user?.profile?.role === 'superadmin') {
        router.push('/superadmin/dashboard')
      } else if (user?.profile?.role === 'affiliate') {
        router.push('/affiliate/dashboard')
      } else {
        router.push('/member/dashboard')
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to sign in')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-accent-300 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <div className="mx-auto h-12 w-12 brand-gradient rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-xl">IBS</span>
          </div>
          <h2 className="mt-6 text-center hero-title">
            Welcome Back
          </h2>
          <p className="mt-2 text-center body-text">
            Sign in to your Internet Business School account
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-4">
            {/* Email */}
            <div>
              <label htmlFor="email" className="sr-only">
                Email address
              </label>
              <input
                {...register('email')}
                type="email"
                placeholder="Email address"
                className="input-field"
                autoComplete="email"
              />
              {errors.email && (
                <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="sr-only">
                Password
              </label>
              <input
                {...register('password')}
                type="password"
                placeholder="Password"
                className="input-field"
                autoComplete="current-password"
              />
              {errors.password && (
                <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>
              )}
            </div>
          </div>

          {/* Forgot Password Link */}
          <div className="flex items-center justify-between">
            <div className="text-sm">
              <Link
                href="/auth/forgot-password"
                className="font-montserrat font-medium text-secondary hover:text-secondary-700 transition-colors"
              >
                Forgot your password?
              </Link>
            </div>
          </div>

          {/* Submit Button */}
          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="group relative w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <div className="flex items-center justify-center">
                  <div className="loading-spinner mr-2"></div>
                  Signing in...
                </div>
              ) : (
                'Sign In'
              )}
            </button>
          </div>

          {/* Register Link */}
          <div className="text-center">
            <p className="body-text">
              Don't have an account?{' '}
              <Link
                href="/auth/register"
                className="font-montserrat font-semibold text-secondary hover:text-secondary-700 transition-colors"
              >
                Get started here
              </Link>
            </p>
          </div>
        </form>

        {/* Security Notice */}
        <div className="mt-8 p-4 bg-green-50 border border-green-200 rounded-lg">
          <h3 className="font-montserrat font-semibold text-green-900 mb-2">Security Notice</h3>
          <div className="space-y-1 text-sm text-green-800">
            <div>🔒 Your account is protected with advanced security measures</div>
            <div>⚡ Rate limiting and anomaly detection active</div>
            <div>🛡️ All data encrypted and secured</div>
          </div>
        </div>
      </div>
    </div>
  )
}