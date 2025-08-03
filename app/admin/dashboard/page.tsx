import { redirect } from 'next/navigation'
import { createServerSupabase } from '@/lib/supabase'
import { canAccessDashboard } from '@/lib/auth/permissions'
import DashboardLayout from '@/components/dashboard/DashboardLayout'
import { StatsGrid, StatCard } from '@/components/dashboard/DashboardStats'
import ActivityFeed from '@/components/dashboard/ActivityFeed'
import UserManagement from '@/components/admin/UserManagement'
import CourseManagement from '@/components/admin/CourseManagement'
import RevenueChart from '@/components/admin/RevenueChart'
import { 
  UserGroupIcon,
  BookOpenIcon,
  CurrencyDollarIcon,
  ChartBarIcon,
  ExclamationTriangleIcon,
  TrendingUpIcon,
  ClockIcon,
  BanknotesIcon
} from '@heroicons/react/24/outline'

export default async function AdminDashboard() {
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

  if (!profile || !canAccessDashboard(profile, 'admin')) {
    redirect('/auth/login')
  }

  // Get admin dashboard stats
  const [
    { data: users },
    { data: courses },
    { data: enrollments },
    { data: revenue },
    { data: affiliates },
    { data: pendingPayouts },
    { data: recentOrders }
  ] = await Promise.all([
    // Total users
    supabase
      .from('profiles')
      .select('id, created_at')
      .order('created_at', { ascending: false }),
    
    // Total courses
    supabase
      .from('courses')
      .select('id, status, created_at')
      .eq('status', 'published'),
    
    // Total enrollments
    supabase
      .from('enrollments')
      .select('id, created_at')
      .eq('status', 'active'),
    
    // Revenue data
    supabase
      .from('orders')
      .select('total, created_at')
      .eq('status', 'completed'),
    
    // Affiliate data
    supabase
      .from('affiliates')
      .select('id, application_status'),
    
    // Pending payouts
    supabase
      .from('affiliate_payouts')
      .select('amount')
      .eq('status', 'pending'),
    
    // Recent orders for activity
    supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(5)
  ])

  // Calculate stats
  const totalUsers = users?.length || 0
  const totalCourses = courses?.length || 0
  const totalEnrollments = enrollments?.length || 0
  const totalRevenue = revenue?.reduce((sum, order) => sum + order.total, 0) || 0
  const totalAffiliates = affiliates?.filter(a => a.application_status === 'approved').length || 0
  const pendingPayoutAmount = pendingPayouts?.reduce((sum, payout) => sum + payout.amount, 0) || 0

  // Calculate monthly growth
  const currentDate = new Date()
  const lastMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1)
  const thisMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1)

  const usersThisMonth = users?.filter(u => new Date(u.created_at) >= thisMonth).length || 0
  const usersLastMonth = users?.filter(u => {
    const date = new Date(u.created_at)
    return date >= lastMonth && date < thisMonth
  }).length || 0

  const revenueThisMonth = revenue?.filter(r => new Date(r.created_at) >= thisMonth)
    .reduce((sum, order) => sum + order.total, 0) || 0
  const revenueLastMonth = revenue?.filter(r => {
    const date = new Date(r.created_at)
    return date >= lastMonth && date < thisMonth
  }).reduce((sum, order) => sum + order.total, 0) || 0

  const userGrowth = usersLastMonth > 0 ? ((usersThisMonth - usersLastMonth) / usersLastMonth * 100) : 0
  const revenueGrowth = revenueLastMonth > 0 ? ((revenueThisMonth - revenueLastMonth) / revenueLastMonth * 100) : 0

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0
    }).format(amount)
  }

  const currentPath = '/admin/dashboard'

  return (
    <DashboardLayout user={profile} title="Admin Dashboard" currentPath={currentPath}>
      <div className="space-y-8">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">
                Admin Dashboard
              </h1>
              <p className="text-indigo-100 mt-2">
                Manage users, courses, and monitor platform performance
              </p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold">
                {totalUsers}
              </div>
              <p className="text-sm text-indigo-100">Total Users</p>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <StatsGrid columns={4}>
          <StatCard
            title="Total Users"
            value={totalUsers}
            icon={<UserGroupIcon className="h-6 w-6" />}
            color="blue"
            change={userGrowth !== 0 ? {
              value: Math.abs(userGrowth),
              type: userGrowth > 0 ? 'increase' : 'decrease',
              period: 'vs last month'
            } : undefined}
            subtitle={`${usersThisMonth} new this month`}
          />
          <StatCard
            title="Published Courses"
            value={totalCourses}
            icon={<BookOpenIcon className="h-6 w-6" />}
            color="green"
            subtitle={`${totalEnrollments} enrollments`}
          />
          <StatCard
            title="Total Revenue"
            value={formatCurrency(totalRevenue)}
            icon={<CurrencyDollarIcon className="h-6 w-6" />}
            color="purple"
            change={revenueGrowth !== 0 ? {
              value: Math.abs(revenueGrowth),
              type: revenueGrowth > 0 ? 'increase' : 'decrease',
              period: 'vs last month'
            } : undefined}
            subtitle={formatCurrency(revenueThisMonth) + ' this month'}
          />
          <StatCard
            title="Active Affiliates"
            value={totalAffiliates}
            icon={<TrendingUpIcon className="h-6 w-6" />}
            color="yellow"
            subtitle={pendingPayoutAmount > 0 ? `${formatCurrency(pendingPayoutAmount)} pending` : 'No pending payouts'}
          />
        </StatsGrid>

        {/* Alerts Section */}
        {(affiliates?.filter(a => a.application_status === 'pending').length || 0) > 0 && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex">
              <ExclamationTriangleIcon className="h-5 w-5 text-yellow-400" />
              <div className="ml-3">
                <h3 className="text-sm font-medium text-yellow-800">
                  Pending Affiliate Applications
                </h3>
                <p className="text-sm text-yellow-700 mt-1">
                  You have {affiliates?.filter(a => a.application_status === 'pending').length} affiliate applications waiting for review.
                </p>
                <div className="mt-2">
                  <a
                    href="/admin/affiliates"
                    className="text-sm font-medium text-yellow-800 underline hover:text-yellow-600"
                  >
                    Review applications →
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Revenue Chart - Takes 2 columns */}
          <div className="lg:col-span-2">
            <RevenueChart />
          </div>

          {/* Recent Activity - Takes 1 column */}
          <div>
            <ActivityFeed 
              limit={10}
              showUserInfo={true}
              activityTypes={[
                'user_registered',
                'course_enrollment', 
                'affiliate_sale',
                'course_created'
              ]}
            />
          </div>
        </div>

        {/* Management Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* User Management */}
          <div>
            <UserManagement />
          </div>

          {/* Course Management */}
          <div>
            <CourseManagement />
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <a
              href="/admin/users"
              className="flex items-center p-4 border border-gray-300 rounded-lg hover:border-blue-500 hover:shadow-md transition-all duration-200"
            >
              <UserGroupIcon className="h-8 w-8 text-blue-600 mr-3" />
              <div>
                <h4 className="font-medium text-gray-900">Manage Users</h4>
                <p className="text-sm text-gray-500">View and manage all users</p>
              </div>
            </a>

            <a
              href="/admin/courses"
              className="flex items-center p-4 border border-gray-300 rounded-lg hover:border-green-500 hover:shadow-md transition-all duration-200"
            >
              <BookOpenIcon className="h-8 w-8 text-green-600 mr-3" />
              <div>
                <h4 className="font-medium text-gray-900">Manage Courses</h4>
                <p className="text-sm text-gray-500">Create and edit courses</p>
              </div>
            </a>

            <a
              href="/admin/affiliates"
              className="flex items-center p-4 border border-gray-300 rounded-lg hover:border-purple-500 hover:shadow-md transition-all duration-200"
            >
              <BanknotesIcon className="h-8 w-8 text-purple-600 mr-3" />
              <div>
                <h4 className="font-medium text-gray-900">Manage Affiliates</h4>
                <p className="text-sm text-gray-500">Review and manage affiliates</p>
              </div>
            </a>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}