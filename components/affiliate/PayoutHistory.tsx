'use client'

import { useState, useEffect } from 'react'
import { createClientSupabase } from '@/lib/supabase'
import toast from 'react-hot-toast'
import { 
  BanknotesIcon,
  ClockIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  CreditCardIcon,
  CalendarIcon
} from '@heroicons/react/24/outline'

interface PayoutHistoryProps {
  affiliateId: string
  bankDetails: {
    bank_name: string
    account_number: string
    account_name: string
  }
  pendingAmount: number
}

interface Payout {
  id: string
  amount: number
  status: 'pending' | 'processing' | 'completed' | 'failed'
  requested_at: string
  processed_at: string | null
  paystack_transfer_code: string | null
  notes: string | null
}

export default function PayoutHistory({ affiliateId, bankDetails, pendingAmount }: PayoutHistoryProps) {
  const [payouts, setPayouts] = useState<Payout[]>([])
  const [loading, setLoading] = useState(true)
  const [requesting, setRequesting] = useState(false)
  const supabase = createClientSupabase()

  const MINIMUM_PAYOUT = 5000 // ₦5,000 minimum payout

  useEffect(() => {
    loadPayouts()
  }, [])

  const loadPayouts = async () => {
    try {
      const { data, error } = await supabase
        .from('affiliate_payouts')
        .select('*')
        .eq('affiliate_id', affiliateId)
        .order('requested_at', { ascending: false })

      if (error && error.code !== 'PGRST116') { // Ignore table doesn't exist error
        throw error
      }

      setPayouts(data || [])
    } catch (error) {
      console.error('Error loading payouts:', error)
    } finally {
      setLoading(false)
    }
  }

  const requestPayout = async () => {
    if (pendingAmount < MINIMUM_PAYOUT) {
      toast.error(`Minimum payout amount is ₦${MINIMUM_PAYOUT.toLocaleString()}`)
      return
    }

    if (!bankDetails.bank_name || !bankDetails.account_number || !bankDetails.account_name) {
      toast.error('Please update your bank details in your profile')
      return
    }

    setRequesting(true)
    try {
      // Call the payout request API
      const response = await fetch('/api/affiliate/payouts/request', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          affiliateId,
          amount: pendingAmount
        })
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Failed to request payout')
      }

      toast.success('Payout request submitted successfully!')
      loadPayouts() // Reload payouts
    } catch (error) {
      console.error('Error requesting payout:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to request payout')
    } finally {
      setRequesting(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0
    }).format(amount)
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <ClockIcon className="h-5 w-5 text-yellow-500" />
      case 'processing':
        return <ExclamationTriangleIcon className="h-5 w-5 text-blue-500" />
      case 'completed':
        return <CheckCircleIcon className="h-5 w-5 text-green-500" />
      case 'failed':
        return <ExclamationTriangleIcon className="h-5 w-5 text-red-500" />
      default:
        return <ClockIcon className="h-5 w-5 text-gray-500" />
    }
  }

  const getStatusBadge = (status: string) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      processing: 'bg-blue-100 text-blue-800',
      completed: 'bg-green-100 text-green-800',
      failed: 'bg-red-100 text-red-800'
    }
    
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${colors[status as keyof typeof colors]}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    )
  }

  const canRequestPayout = pendingAmount >= MINIMUM_PAYOUT && 
                          bankDetails.bank_name && 
                          bankDetails.account_number && 
                          bankDetails.account_name

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Payout Summary */}
      <div className="grid md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <BanknotesIcon className="h-8 w-8 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Available for Payout</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(pendingAmount)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <ClockIcon className="h-8 w-8 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Minimum Payout</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(MINIMUM_PAYOUT)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <CalendarIcon className="h-8 w-8 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Payout Schedule</p>
              <p className="text-sm font-bold text-gray-900">Monthly</p>
              <p className="text-xs text-gray-500">1st of each month</p>
            </div>
          </div>
        </div>
      </div>

      {/* Bank Details */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
          <CreditCardIcon className="h-5 w-5 mr-2" />
          Bank Details
        </h3>
        
        {bankDetails.bank_name ? (
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <p className="text-sm font-medium text-gray-500">Bank Name</p>
              <p className="text-gray-900">{bankDetails.bank_name}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Account Number</p>
              <p className="text-gray-900">{bankDetails.account_number}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Account Name</p>
              <p className="text-gray-900">{bankDetails.account_name}</p>
            </div>
          </div>
        ) : (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <p className="text-yellow-800">
              Please update your bank details in your profile to request payouts.
            </p>
          </div>
        )}
      </div>

      {/* Request Payout */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Request Payout</h3>
        
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <div>
            <p className="font-medium text-gray-900">
              Available Amount: {formatCurrency(pendingAmount)}
            </p>
            <p className="text-sm text-gray-500">
              {pendingAmount < MINIMUM_PAYOUT 
                ? `You need ${formatCurrency(MINIMUM_PAYOUT - pendingAmount)} more to request a payout`
                : 'Ready for payout request'
              }
            </p>
          </div>
          <button
            onClick={requestPayout}
            disabled={!canRequestPayout || requesting}
            className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {requesting ? 'Requesting...' : 'Request Payout'}
          </button>
        </div>

        <div className="mt-4 text-sm text-gray-600">
          <h4 className="font-medium mb-2">Payout Information:</h4>
          <ul className="space-y-1">
            <li>• Payouts are processed monthly on the 1st</li>
            <li>• Minimum payout amount: {formatCurrency(MINIMUM_PAYOUT)}</li>
            <li>• Funds are transferred via Paystack to your bank account</li>
            <li>• Processing time: 1-3 business days</li>
            <li>• You'll receive an email confirmation when processed</li>
          </ul>
        </div>
      </div>

      {/* Payout History */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Payout History</h3>
        </div>

        {payouts.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Requested
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Processed
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Reference
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {payouts.map((payout) => (
                  <tr key={payout.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        {getStatusIcon(payout.status)}
                        <div className="ml-3">
                          <div className="text-sm font-medium text-gray-900">
                            {formatCurrency(payout.amount)}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(payout.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(payout.requested_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {payout.processed_at 
                        ? new Date(payout.processed_at).toLocaleDateString()
                        : '-'
                      }
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {payout.paystack_transfer_code || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center">
            <BanknotesIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No payouts yet</h3>
            <p className="text-gray-500">
              Your payout history will appear here once you start requesting payouts
            </p>
          </div>
        )}
      </div>

      {/* Payout FAQ */}
      <div className="bg-blue-50 rounded-lg p-6">
        <h4 className="font-medium text-blue-900 mb-3">Frequently Asked Questions</h4>
        
        <div className="space-y-3 text-sm">
          <div>
            <h5 className="font-medium text-blue-900">When do I get paid?</h5>
            <p className="text-blue-800">
              Payouts are processed monthly on the 1st of each month for the previous month's earnings.
            </p>
          </div>
          
          <div>
            <h5 className="font-medium text-blue-900">How long does it take to receive payment?</h5>
            <p className="text-blue-800">
              Once processed, bank transfers typically take 1-3 business days to reflect in your account.
            </p>
          </div>
          
          <div>
            <h5 className="font-medium text-blue-900">Can I change my bank details?</h5>
            <p className="text-blue-800">
              Yes, you can update your bank details in your profile settings. Changes take effect for the next payout.
            </p>
          </div>
          
          <div>
            <h5 className="font-medium text-blue-900">What if my payout fails?</h5>
            <p className="text-blue-800">
              If a payout fails due to incorrect bank details, the amount will be returned to your pending balance and you can request it again after updating your information.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}