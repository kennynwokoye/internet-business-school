'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { registerSchema, type RegisterFormData, authHelpers } from '@/lib/auth'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import Link from 'next/link'

export function RegisterForm() {
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      accountType: 'member',
    },
  })

  const accountType = watch('accountType')

  const onSubmit = async (data: RegisterFormData) => {
    setIsLoading(true)
    try {
      await authHelpers.signUp(data)
      
      toast.success('Account created successfully!')
      
      // Redirect based on account type
      if (data.accountType === 'affiliate') {
        router.push('/onboarding/affiliate-application')
      } else {
        router.push('/member/dashboard')
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to create account')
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
            Join Internet Business School
          </h2>
          <p className="mt-2 text-center body-text">
            Start your journey to digital business mastery
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-4">
            {/* Account Type Selection */}
            <div>
              <label className="text-sm font-montserrat font-semibold text-primary block mb-3">
                Account Type
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="relative cursor-pointer">
                  <input
                    type="radio"
                    value="member"
                    {...register('accountType')}
                    className="sr-only"
                  />
                  <div className={`p-4 rounded-lg border-2 transition-all ${
                    accountType === 'member'
                      ? 'border-secondary bg-secondary bg-opacity-10'
                      : 'border-accent-400 hover:border-secondary'
                  }`}>
                    <div className="font-montserrat font-semibold text-primary">Member</div>
                    <div className="text-sm text-gray-600">Learn from courses</div>
                  </div>
                </label>
                
                <label className="relative cursor-pointer">
                  <input
                    type="radio"
                    value="affiliate"
                    {...register('accountType')}
                    className="sr-only"
                  />
                  <div className={`p-4 rounded-lg border-2 transition-all ${
                    accountType === 'affiliate'
                      ? 'border-secondary bg-secondary bg-opacity-10'
                      : 'border-accent-400 hover:border-secondary'
                  }`}>
                    <div className="font-montserrat font-semibold text-primary">Affiliate</div>
                    <div className="text-sm text-gray-600">Promote & earn</div>
                  </div>
                </label>
              </div>
              {errors.accountType && (
                <p className="mt-1 text-sm text-red-600">{errors.accountType.message}</p>
              )}
            </div>

            {/* Name Fields */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="firstName" className="sr-only">
                  First Name
                </label>
                <input
                  {...register('firstName')}
                  type="text"
                  placeholder="First Name"
                  className="input-field"
                />
                {errors.firstName && (
                  <p className="mt-1 text-sm text-red-600">{errors.firstName.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="lastName" className="sr-only">
                  Last Name
                </label>
                <input
                  {...register('lastName')}
                  type="text"
                  placeholder="Last Name"
                  className="input-field"
                />
                {errors.lastName && (
                  <p className="mt-1 text-sm text-red-600">{errors.lastName.message}</p>
                )}
              </div>
            </div>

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
                placeholder="Password (min 12 chars: A-Z, a-z, 0-9, symbol)"
                className="input-field"
              />
              {errors.password && (
                <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>
              )}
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
                  Creating Account...
                </div>
              ) : (
                `Create ${accountType === 'affiliate' ? 'Affiliate' : 'Member'} Account`
              )}
            </button>
          </div>

          {/* Login Link */}
          <div className="text-center">
            <p className="body-text">
              Already have an account?{' '}
              <Link
                href="/auth/login"
                className="font-montserrat font-semibold text-secondary hover:text-secondary-700 transition-colors"
              >
                Sign in here
              </Link>
            </p>
          </div>
        </form>

        {/* Affiliate Notice */}
        {accountType === 'affiliate' && (
          <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-sm text-yellow-800 font-montserrat">
              <strong>Note:</strong> After registration, you'll need to complete an affiliate application form. 
              Your account will be reviewed by our team before approval.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}