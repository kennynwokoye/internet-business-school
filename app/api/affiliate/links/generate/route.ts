import { NextRequest, NextResponse } from 'next/server'
import { generateAffiliateLink } from '@/lib/affiliate-tracking'
import { createServerSupabase, createAdminSupabase } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const { courseId } = await request.json()

    // Verify user authentication
    const supabase = createServerSupabase()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Get user's affiliate data
    const adminSupabase = createAdminSupabase()
    const { data: affiliate, error: affiliateError } = await adminSupabase
      .from('affiliates')
      .select('id, application_status')
      .eq('user_id', user.id)
      .single()

    if (affiliateError || !affiliate) {
      return NextResponse.json(
        { error: 'Affiliate not found' },
        { status: 404 }
      )
    }

    if (affiliate.application_status !== 'approved') {
      return NextResponse.json(
        { error: 'Affiliate application not approved' },
        { status: 400 }
      )
    }

    // If courseId is provided, verify the course exists
    if (courseId) {
      const { data: course, error: courseError } = await adminSupabase
        .from('courses')
        .select('id, status')
        .eq('id', courseId)
        .single()

      if (courseError || !course) {
        return NextResponse.json(
          { error: 'Course not found' },
          { status: 404 }
        )
      }

      if (course.status !== 'published') {
        return NextResponse.json(
          { error: 'Course is not published' },
          { status: 400 }
        )
      }
    }

    // Generate the affiliate link
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://internetbusinessschool.ng'
    const affiliateLink = await generateAffiliateLink(affiliate.id, courseId, baseUrl)

    if (!affiliateLink) {
      return NextResponse.json(
        { error: 'Failed to generate affiliate link' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      affiliateLink
    })
  } catch (error) {
    console.error('Error in generate affiliate link API:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}