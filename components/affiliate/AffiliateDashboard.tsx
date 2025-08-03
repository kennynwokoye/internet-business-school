'use client'

import { useState, useEffect } from 'react'
import { createClientSupabase } from '@/lib/supabase'
import { getAffiliateStats, type AffiliateStats } from '@/lib/affiliate-tracking'
import AffiliateLinks from './AffiliateLinks'
import PayoutHistory from './PayoutHistory'
import MarketingMaterials from './MarketingMaterials'
import { 
  ChartBarIcon, 
  CurrencyDollarIcon, 
  EyeIcon, 
  MouseIcon,
  TrendingUpIcon,
  CalendarIcon,
  BanknotesIcon,
  ClockIcon
} from '@heroicons/react/24/outline'

interface AffiliateDashboardProps {
  userId: string
  affiliateData: {
    id: string
    application_status: 'pending' | 'approved' | 'rejected'
    total_earnings: number
    pending_payouts: number
    bank_name: string
    account_number: string
    account_name: string
  }
}

export default function AffiliateDashboard({ userId, affiliateData }: AffiliateDashboardProps) {
  const [activeTab, setActiveTab] = useState('overview')
  const [stats, setStats] = useState<AffiliateStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [recentCommissions, setRecentCommissions] = useState<any[]>([])
  const supabase = createClientSupabase()

  useEffect(() => {
    loadAffiliateData()
  }, [])

  const loadAffiliateData = async () => {
    try {
      // Load affiliate statistics
      const statsData = await getAffiliateStats(affiliateData.id)
      setStats(statsData)

      // Load recent commissions
      const { data: commissions } = await supabase
        .from('commissions')
        .select(`
          *,
          courses:course_id (title, price),
          orders:order_id (created_at, total)
        `)
        .eq('affiliate_id', affiliateData.id)
        .order('created_at', { ascending: false })
        .limit(5)

      setRecentCommissions(commissions || [])
    } catch (error) {
      console.error('Error loading affiliate data:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0
    }).format(amount)
  }

  const getStatusBadge = (status: string) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
      paid: 'bg-blue-100 text-blue-800'
    }
    
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${colors[status as keyof typeof colors]}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    )
  }

  const tabs = [
    { id: 'overview', name: 'Overview', icon: ChartBarIcon },
    { id: 'links', name: 'Affiliate Links', icon: MouseIcon },
    { id: 'payouts', name: 'Payouts', icon: BanknotesIcon },
    { id: 'materials', name: 'Marketing Materials', icon: EyeIcon },
  ]

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  // Application Status Check
  if (affiliateData.application_status === 'pending') {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-8 text-center">
          <ClockIcon className="h-16 w-16 text-yellow-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-yellow-800 mb-2">Application Under Review</h2>
          <p className="text-yellow-700 mb-4">
            Thank you for applying to our affiliate program. Your application is currently being reviewed 
            by our team and you should hear back within 2-3 business days.
          </p>
          <div className="bg-white rounded-lg p-4 max-w-md mx-auto">
            <h3 className="font-semibold text-gray-900 mb-2">What happens next?</h3>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• We review your application and marketing experience</li>
              <li>• We verify your bank account details</li>
              <li>• You'll receive an email with our decision</li>
              <li>• If approved, you'll get access to your affiliate dashboard</li>
            </ul>
          </div>
        </div>
      </div>
    )
  }

  if (affiliateData.application_status === 'rejected') {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-8 text-center">
          <h2 className="text-2xl font-bold text-red-800 mb-2">Application Not Approved</h2>
          <p className="text-red-700">
            We're sorry, but your affiliate application was not approved at this time. 
            You can reapply after 30 days with additional marketing experience or qualifications.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Affiliate Dashboard</h1>
        <p className="text-gray-600">Track your performance and manage your affiliate marketing</p>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-gray-200 mb-8">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <tab.icon className="h-5 w-5" />
              <span>{tab.name}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <CurrencyDollarIcon className="h-8 w-8 text-green-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Total Earnings</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatCurrency(stats?.totalEarnings || 0)}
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
                  <p className="text-sm font-medium text-gray-500">Pending Earnings</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatCurrency(stats?.pendingEarnings || 0)}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <MouseIcon className="h-8 w-8 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Total Clicks</p>
                  <p className="text-2xl font-bold text-gray-900">{stats?.totalClicks || 0}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <TrendingUpIcon className="h-8 w-8 text-purple-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Conversion Rate</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {stats?.conversionRate?.toFixed(1) || 0}%
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* This Month Stats */}
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900 flex items-center">
                <CalendarIcon className="h-5 w-5 mr-2" />
                This Month's Performance
              </h3>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <p className="text-sm font-medium text-gray-500">Clicks This Month</p>
                  <p className="text-3xl font-bold text-blue-600">{stats?.clicksThisMonth || 0}</p>
                </div>
                <div className="text-center">
                  <p className="text-sm font-medium text-gray-500">Earnings This Month</p>
                  <p className="text-3xl font-bold text-green-600">
                    {formatCurrency(stats?.earningsThisMonth || 0)}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-sm font-medium text-gray-500">Conversions</p>
                  <p className="text-3xl font-bold text-purple-600">{stats?.totalConversions || 0}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Commissions */}
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Recent Commissions</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Course
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Order Total
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Commission
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {recentCommissions.length > 0 ? (
                    recentCommissions.map((commission) => (
                      <tr key={commission.id}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">
                            {commission.courses?.title || 'Unknown Course'}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {formatCurrency(commission.orders?.total || 0)}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-green-600">
                            {formatCurrency(commission.amount)}
                          </div>
                          <div className="text-xs text-gray-500">
                            {commission.percentage}% commission
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {getStatusBadge(commission.status)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(commission.created_at).toLocaleDateString()}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                        No commissions yet. Start promoting courses to earn commissions!
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Links Tab */}
      {activeTab === 'links' && (
        <AffiliateLinks affiliateId={affiliateData.id} />
      )}

      {/* Payouts Tab */}
      {activeTab === 'payouts' && (
        <PayoutHistory 
          affiliateId={affiliateData.id}
          bankDetails={{
            bank_name: affiliateData.bank_name,
            account_number: affiliateData.account_number,
            account_name: affiliateData.account_name
          }}
          pendingAmount={stats?.pendingEarnings || 0}
        />
      )}

      {/* Marketing Materials Tab */}
      {activeTab === 'materials' && (
        <MarketingMaterials affiliateId={affiliateData.id} />
      )}
    </div>
  )
}