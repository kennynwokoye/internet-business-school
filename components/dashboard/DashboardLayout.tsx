'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClientSupabase } from '@/lib/supabase'
import { hasPermission, canAccessDashboard, getDashboardRedirect } from '@/lib/auth/permissions'
import { User } from '@/lib/auth/types'
import { 
  HomeIcon,
  BookOpenIcon,
  UserGroupIcon,
  CurrencyDollarIcon,
  ChartBarIcon,
  CogIcon,
  BellIcon,
  UserCircleIcon,
  ArrowLeftOnRectangleIcon,
  Bars3Icon,
  XMarkIcon
} from '@heroicons/react/24/outline'

interface DashboardLayoutProps {
  children: React.ReactNode
  user: User
  title: string
  currentPath: string
}

interface NavigationItem {
  name: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  permission?: string
  roles?: Array<'member' | 'affiliate' | 'admin' | 'superadmin'>
}

export default function DashboardLayout({ children, user, title, currentPath }: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [notifications, setNotifications] = useState<any[]>([])
  const [showNotifications, setShowNotifications] = useState(false)
  const router = useRouter()
  const supabase = createClientSupabase()

  useEffect(() => {
    loadNotifications()
    
    // Set up real-time subscription for notifications
    const notificationSubscription = supabase
      .channel('notifications')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'notifications',
        filter: `user_id=eq.${user.id}`
      }, (payload) => {
        setNotifications(prev => [payload.new as any, ...prev.slice(0, 4)])
      })
      .subscribe()

    // Set up real-time subscription for user data updates
    const userSubscription = supabase
      .channel('user_updates')
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'users',
        filter: `id=eq.${user.id}`
      }, () => {
        // Refresh user data when updated
        window.location.reload()
      })
      .subscribe()

    return () => {
      supabase.removeChannel(notificationSubscription)
      supabase.removeChannel(userSubscription)
    }
  }, [user.id])

  const loadNotifications = async () => {
    try {
      const { data } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', user.id)
        .eq('read', false)
        .order('created_at', { ascending: false })
        .limit(5)

      setNotifications(data || [])
    } catch (error) {
      console.error('Error loading notifications:', error)
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/')
  }

  const getNavigation = (): NavigationItem[] => {
    const baseNavigation: NavigationItem[] = [
      {
        name: 'Dashboard',
        href: getDashboardRedirect(user),
        icon: HomeIcon,
      },
    ]

    // Member navigation
    if (canAccessDashboard(user, 'member')) {
      baseNavigation.push(
        {
          name: 'My Courses',
          href: '/member/courses',
          icon: BookOpenIcon,
          roles: ['member', 'affiliate', 'admin', 'superadmin']
        },
        {
          name: 'Certificates',
          href: '/member/certificates',
          icon: BookOpenIcon,
          roles: ['member', 'affiliate', 'admin', 'superadmin']
        }
      )
    }

    // Affiliate navigation
    if (canAccessDashboard(user, 'affiliate')) {
      baseNavigation.push(
        {
          name: 'Affiliate Dashboard',
          href: '/affiliate/dashboard',
          icon: CurrencyDollarIcon,
          permission: 'view_affiliate_dashboard'
        },
        {
          name: 'Marketing Materials',
          href: '/affiliate/materials',
          icon: ChartBarIcon,
          permission: 'access_marketing_materials'
        }
      )
    }

    // Admin navigation
    if (canAccessDashboard(user, 'admin')) {
      baseNavigation.push(
        {
          name: 'Admin Dashboard',
          href: '/admin/dashboard',
          icon: UserGroupIcon,
          permission: 'access_admin_panel'
        },
        {
          name: 'Manage Users',
          href: '/admin/users',
          icon: UserGroupIcon,
          permission: 'manage_users'
        },
        {
          name: 'Manage Courses',
          href: '/admin/courses',
          icon: BookOpenIcon,
          permission: 'manage_courses'
        },
        {
          name: 'Affiliates',
          href: '/admin/affiliates',
          icon: CurrencyDollarIcon,
          permission: 'manage_affiliates'
        },
        {
          name: 'Analytics',
          href: '/admin/analytics',
          icon: ChartBarIcon,
          permission: 'view_analytics'
        }
      )
    }

    // Superadmin navigation
    if (canAccessDashboard(user, 'superadmin')) {
      baseNavigation.push(
        {
          name: 'System Dashboard',
          href: '/superadmin/dashboard',
          icon: CogIcon,
          permission: 'manage_system'
        },
        {
          name: 'Integrations',
          href: '/superadmin/integrations',
          icon: CogIcon,
          permission: 'manage_integrations'
        },
        {
          name: 'System Logs',
          href: '/superadmin/logs',
          icon: ChartBarIcon,
          permission: 'view_system_logs'
        }
      )
    }

    // Filter navigation based on permissions
    return baseNavigation.filter(item => {
      if (item.permission) {
        return hasPermission(user, item.permission)
      }
      if (item.roles) {
        return item.roles.includes(user.role)
      }
      return true
    })
  }

  const navigation = getNavigation()

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <div className="absolute inset-0 bg-gray-600 opacity-75"></div>
        </div>
      )}

      {/* Sidebar */}
      <div className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200">
          <h1 className="text-xl font-bold text-gray-900">IBS Platform</h1>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-gray-500 hover:text-gray-700"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        <nav className="mt-6 px-4">
          <div className="space-y-2">
            {navigation.map((item) => {
              const isActive = currentPath === item.href || currentPath.startsWith(item.href + '/')
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`
                    flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors duration-150
                    ${isActive 
                      ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700' 
                      : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                    }
                  `}
                >
                  <item.icon className="mr-3 h-5 w-5" />
                  {item.name}
                </Link>
              )
            })}
          </div>
        </nav>

        {/* User menu at bottom */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200">
          <div className="flex items-center space-x-3 mb-3">
            <UserCircleIcon className="h-8 w-8 text-gray-400" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {user.name || user.email}
              </p>
              <p className="text-xs text-gray-500 capitalize">
                {user.role}
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center w-full px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-150"
          >
            <ArrowLeftOnRectangleIcon className="mr-2 h-4 w-4" />
            Sign out
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="bg-white shadow-sm border-b border-gray-200">
          <div className="flex items-center justify-between h-16 px-6">
            <div className="flex items-center">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden text-gray-500 hover:text-gray-700 mr-4"
              >
                <Bars3Icon className="h-6 w-6" />
              </button>
              <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
            </div>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 text-gray-500 hover:text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded-lg"
              >
                <BellIcon className="h-6 w-6" />
                {notifications.length > 0 && (
                  <span className="absolute top-0 right-0 block h-3 w-3 rounded-full bg-red-400 ring-2 ring-white"></span>
                )}
              </button>

              {/* Notifications dropdown */}
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg ring-1 ring-black ring-opacity-5 z-50">
                  <div className="p-4">
                    <h3 className="text-sm font-medium text-gray-900 mb-3">Notifications</h3>
                    {notifications.length > 0 ? (
                      <div className="space-y-3">
                        {notifications.map((notification) => (
                          <div key={notification.id} className="p-3 bg-gray-50 rounded-lg">
                            <p className="text-sm font-medium text-gray-900">{notification.title}</p>
                            <p className="text-xs text-gray-600 mt-1">{notification.message}</p>
                            <p className="text-xs text-gray-500 mt-1">
                              {new Date(notification.created_at).toLocaleDateString()}
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-500">No new notifications</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  )
}