'use client'

import { useState, useEffect } from 'react'
import { createClientSupabase } from '@/lib/supabase'
import { ActivityItem } from '@/lib/dashboard/types'
import {
  BookOpenIcon,
  CurrencyDollarIcon,
  AcademicCapIcon,
  UserPlusIcon,
  TrophyIcon,
  ClockIcon,
  EyeIcon,
  ChevronRightIcon
} from '@heroicons/react/24/outline'

interface ActivityFeedProps {
  userId?: string
  limit?: number
  showUserInfo?: boolean
  activityTypes?: string[]
  refreshTrigger?: number
}

export default function ActivityFeed({ 
  userId, 
  limit = 10, 
  showUserInfo = false,
  activityTypes,
  refreshTrigger 
}: ActivityFeedProps) {
  const [activities, setActivities] = useState<ActivityItem[]>([])
  const [loading, setLoading] = useState(true)
  const [showAll, setShowAll] = useState(false)
  const supabase = createClientSupabase()

  useEffect(() => {
    loadActivities()
  }, [userId, refreshTrigger])

  const loadActivities = async () => {
    try {
      setLoading(true)
      let query = supabase
        .from('activities')
        .select(`
          *,
          user:user_id (
            id,
            name,
            email
          )
        `)
        .order('created_at', { ascending: false })

      // Filter by user if specified
      if (userId) {
        query = query.eq('user_id', userId)
      }

      // Filter by activity types if specified
      if (activityTypes && activityTypes.length > 0) {
        query = query.in('type', activityTypes)
      }

      // Apply limit
      query = query.limit(limit)

      const { data, error } = await query

      if (error) throw error

      // Transform the data to match ActivityItem interface
      const transformedActivities: ActivityItem[] = (data || []).map(item => ({
        id: item.id,
        type: item.type,
        title: item.title,
        description: item.description,
        timestamp: item.created_at,
        metadata: item.metadata || {},
        userId: item.user_id,
        userName: item.user?.name || item.user?.email
      }))

      setActivities(transformedActivities)
    } catch (error) {
      console.error('Error loading activities:', error)
    } finally {
      setLoading(false)
    }
  }

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'course_enrollment':
        return BookOpenIcon
      case 'lesson_completion':
        return ClockIcon
      case 'certificate_earned':
        return AcademicCapIcon
      case 'affiliate_sale':
        return CurrencyDollarIcon
      case 'payout_received':
        return CurrencyDollarIcon
      case 'course_created':
        return BookOpenIcon
      case 'user_registered':
        return UserPlusIcon
      default:
        return EyeIcon
    }
  }

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'course_enrollment':
        return 'text-blue-600 bg-blue-100'
      case 'lesson_completion':
        return 'text-green-600 bg-green-100'
      case 'certificate_earned':
        return 'text-purple-600 bg-purple-100'
      case 'affiliate_sale':
        return 'text-emerald-600 bg-emerald-100'
      case 'payout_received':
        return 'text-yellow-600 bg-yellow-100'
      case 'course_created':
        return 'text-indigo-600 bg-indigo-100'
      case 'user_registered':
        return 'text-orange-600 bg-orange-100'
      default:
        return 'text-gray-600 bg-gray-100'
    }
  }

  const formatTimeAgo = (timestamp: string) => {
    const now = new Date()
    const activityTime = new Date(timestamp)
    const diffInSeconds = Math.floor((now.getTime() - activityTime.getTime()) / 1000)

    if (diffInSeconds < 60) {
      return 'Just now'
    } else if (diffInSeconds < 3600) {
      const minutes = Math.floor(diffInSeconds / 60)
      return `${minutes} minute${minutes > 1 ? 's' : ''} ago`
    } else if (diffInSeconds < 86400) {
      const hours = Math.floor(diffInSeconds / 3600)
      return `${hours} hour${hours > 1 ? 's' : ''} ago`
    } else if (diffInSeconds < 604800) {
      const days = Math.floor(diffInSeconds / 86400)
      return `${days} day${days > 1 ? 's' : ''} ago`
    } else {
      return activityTime.toLocaleDateString()
    }
  }

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Recent Activity</h3>
        </div>
        <div className="p-6">
          <div className="animate-pulse space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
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

  const displayedActivities = showAll ? activities : activities.slice(0, 5)

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium text-gray-900">Recent Activity</h3>
          {activities.length > 5 && (
            <button
              onClick={() => setShowAll(!showAll)}
              className="text-sm text-blue-600 hover:text-blue-800 font-medium"
            >
              {showAll ? 'Show Less' : `View All (${activities.length})`}
            </button>
          )}
        </div>
      </div>
      
      <div className="p-6">
        {activities.length === 0 ? (
          <div className="text-center py-8">
            <EyeIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No activity yet</h3>
            <p className="mt-1 text-sm text-gray-500">
              Activities will appear here once users start interacting with the platform.
            </p>
          </div>
        ) : (
          <div className="flow-root">
            <ul className="-mb-8">
              {displayedActivities.map((activity, index) => {
                const Icon = getActivityIcon(activity.type)
                const colors = getActivityColor(activity.type)
                const isLast = index === displayedActivities.length - 1

                return (
                  <li key={activity.id}>
                    <div className="relative pb-8">
                      {!isLast && (
                        <span 
                          className="absolute top-5 left-5 -ml-px h-full w-0.5 bg-gray-200" 
                          aria-hidden="true" 
                        />
                      )}
                      <div className="relative flex items-start space-x-3">
                        <div className={`relative px-1 ${colors} rounded-full flex items-center justify-center h-10 w-10`}>
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <p className="text-sm font-medium text-gray-900">
                                {activity.title}
                                {showUserInfo && activity.userName && (
                                  <span className="text-gray-500"> by {activity.userName}</span>
                                )}
                              </p>
                              <p className="text-sm text-gray-500 mt-0.5">
                                {activity.description}
                              </p>
                            </div>
                            <div className="flex items-center space-x-2">
                              <time className="text-xs text-gray-500 whitespace-nowrap">
                                {formatTimeAgo(activity.timestamp)}
                              </time>
                              {activity.metadata?.actionUrl && (
                                <ChevronRightIcon className="h-4 w-4 text-gray-400" />
                              )}
                            </div>
                          </div>
                          
                          {/* Additional metadata display */}
                          {activity.metadata && Object.keys(activity.metadata).length > 0 && (
                            <div className="mt-2 text-xs text-gray-500">
                              {activity.metadata.courseName && (
                                <span className="inline-flex items-center px-2 py-1 rounded-full bg-gray-100 text-gray-600 mr-2">
                                  Course: {activity.metadata.courseName}
                                </span>
                              )}
                              {activity.metadata.amount && (
                                <span className="inline-flex items-center px-2 py-1 rounded-full bg-green-100 text-green-600 mr-2">
                                  ₦{Number(activity.metadata.amount).toLocaleString()}
                                </span>
                              )}
                              {activity.metadata.commission && (
                                <span className="inline-flex items-center px-2 py-1 rounded-full bg-blue-100 text-blue-600">
                                  {activity.metadata.commission}% commission
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>
        )}
      </div>
      
      {activities.length > 5 && !showAll && (
        <div className="bg-gray-50 px-6 py-3 border-t border-gray-200">
          <button
            onClick={() => setShowAll(true)}
            className="w-full text-center text-sm text-blue-600 hover:text-blue-800 font-medium"
          >
            View All {activities.length} Activities
          </button>
        </div>
      )}
    </div>
  )
}