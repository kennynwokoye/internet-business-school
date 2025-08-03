'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { createClientSupabase } from '@/lib/supabase'
import { checkAffiliateEligibility } from '@/lib/affiliate-tracking'
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'

const affiliateApplicationSchema = z.object({
  bankName: z.string().min(2, 'Bank name is required'),
  accountNumber: z.string().min(10, 'Account number must be at least 10 digits'),
  accountName: z.string().min(2, 'Account name is required'),
  motivation: z.string().min(50, 'Please provide at least 50 characters explaining your motivation'),
  marketingExperience: z.string().min(20, 'Please describe your marketing experience'),
  socialMediaFollowing: z.string().optional(),
  websiteUrl: z.string().url().optional().or(z.literal('')),
  agreeToTerms: z.boolean().refine(val => val === true, 'You must agree to the terms and conditions')
})

type AffiliateApplicationForm = z.infer<typeof affiliateApplicationSchema>

interface AffiliateApplicationProps {
  userId: string
  userEmail: string
  userName: string
}

export default function AffiliateApplication({ userId, userEmail, userName }: AffiliateApplicationProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [eligibilityChecked, setEligibilityChecked] = useState(false)
  const [isEligible, setIsEligible] = useState(false)
  const [eligibilityReason, setEligibilityReason] = useState('')
  const router = useRouter()
  const supabase = createClientSupabase()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AffiliateApplicationForm>({
    resolver: zodResolver(affiliateApplicationSchema),
  })

  const checkEligibility = async () => {
    try {
      const result = await checkAffiliateEligibility(userId)
      setIsEligible(result.eligible)
      setEligibilityReason(result.reason || '')
      setEligibilityChecked(true)
      
      if (!result.eligible) {
        toast.error(result.reason || 'You are not eligible for the affiliate program')
      } else {
        toast.success('You are eligible to apply for the affiliate program!')
      }
    } catch (error) {
      toast.error('Error checking eligibility')
      console.error('Eligibility check error:', error)
    }
  }

  const onSubmit = async (data: AffiliateApplicationForm) => {
    if (!isEligible) {
      toast.error('Please check your eligibility first')
      return
    }

    setIsSubmitting(true)

    try {
      const { error } = await supabase
        .from('affiliates')
        .insert({
          user_id: userId,
          bank_name: data.bankName,
          account_number: data.accountNumber,
          account_name: data.accountName,
          application_status: 'pending'
        })

      if (error) {
        if (error.code === '23505') {
          toast.error('You have already submitted an application')
        } else {
          toast.error('Error submitting application')
        }
        return
      }

      // Update user role to affiliate (pending)
      await supabase
        .from('users')
        .update({ role: 'affiliate' })
        .eq('id', userId)

      toast.success('Application submitted successfully! We will review it within 2-3 business days.')
      router.push('/affiliate/dashboard')
    } catch (error) {
      toast.error('Error submitting application')
      console.error('Application submission error:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="bg-white rounded-lg shadow-lg p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Join Our Affiliate Program
          </h1>
          <p className="text-lg text-gray-600">
            Earn up to 60% commission promoting our courses
          </p>
        </div>

        {/* Program Benefits */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-blue-50 p-6 rounded-lg">
            <h3 className="font-semibold text-blue-900 mb-2">High Commissions</h3>
            <p className="text-blue-700">Earn 20-60% commission on every sale</p>
          </div>
          <div className="bg-green-50 p-6 rounded-lg">
            <h3 className="font-semibold text-green-900 mb-2">90-Day Cookies</h3>
            <p className="text-green-700">Long attribution window for maximum earnings</p>
          </div>
          <div className="bg-purple-50 p-6 rounded-lg">
            <h3 className="font-semibold text-purple-900 mb-2">Marketing Support</h3>
            <p className="text-purple-700">Get banners, email templates, and promotional materials</p>
          </div>
        </div>

        {/* Eligibility Check */}
        {!eligibilityChecked && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-8">
            <h3 className="font-semibold text-yellow-800 mb-2">Check Your Eligibility</h3>
            <p className="text-yellow-700 mb-4">
              Before applying, let's check if you meet our requirements.
            </p>
            <button
              onClick={checkEligibility}
              className="bg-yellow-600 text-white px-6 py-2 rounded-lg hover:bg-yellow-700 transition-colors"
            >
              Check Eligibility
            </button>
          </div>
        )}

        {/* Eligibility Result */}
        {eligibilityChecked && !isEligible && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 mb-8">
            <h3 className="font-semibold text-red-800 mb-2">Not Eligible</h3>
            <p className="text-red-700">{eligibilityReason}</p>
          </div>
        )}

        {/* Application Form */}
        {eligibilityChecked && isEligible && (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Bank Details */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Bank Details</h3>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Bank Name *
                  </label>
                  <select
                    {...register('bankName')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select your bank</option>
                    <option value="Access Bank">Access Bank</option>
                    <option value="Zenith Bank">Zenith Bank</option>
                    <option value="GTBank">GTBank</option>
                    <option value="First Bank">First Bank</option>
                    <option value="UBA">UBA</option>
                    <option value="Fidelity Bank">Fidelity Bank</option>
                    <option value="Union Bank">Union Bank</option>
                    <option value="Stanbic IBTC">Stanbic IBTC</option>
                    <option value="Sterling Bank">Sterling Bank</option>
                    <option value="FCMB">FCMB</option>
                    <option value="Ecobank">Ecobank</option>
                    <option value="Wema Bank">Wema Bank</option>
                    <option value="Polaris Bank">Polaris Bank</option>
                    <option value="Keystone Bank">Keystone Bank</option>
                    <option value="Unity Bank">Unity Bank</option>
                    <option value="Providus Bank">Providus Bank</option>
                    <option value="Jaiz Bank">Jaiz Bank</option>
                    <option value="Suntrust Bank">Suntrust Bank</option>
                    <option value="Kuda Bank">Kuda Bank</option>
                    <option value="Opay">Opay</option>
                    <option value="PalmPay">PalmPay</option>
                    <option value="Moniepoint">Moniepoint</option>
                  </select>
                  {errors.bankName && (
                    <p className="text-red-500 text-sm mt-1">{errors.bankName.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Account Number *
                  </label>
                  <input
                    type="text"
                    {...register('accountNumber')}
                    placeholder="Enter your account number"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  {errors.accountNumber && (
                    <p className="text-red-500 text-sm mt-1">{errors.accountNumber.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Account Name *
                  </label>
                  <input
                    type="text"
                    {...register('accountName')}
                    placeholder="Enter account name"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  {errors.accountName && (
                    <p className="text-red-500 text-sm mt-1">{errors.accountName.message}</p>
                  )}
                </div>
              </div>

              {/* Application Details */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Application Details</h3>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Why do you want to join our affiliate program? *
                  </label>
                  <textarea
                    {...register('motivation')}
                    rows={4}
                    placeholder="Tell us your motivation for joining..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  {errors.motivation && (
                    <p className="text-red-500 text-sm mt-1">{errors.motivation.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Marketing Experience *
                  </label>
                  <textarea
                    {...register('marketingExperience')}
                    rows={3}
                    placeholder="Describe your marketing experience..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  {errors.marketingExperience && (
                    <p className="text-red-500 text-sm mt-1">{errors.marketingExperience.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Social Media Following
                  </label>
                  <textarea
                    {...register('socialMediaFollowing')}
                    rows={2}
                    placeholder="List your social media platforms and follower counts..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Website URL (Optional)
                  </label>
                  <input
                    type="url"
                    {...register('websiteUrl')}
                    placeholder="https://yourwebsite.com"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  {errors.websiteUrl && (
                    <p className="text-red-500 text-sm mt-1">{errors.websiteUrl.message}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Terms and Conditions */}
            <div className="border-t pt-6">
              <div className="flex items-start space-x-3">
                <input
                  type="checkbox"
                  {...register('agreeToTerms')}
                  className="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <div className="text-sm">
                  <label className="text-gray-700">
                    I agree to the{' '}
                    <a href="/affiliate/terms" className="text-blue-600 hover:underline">
                      Affiliate Terms and Conditions
                    </a>{' '}
                    and understand that:
                  </label>
                  <ul className="list-disc list-inside mt-2 text-gray-600 space-y-1">
                    <li>Commission rates vary by course (20-60%)</li>
                    <li>Minimum payout threshold is ₦5,000</li>
                    <li>Payouts are processed monthly via bank transfer</li>
                    <li>Cookie attribution is 90 days, account attribution is 30 days</li>
                    <li>Fraudulent activities will result in account termination</li>
                  </ul>
                </div>
              </div>
              {errors.agreeToTerms && (
                <p className="text-red-500 text-sm mt-1">{errors.agreeToTerms.message}</p>
              )}
            </div>

            {/* Submit Button */}
            <div className="flex justify-center pt-6">
              <button
                type="submit"
                disabled={isSubmitting}
                className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
              >
                {isSubmitting ? 'Submitting Application...' : 'Submit Application'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}