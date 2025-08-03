import { redirect } from 'next/navigation'
import { createServerSupabase } from '@/lib/supabase'
import { canAccessDashboard } from '@/lib/auth/permissions'
import DashboardLayout from '@/components/dashboard/DashboardLayout'
import { StatsGrid, StatCard } from '@/components/dashboard/DashboardStats'
import ActivityFeed from '@/components/dashboard/ActivityFeed'
import SystemOverview from '@/components/superadmin/SystemOverview'
import IntegrationStatus from '@/components/superadmin/IntegrationStatus'
import SystemLogs from '@/components/superadmin/SystemLogs'
import { 
  ServerIcon,
  CpuChipIcon,
  CircleStackIcon,
  ShieldCheckIcon,
  ExclamationTriangleIcon,
  ChartBarIcon,
  ClockIcon,
  WifiIcon,
  CloudIcon
} from '@heroicons/react/24/outline'

export default async function SuperAdminDashboard() {
  const supabase = createServerSupabase()
  
  // Get current user
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  
  if (authError || !user) {
    redirect('/auth/login')
  }

  // Get user profile and role
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (!profile || !canAccessDashboard(profile, 'superadmin')) {
    redirect('/auth/login')
  }

  // Get system metrics (simulated for now)
  // In a real app, these would come from monitoring services
  const systemMetrics = {
    serverUptime: 99.9,
    memoryUsage: 68,
    cpuUsage: 45,
    activeConnections: 1247,
    errorRate: 0.02,
    responseTime: 234,
    databaseConnections: 15,
    storageUsed: 78,
    bandwidthUsed: 56
  }

  // Get platform statistics
  const [
    { data: totalUsers },
    { data: totalCourses },
    { data: totalRevenue },
    { data: totalAffiliates },
    { data: systemErrors }
  ] = await Promise.all([
    supabase.from('profiles').select('id', { count: 'exact' }),
    supabase.from('courses').select('id', { count: 'exact' }),
    supabase.from('orders').select('total').eq('status', 'completed'),
    supabase.from('affiliates').select('id', { count: 'exact' }),
    supabase.from('system_logs').select('id').eq('level', 'error').gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
  ])

  const platformStats = {
    totalUsers: totalUsers?.length || 0,
    totalCourses: totalCourses?.length || 0,
    totalRevenue: totalRevenue?.reduce((sum, order) => sum + order.total, 0) || 0,
    totalAffiliates: totalAffiliates?.length || 0,
    errorCount: systemErrors?.length || 0
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0
    }).format(amount)
  }

  const currentPath = '/superadmin/dashboard'

  return (
    <DashboardLayout user={profile} title="System Dashboard" currentPath={currentPath}>
      <div className="space-y-8">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-red-600 to-purple-600 rounded-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">
                System Control Center
              </h1>
              <p className="text-red-100 mt-2">
                Monitor platform health, manage integrations, and oversee operations
              </p>
            </div>
            <div className="text-right">
              <div className="flex items-center space-x-2">
                <div className={`w-3 h-3 rounded-full ${systemMetrics.serverUptime > 99 ? 'bg-green-400' : 'bg-red-400'}`}></div>
                <span className="text-xl font-bold">{systemMetrics.serverUptime}%</span>
              </div>
              <p className="text-sm text-red-100">System Uptime</p>
            </div>
          </div>
        </div>

        {/* System Health Alerts */}
        {(systemMetrics.errorRate > 0.05 || systemMetrics.cpuUsage > 80 || systemMetrics.memoryUsage > 85) && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex">
              <ExclamationTriangleIcon className="h-5 w-5 text-red-400" />
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">
                  System Health Alerts
                </h3>
                <div className="text-sm text-red-700 mt-1 space-y-1">
                  {systemMetrics.errorRate > 0.05 && (
                    <p>• High error rate detected: {(systemMetrics.errorRate * 100).toFixed(2)}%</p>
                  )}
                  {systemMetrics.cpuUsage > 80 && (
                    <p>• High CPU usage: {systemMetrics.cpuUsage}%</p>
                  )}
                  {systemMetrics.memoryUsage > 85 && (
                    <p>• High memory usage: {systemMetrics.memoryUsage}%</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* System Metrics Grid */}
        <div>
          <h2 className="text-lg font-medium text-gray-900 mb-4">System Metrics</h2>
          <StatsGrid columns={4}>
            <StatCard
              title="CPU Usage"
              value={`${systemMetrics.cpuUsage}%`}
              icon={<CpuChipIcon className="h-6 w-6" />}
              color={systemMetrics.cpuUsage > 80 ? 'red' : systemMetrics.cpuUsage > 60 ? 'yellow' : 'green'}
              subtitle={`${systemMetrics.activeConnections} active connections`}
            />
            <StatCard
              title="Memory Usage"
              value={`${systemMetrics.memoryUsage}%`}
              icon={<ServerIcon className="h-6 w-6" />}
              color={systemMetrics.memoryUsage > 85 ? 'red' : systemMetrics.memoryUsage > 70 ? 'yellow' : 'green'}
              subtitle="System memory"
            />
            <StatCard
              title="Response Time"
              value={`${systemMetrics.responseTime}ms`}
              icon={<ClockIcon className="h-6 w-6" />}
              color={systemMetrics.responseTime > 500 ? 'red' : systemMetrics.responseTime > 300 ? 'yellow' : 'green'}
              subtitle="Average response"
            />
            <StatCard
              title="Error Rate"
              value={`${(systemMetrics.errorRate * 100).toFixed(2)}%`}
              icon={<ExclamationTriangleIcon className="h-6 w-6" />}
              color={systemMetrics.errorRate > 0.05 ? 'red' : systemMetrics.errorRate > 0.02 ? 'yellow' : 'green'}
              subtitle="24h error rate"
            />
          </StatsGrid>
        </div>

        {/* Platform Statistics */}
        <div>
          <h2 className="text-lg font-medium text-gray-900 mb-4">Platform Statistics</h2>
          <StatsGrid columns={4}>
            <StatCard
              title="Total Users"
              value={platformStats.totalUsers}
              icon={<WifiIcon className="h-6 w-6" />}
              color="blue"
              subtitle="All user accounts"
            />
            <StatCard
              title="Total Courses"
              value={platformStats.totalCourses}
              icon={<CircleStackIcon className="h-6 w-6" />}
              color="green"
              subtitle="Published courses"
            />
            <StatCard
              title="Total Revenue"
              value={formatCurrency(platformStats.totalRevenue)}
              icon={<ChartBarIcon className="h-6 w-6" />}
              color="purple"
              subtitle="All-time revenue"
            />
            <StatCard
              title="Affiliates"
              value={platformStats.totalAffiliates}
              icon={<CloudIcon className="h-6 w-6" />}
              color="indigo"
              subtitle="Active affiliates"
            />
          </StatsGrid>
        </div>

        {/* Main Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* System Overview - Takes 2 columns */}
          <div className="lg:col-span-2">
            <SystemOverview metrics={systemMetrics} />
          </div>

          {/* Integration Status - Takes 1 column */}
          <div>
            <IntegrationStatus />
          </div>
        </div>

        {/* Bottom Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* System Logs */}
          <div>
            <SystemLogs />
          </div>

          {/* Activity Feed */}
          <div>
            <ActivityFeed 
              limit={8}
              showUserInfo={true}
              activityTypes={[
                'user_registered',
                'course_created',
                'affiliate_sale',
                'payout_received'
              ]}
            />
          </div>
        </div>

        {/* Quick System Actions */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">System Actions</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <a
              href="/superadmin/system"
              className="flex items-center p-4 border border-gray-300 rounded-lg hover:border-red-500 hover:shadow-md transition-all duration-200"
            >
              <ServerIcon className="h-8 w-8 text-red-600 mr-3" />
              <div>
                <h4 className="font-medium text-gray-900">System Config</h4>
                <p className="text-sm text-gray-500">Server settings</p>
              </div>
            </a>

            <a
              href="/superadmin/integrations"
              className="flex items-center p-4 border border-gray-300 rounded-lg hover:border-blue-500 hover:shadow-md transition-all duration-200"
            >
              <CloudIcon className="h-8 w-8 text-blue-600 mr-3" />
              <div>
                <h4 className="font-medium text-gray-900">Integrations</h4>
                <p className="text-sm text-gray-500">Manage services</p>
              </div>
            </a>

            <a
              href="/superadmin/logs"
              className="flex items-center p-4 border border-gray-300 rounded-lg hover:border-yellow-500 hover:shadow-md transition-all duration-200"
            >
              <ChartBarIcon className="h-8 w-8 text-yellow-600 mr-3" />
              <div>
                <h4 className="font-medium text-gray-900">System Logs</h4>
                <p className="text-sm text-gray-500">View all logs</p>
              </div>
            </a>

            <a
              href="/superadmin/security"
              className="flex items-center p-4 border border-gray-300 rounded-lg hover:border-green-500 hover:shadow-md transition-all duration-200"
            >
              <ShieldCheckIcon className="h-8 w-8 text-green-600 mr-3" />
              <div>
                <h4 className="font-medium text-gray-900">Security</h4>
                <p className="text-sm text-gray-500">Security audit</p>
              </div>
            </a>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}