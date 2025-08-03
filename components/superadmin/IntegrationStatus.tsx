'use client'

import { useState, useEffect } from 'react'
import { createClientSupabase } from '@/lib/supabase'
import { IntegrationStatus as IntegrationStatusType } from '@/lib/dashboard/types'
import {
  CloudIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  XCircleIcon,
  ArrowPathIcon,
  Cog6ToothIcon,
  CreditCardIcon,
  CircleStackIcon,
  EnvelopeIcon
} from '@heroicons/react/24/outline'

export default function IntegrationStatus() {
  const [integrations, setIntegrations] = useState<IntegrationStatusType>({
    paystack: {
      status: 'connected',
      lastSync: new Date().toISOString(),
      totalTransactions: 1247
    },
    supabase: {
      status: 'connected',
      lastBackup: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      storageUsed: 2.3
    },
    email: {
      status: 'connected',
      provider: 'SendGrid',
      lastSent: new Date(Date.now() - 60 * 60 * 1000).toISOString()
    }
  })
  const [loading, setLoading] = useState(false)
  const supabase = createClientSupabase()

  const refreshIntegrationStatus = async () => {
    setLoading(true)
    try {
      // In a real app, you would check actual integration status
      // For now, we'll simulate API calls

      // Check Paystack status
      const paystackStatus = Math.random() > 0.1 ? 'connected' : 'error'
      
      // Check Supabase status  
      const supabaseStatus = 'connected'
      
      // Check Email provider status
      const emailStatus = Math.random() > 0.05 ? 'connected' : 'disconnected'

      // Update state with new status
      setIntegrations({
        paystack: {
          ...integrations.paystack,
          status: paystackStatus,
          lastSync: new Date().toISOString()
        },
        supabase: {
          ...integrations.supabase,
          status: supabaseStatus
        },
        email: {
          ...integrations.email,
          status: emailStatus,
          lastSent: emailStatus === 'connected' ? new Date().toISOString() : integrations.email.lastSent
        }
      })
    } catch (error) {
      console.error('Error refreshing integration status:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'connected':
        return <CheckCircleIcon className="h-5 w-5 text-green-500" />
      case 'disconnected':
        return <XCircleIcon className="h-5 w-5 text-red-500" />
      case 'error':
        return <ExclamationTriangleIcon className="h-5 w-5 text-red-500" />
      default:
        return <ExclamationTriangleIcon className="h-5 w-5 text-yellow-500" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected':
        return 'text-green-600 bg-green-100'
      case 'disconnected':
        return 'text-red-600 bg-red-100'
      case 'error':
        return 'text-red-600 bg-red-100'
      default:
        return 'text-yellow-600 bg-yellow-100'
    }
  }

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60))
    
    if (diffInMinutes < 1) return 'Just now'
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`
    return `${Math.floor(diffInMinutes / 1440)}d ago`
  }

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <CloudIcon className="h-6 w-6 text-purple-600 mr-2" />
            <h3 className="text-lg font-medium text-gray-900">Integration Status</h3>
          </div>
          <button
            onClick={refreshIntegrationStatus}
            disabled={loading}
            className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 disabled:opacity-50"
          >
            <ArrowPathIcon className={`h-5 w-5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      <div className="p-6">
        <div className="space-y-4">
          {/* Paystack Integration */}
          <div className="border border-gray-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="flex-shrink-0">
                  <CreditCardIcon className="h-8 w-8 text-blue-600" />
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-900">Paystack</h4>
                  <p className="text-sm text-gray-500">Payment processing</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                {getStatusIcon(integrations.paystack.status)}
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(integrations.paystack.status)}`}>
                  {integrations.paystack.status}
                </span>
              </div>
            </div>
            
            <div className="mt-3 grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-500">Last Sync:</span>
                <div className="font-medium text-gray-900">
                  {formatTimeAgo(integrations.paystack.lastSync)}
                </div>
              </div>
              <div>
                <span className="text-gray-500">Transactions:</span>
                <div className="font-medium text-gray-900">
                  {integrations.paystack.totalTransactions.toLocaleString()}
                </div>
              </div>
            </div>

            <div className="mt-3 flex justify-end">
              <button className="text-sm text-blue-600 hover:text-blue-800 font-medium">
                Configure
              </button>
            </div>
          </div>

          {/* Supabase Integration */}
          <div className="border border-gray-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="flex-shrink-0">
                  <CircleStackIcon className="h-8 w-8 text-green-600" />
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-900">Supabase</h4>
                  <p className="text-sm text-gray-500">Database & Auth</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                {getStatusIcon(integrations.supabase.status)}
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(integrations.supabase.status)}`}>
                  {integrations.supabase.status}
                </span>
              </div>
            </div>
            
            <div className="mt-3 grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-500">Last Backup:</span>
                <div className="font-medium text-gray-900">
                  {formatTimeAgo(integrations.supabase.lastBackup)}
                </div>
              </div>
              <div>
                <span className="text-gray-500">Storage Used:</span>
                <div className="font-medium text-gray-900">
                  {integrations.supabase.storageUsed} GB
                </div>
              </div>
            </div>

            <div className="mt-3 flex justify-end">
              <button className="text-sm text-blue-600 hover:text-blue-800 font-medium">
                Manage
              </button>
            </div>
          </div>

          {/* Email Integration */}
          <div className="border border-gray-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="flex-shrink-0">
                  <EnvelopeIcon className="h-8 w-8 text-purple-600" />
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-900">Email Service</h4>
                  <p className="text-sm text-gray-500">{integrations.email.provider}</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                {getStatusIcon(integrations.email.status)}
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(integrations.email.status)}`}>
                  {integrations.email.status}
                </span>
              </div>
            </div>
            
            <div className="mt-3 grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-500">Last Email:</span>
                <div className="font-medium text-gray-900">
                  {formatTimeAgo(integrations.email.lastSent)}
                </div>
              </div>
              <div>
                <span className="text-gray-500">Provider:</span>
                <div className="font-medium text-gray-900">
                  {integrations.email.provider}
                </div>
              </div>
            </div>

            <div className="mt-3 flex justify-end">
              <button className="text-sm text-blue-600 hover:text-blue-800 font-medium">
                Settings
              </button>
            </div>
          </div>
        </div>

        {/* Overall Status Summary */}
        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Cog6ToothIcon className="h-5 w-5 text-gray-600" />
              <span className="text-sm font-medium text-gray-900">
                Overall System Health
              </span>
            </div>
            <div className="flex items-center space-x-2">
              {Object.values(integrations).every(integration => integration.status === 'connected') ? (
                <>
                  <CheckCircleIcon className="h-5 w-5 text-green-500" />
                  <span className="text-sm font-medium text-green-600">All Systems Operational</span>
                </>
              ) : (
                <>
                  <ExclamationTriangleIcon className="h-5 w-5 text-yellow-500" />
                  <span className="text-sm font-medium text-yellow-600">Some Issues Detected</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-6 flex flex-col space-y-2">
          <a
            href="/superadmin/integrations"
            className="w-full text-center px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
          >
            Manage All Integrations
          </a>
          <button
            onClick={refreshIntegrationStatus}
            disabled={loading}
            className="w-full px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Refreshing...' : 'Refresh Status'}
          </button>
        </div>
      </div>
    </div>
  )
}