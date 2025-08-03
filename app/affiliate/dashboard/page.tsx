import { createServerSupabase } from '@/lib/supabase'
import { redirect } from 'next/navigation'
import AffiliateDashboard from '@/components/affiliate/AffiliateDashboard'

export default async function AffiliatesDashboardPage() {
  const supabase = createServerSupabase()

  // Get current user
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  if (authError || !user) {
    redirect('/auth/login?redirect=/affiliate/dashboard')
  }

  // Get user profile
  const { data: userProfile, error: profileError } = await supabase
    .from('users')
    .select('*')
    .eq('id', user.id)
    .single()

  if (profileError || !userProfile) {
    redirect('/auth/login?redirect=/affiliate/dashboard')
  }

  // Check if user has affiliate role or application
  if (userProfile.role !== 'affiliate' && userProfile.role !== 'admin' && userProfile.role !== 'superadmin') {
    redirect('/affiliate/apply')
  }

  // Get affiliate data
  const { data: affiliateData, error: affiliateError } = await supabase
    .from('affiliates')
    .select('*')
    .eq('user_id', user.id)
    .single()

  if (affiliateError || !affiliateData) {
    // If user has affiliate role but no affiliate record, redirect to apply
    redirect('/affiliate/apply')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <main>
        <AffiliateDashboard 
          userId={user.id}
          affiliateData={affiliateData}
        />
      </main>
    </div>
  )
}