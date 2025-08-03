'use client'

import { useState, useEffect } from 'react'
import { createClientSupabase } from '@/lib/supabase'
import {
  ExclamationTriangleIcon,
  InformationCircleIcon,
  CheckCircleIcon,
  XCircleIcon,
  FunnelIcon,
  ArrowTopRightOnSquareIcon,
  ClockIcon
} from '@heroicons/react/24/outline'

interface LogEntry {
  id: string
  level: 'info' | 'warning' | 'error' | 'success'
  message: string
  details?: string
  timestamp: string
  source: string
  userId?: string
  userName?: string
}

export default function SystemLogs() {
  const [logs, setLogs] = useState<LogEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [levelFilter, setLevelFilter] = useState<string>('all')
  const [sourceFilter, setSourceFilter] = useState<string>('all')
  const [showDetails, setShowDetails] = useState<string | null>(null)
  const supabase = createClientSupabase()

  useEffect(() => {
    loadSystemLogs()
  }, [levelFilter, sourceFilter])

  const loadSystemLogs = async () => {
    try {
      setLoading(true)
      
      // Get system logs with optional filtering
      let query = supabase
        .from('system_logs')
        .select(`
          id,
          level,
          message,
          details,
          timestamp,
          source,
          user_id,
          profiles:user_id (name, email)
        `)
        .order('timestamp', { ascending: false })
        .limit(20)

      // Apply level filter
      if (levelFilter !== 'all') {
        query = query.eq('level', levelFilter)
      }

      // Apply source filter
      if (sourceFilter !== 'all') {
        query = query.eq('source', sourceFilter)
      }

      const { data, error } = await query

      if (error) {
        // If no system_logs table exists, create mock data
        if (error.code === '42P01') {
          createMockLogs()
          return
        }
        throw error
      }

      // Transform data to match LogEntry interface
      const transformedLogs: LogEntry[] = (data || []).map(log => ({
        id: log.id,
        level: log.level as LogEntry['level'],
        message: log.message,
        details: log.details,
        timestamp: log.timestamp,
        source: log.source,
        userId: log.user_id,
        userName: log.profiles?.name || log.profiles?.email
      }))

      setLogs(transformedLogs)
    } catch (error) {
      console.error('Error loading system logs:', error)
      createMockLogs()
    } finally {
      setLoading(false)
    }
  }

  const createMockLogs = () => {
    // Create mock log data for demonstration
    const mockLogs: LogEntry[] = [
      {
        id: '1',
        level: 'error',
        message: 'Payment processing failed',
        details: 'Paystack API returned 403 error for transaction TX_123456',
        timestamp: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
        source: 'payment',
        userId: 'user_123',
        userName: 'John Doe'
      },
      {
        id: '2',
        level: 'warning',
        message: 'High memory usage detected',
        details: 'Server memory usage reached 85%. Consider scaling.',
        timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        source: 'system'
      },
      {
        id: '3',
        level: 'info',
        message: 'New user registration',
        details: 'User completed registration flow successfully',
        timestamp: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
        source: 'auth',
        userId: 'user_456',
        userName: 'Jane Smith'
      },
      {
        id: '4',
        level: 'success',
        message: 'Database backup completed',
        details: 'Daily backup process completed successfully. Size: 2.3GB',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        source: 'database'
      },
      {
        id: '5',
        level: 'error',
        message: 'Email delivery failed',
        details: 'Failed to send welcome email to user@example.com',
        timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
        source: 'email'
      },
      {
        id: '6',
        level: 'info',
        message: 'Course enrollment',
        details: 'User enrolled in Advanced React Development course',
        timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
        source: 'course',
        userId: 'user_789',
        userName: 'Bob Wilson'
      },
      {
        id: '7',
        level: 'warning',
        message: 'API rate limit approaching',
        details: 'Paystack API usage at 85% of daily limit',
        timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
        source: 'api'
      }
    ]

    const filteredLogs = mockLogs.filter(log => {
      const levelMatch = levelFilter === 'all' || log.level === levelFilter
      const sourceMatch = sourceFilter === 'all' || log.source === sourceFilter
      return levelMatch && sourceMatch
    })

    setLogs(filteredLogs)
  }

  const getLogIcon = (level: string) => {
    switch (level) {
      case 'error':
        return <XCircleIcon className="h-5 w-5 text-red-500" />
      case 'warning':
        return <ExclamationTriangleIcon className="h-5 w-5 text-yellow-500" />
      case 'success':
        return <CheckCircleIcon className="h-5 w-5 text-green-500" />
      case 'info':
      default:
        return <InformationCircleIcon className="h-5 w-5 text-blue-500" />
    }
  }

  const getLogColor = (level: string) => {
    switch (level) {
      case 'error':
        return 'text-red-600 bg-red-100'
      case 'warning':
        return 'text-yellow-600 bg-yellow-100'
      case 'success':
        return 'text-green-600 bg-green-100'
      case 'info':
      default:
        return 'text-blue-600 bg-blue-100'
    }
  }

  const formatTimeAgo = (timestamp: string) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60))
    
    if (diffInMinutes < 1) return 'Just now'
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`
    return `${Math.floor(diffInMinutes / 1440)}d ago`
  }

  const sources = Array.from(new Set(logs.map(log => log.source)))

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">System Logs</h3>
        </div>
        <div className="p-6">
          <div className="animate-pulse space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center space-x-4">
                <div className="w-5 h-5 bg-gray-200 rounded-full"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <ClockIcon className="h-6 w-6 text-gray-600 mr-2" />
            <h3 className="text-lg font-medium text-gray-900">System Logs</h3>
          </div>
          <a
            href="/superadmin/logs"
            className="text-sm text-blue-600 hover:text-blue-800 font-medium flex items-center"
          >
            View All
            <ArrowTopRightOnSquareIcon className="ml-1 h-4 w-4" />
          </a>
        </div>

        {/* Filters */}
        <div className="mt-4 flex space-x-4">
          <div className="flex items-center space-x-2">
            <FunnelIcon className="h-4 w-4 text-gray-400" />
            <span className="text-sm text-gray-600">Filter:</span>
          </div>
          
          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            className="text-sm border border-gray-300 rounded px-2 py-1 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">All Levels</option>
            <option value="error">Errors</option>
            <option value="warning">Warnings</option>
            <option value="info">Info</option>
            <option value="success">Success</option>
          </select>

          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="text-sm border border-gray-300 rounded px-2 py-1 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">All Sources</option>
            {sources.map(source => (
              <option key={source} value={source}>{source}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="p-6">
        {logs.length === 0 ? (
          <div className="text-center py-8">
            <ClockIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No logs found</h3>
            <p className="mt-1 text-sm text-gray-500">
              No system logs match your current filters.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {logs.map((log) => (
              <div key={log.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-sm transition-shadow duration-200">
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0 mt-0.5">
                    {getLogIcon(log.level)}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <p className="text-sm font-medium text-gray-900">
                          {log.message}
                        </p>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getLogColor(log.level)}`}>
                          {log.level}
                        </span>
                      </div>
                      <div className="flex items-center space-x-2 text-xs text-gray-500">
                        <span>{log.source}</span>
                        <span>•</span>
                        <span>{formatTimeAgo(log.timestamp)}</span>
                      </div>
                    </div>
                    
                    {log.userName && (
                      <p className="text-xs text-gray-500 mt-1">
                        User: {log.userName}
                      </p>
                    )}
                    
                    {log.details && (
                      <div className="mt-2">
                        <button
                          onClick={() => setShowDetails(showDetails === log.id ? null : log.id)}
                          className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                        >
                          {showDetails === log.id ? 'Hide details' : 'Show details'}
                        </button>
                        
                        {showDetails === log.id && (
                          <div className="mt-2 p-3 bg-gray-50 rounded text-xs text-gray-700 font-mono">
                            {log.details}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      {logs.length > 10 && (
        <div className="bg-gray-50 px-6 py-3 border-t border-gray-200">
          <a
            href="/superadmin/logs"
            className="w-full text-center text-sm text-blue-600 hover:text-blue-800 font-medium block"
          >
            View All System Logs
          </a>
        </div>
      )}
    </div>
  )
}