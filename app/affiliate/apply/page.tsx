import { createServerSupabase } from '@/lib/supabase'
import { redirect } from 'next/navigation'
import AffiliateApplication from '@/components/affiliate/AffiliateApplication'

export default async function AffiliateApplicationPage() {
  const supabase = createServerSupabase()

  // Get current user
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  if (authError || !user) {
    redirect('/auth/login?redirect=/affiliate/apply')
  }

  // Get user profile
  const { data: userProfile, error: profileError } = await supabase
    .from('users')
    .select('*')
    .eq('id', user.id)
    .single()

  if (profileError || !userProfile) {
    redirect('/auth/login?redirect=/affiliate/apply')
  }

  // Check if user already has an affiliate application or is approved
  const { data: existingAffiliate } = await supabase
    .from('affiliates')
    .select('application_status')
    .eq('user_id', user.id)
    .single()

  // If user is already approved, redirect to dashboard
  if (existingAffiliate && existingAffiliate.application_status === 'approved') {
    redirect('/affiliate/dashboard')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <main>
        <AffiliateApplication 
          userId={user.id}
          userEmail={userProfile.email}
          userName={`${userProfile.first_name} ${userProfile.last_name}`}
        />
      </main>
    </div>
  )
}