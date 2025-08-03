import { redirect } from 'next/navigation'
import { createServerSupabase } from '@/lib/supabase'
import { canAccessDashboard } from '@/lib/auth/permissions'
import DashboardLayout from '@/components/dashboard/DashboardLayout'
import { StatsGrid, StatCard } from '@/components/dashboard/DashboardStats'
import ActivityFeed from '@/components/dashboard/ActivityFeed'
import CourseProgress from '@/components/member/CourseProgress'
import RecommendedCourses from '@/components/member/RecommendedCourses'
import { 
  BookOpenIcon,
  AcademicCapIcon,
  ClockIcon,
  TrophyIcon,
  FireIcon,
  CalendarIcon
} from '@heroicons/react/24/outline'

export default async function MemberDashboard() {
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

  if (!profile || !canAccessDashboard(profile, 'member')) {
    redirect('/auth/login')
  }

  // Get member stats
  const [
    { data: enrollments },
    { data: completions },
    { data: certificates },
    { data: progress }
  ] = await Promise.all([
    // Total enrollments
    supabase
      .from('enrollments')
      .select('id')
      .eq('user_id', user.id)
      .eq('status', 'active'),
    
    // Completed courses
    supabase
      .from('enrollments')
      .select('id')
      .eq('user_id', user.id)
      .eq('status', 'completed'),
    
    // Certificates earned
    supabase
      .from('certificates')
      .select('id')
      .eq('user_id', user.id),
    
    // Total progress time
    supabase
      .from('lesson_progress')
      .select('watch_time')
      .eq('user_id', user.id)
  ])

  // Calculate stats
  const totalHours = progress?.reduce((sum, p) => sum + (p.watch_time || 0), 0) || 0
  const hoursWatched = Math.round(totalHours / 3600) // Convert seconds to hours

  // Get current streak
  const { data: streakData } = await supabase
    .from('user_streaks')
    .select('current_streak, longest_streak, last_activity')
    .eq('user_id', user.id)
    .single()

  const currentStreak = streakData?.current_streak || 0

  // Get recent activity for this user
  const currentPath = '/member/dashboard'

  return (
    <DashboardLayout user={profile} title="Member Dashboard" currentPath={currentPath}>
      <div className="space-y-8">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">
                Welcome back, {profile.name || profile.email}!
              </h1>
              <p className="text-blue-100 mt-2">
                Continue your learning journey and unlock new skills
              </p>
            </div>
            <div className="text-right">
              <div className="flex items-center space-x-2">
                <FireIcon className="h-6 w-6" />
                <span className="text-xl font-bold">{currentStreak}</span>
              </div>
              <p className="text-sm text-blue-100">Day streak</p>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <StatsGrid columns={4}>
          <StatCard
            title="Enrolled Courses"
            value={enrollments?.length || 0}
            icon={<BookOpenIcon className="h-6 w-6" />}
            color="blue"
            subtitle={`${completions?.length || 0} completed`}
          />
          <StatCard
            title="Certificates"
            value={certificates?.length || 0}
            icon={<AcademicCapIcon className="h-6 w-6" />}
            color="purple"
            subtitle="Earned certificates"
          />
          <StatCard
            title="Learning Hours"
            value={hoursWatched}
            icon={<ClockIcon className="h-6 w-6" />}
            color="green"
            subtitle="Total watch time"
          />
          <StatCard
            title="Current Streak"
            value={currentStreak}
            icon={<TrophyIcon className="h-6 w-6" />}
            color="yellow"
            subtitle={`Best: ${streakData?.longest_streak || 0} days`}
          />
        </StatsGrid>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Course Progress - Takes 2 columns */}
          <div className="lg:col-span-2">
            <CourseProgress userId={user.id} />
          </div>

          {/* Activity Feed - Takes 1 column */}
          <div>
            <ActivityFeed 
              userId={user.id} 
              limit={8}
              activityTypes={[
                'course_enrollment',
                'lesson_completion', 
                'certificate_earned'
              ]}
            />
          </div>
        </div>

        {/* Bottom Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recommended Courses */}
          <div>
            <RecommendedCourses userId={user.id} />
          </div>

          {/* Learning Calendar or Goals */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center mb-4">
              <CalendarIcon className="h-6 w-6 text-blue-600 mr-2" />
              <h3 className="text-lg font-medium text-gray-900">This Week's Goal</h3>
            </div>
            
            <div className="space-y-4">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-gray-700">Watch 5 hours</span>
                  <span className="text-sm text-gray-500">{Math.min(hoursWatched % 7, 5)}/5 hours</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min((hoursWatched % 7) / 5 * 100, 100)}%` }}
                  ></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-gray-700">Complete 3 lessons</span>
                  <span className="text-sm text-gray-500">0/3 lessons</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-green-500 h-2 rounded-full w-0 transition-all duration-300"></div>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-200">
                <p className="text-xs text-gray-500">
                  Complete your weekly goals to maintain your learning streak!
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}