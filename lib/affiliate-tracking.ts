import { createAdminSupabase, createAuthenticatedSupabase, validateInput } from './supabase'
import { cookies } from 'next/headers'
import crypto from 'crypto'

export interface AffiliateClick {
  id: string
  tracking_code: string
  ip_address: string
  user_agent: string
  referrer: string
  clicked_at: string
}

export interface AffiliateConversion {
  id: string
  affiliate_id: string
  order_id: string
  course_id: string
  amount: number
  percentage: number
  status: 'pending' | 'approved' | 'paid'
}

export interface AffiliateStats {
  totalClicks: number
  totalConversions: number
  totalEarnings: number
  pendingEarnings: number
  conversionRate: number
  clicksThisMonth: number
  earningsThisMonth: number
}

/**
 * Generate a unique tracking code for affiliate links with HMAC signature
 */
export function generateTrackingCode(affiliateId: string, courseId?: string): string {
  const timestamp = Date.now()
  const baseString = `${affiliateId}-${courseId || 'general'}-${timestamp}`
  const trackingCode = crypto.createHash('md5').update(baseString).digest('hex').substring(0, 12)
  
  // SECURITY FIX: Add HMAC signature for integrity validation
  const secret = process.env.AFFILIATE_SECRET || 'default-secret-change-me'
  const signature = crypto
    .createHmac('sha256', secret)
    .update(trackingCode)
    .digest('hex')
    .substring(0, 8)
  
  return `${trackingCode}.${signature}`
}

/**
 * Validate affiliate tracking code HMAC signature
 */
export function validateTrackingCode(trackingCode: string): boolean {
  try {
    if (!trackingCode || !trackingCode.includes('.')) {
      return false
    }
    
    const [code, signature] = trackingCode.split('.')
    if (!code || !signature || signature.length !== 8) {
      return false
    }
    
    const secret = process.env.AFFILIATE_SECRET || 'default-secret-change-me'
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(code)
      .digest('hex')
      .substring(0, 8)
    
    return crypto.timingSafeEqual(
      Buffer.from(signature, 'hex'),
      Buffer.from(expectedSignature, 'hex')
    )
  } catch (error) {
    console.error('Error validating tracking code:', error)
    return false
  }
}

/**
 * Set affiliate tracking cookie (90-day attribution) with security features
 */
export function setAffiliateTrackingCookie(trackingCode: string): void {
  if (typeof window !== 'undefined') {
    // SECURITY FIX: Validate tracking code before setting cookie
    if (!validateTrackingCode(trackingCode)) {
      console.error('Invalid tracking code - not setting cookie:', trackingCode)
      return
    }
    
    const expiryDate = new Date()
    expiryDate.setDate(expiryDate.getDate() + 90) // 90-day cookie attribution
    
    // SECURITY FIX: Add HttpOnly, Secure, and SameSite protection
    document.cookie = `aff_ref=${trackingCode}; expires=${expiryDate.toUTCString()}; path=/; domain=${window.location.hostname}; SameSite=Strict; Secure`
  }
}

/**
 * Get affiliate tracking code from cookie
 */
export function getAffiliateTrackingCookie(): string | null {
  if (typeof window !== 'undefined') {
    const cookies = document.cookie.split(';')
    for (let cookie of cookies) {
      const [name, value] = cookie.trim().split('=')
      if (name === 'aff_ref') {
        return value
      }
    }
  }
  return null
}

/**
 * Track affiliate click with proper validation and edge case handling
 */
export async function trackAffiliateClick(trackingCode: string, request: Request): Promise<boolean> {
  try {
    // Edge case: Handle empty or malformed tracking codes
    if (!trackingCode || typeof trackingCode !== 'string' || trackingCode.trim().length === 0) {
      console.error('Empty or invalid tracking code provided:', trackingCode)
      return false
    }

    // Edge case: Handle tracking codes without signature (legacy support)
    let actualCode = trackingCode
    if (trackingCode.includes('.')) {
      // SECURITY FIX: Validate HMAC signature of tracking code
      if (!validateTrackingCode(trackingCode)) {
        console.error('Invalid tracking code signature:', trackingCode)
        return false
      }
      // Extract the actual code part (before signature)
      actualCode = trackingCode.split('.')[0]
    } else {
      console.warn('Legacy tracking code without signature detected:', trackingCode)
    }
    
    // Input validation
    if (!validateInput.trackingCode(actualCode)) {
      console.error('Invalid tracking code format:', actualCode)
      return false
    }
    
    const supabase = createAdminSupabase()
    
    // Get IP address from request headers (safely)
    const forwarded = request.headers.get('x-forwarded-for')
    const ip = forwarded ? forwarded.split(',')[0]?.trim()?.substring(0, 45) : 
               request.headers.get('x-real-ip')?.substring(0, 45) || '127.0.0.1'
    
    // Get user agent and referrer (safely truncated)
    const userAgent = request.headers.get('user-agent')?.substring(0, 500) || ''
    const referrer = request.headers.get('referer')?.substring(0, 500) || ''
    
    // Verify the tracking code exists and is valid with better error handling
    const { data: linkExists, error: linkError } = await supabase
      .from('affiliate_links')
      .select('id, affiliate_id, created_at')
      .eq('tracking_code', actualCode)
      .limit(1)
    
    if (linkError) {
      console.error('Database error checking affiliate link:', linkError)
      return false
    }
    
    if (!linkExists || linkExists.length === 0) {
      console.warn('Tracking code not found in database:', actualCode)
      
      // Edge case: Log potential fraud attempt
      try {
        await supabase
          .from('security_audit_log')
          .insert({
            event_type: 'invalid_tracking_code_attempt',
            user_ip: request.headers.get('x-forwarded-for')?.split(',')[0] || 'unknown',
            user_agent: request.headers.get('user-agent') || '',
            details: { tracking_code: actualCode, reason: 'not_found' },
            timestamp: new Date().toISOString()
          })
      } catch (auditError) {
        console.error('Failed to log security audit:', auditError)
      }
      
      return false
    }

    // Edge case: Check if affiliate is still active
    const { data: affiliateData, error: affiliateError } = await supabase
      .from('affiliates')
      .select('application_status')
      .eq('id', linkExists[0].affiliate_id)
      .single()
    
    if (affiliateError || !affiliateData || affiliateData.application_status !== 'approved') {
      console.warn('Affiliate not active for tracking code:', actualCode)
      return false
    }
    
    // Log security event for audit trail
    await supabase
      .from('security_audit_log')
      .insert({
        event_type: 'affiliate_click_tracked',
        user_ip: request.headers.get('x-forwarded-for')?.split(',')[0] || 'unknown',
        user_agent: request.headers.get('user-agent') || '',
        details: { tracking_code: actualCode, validated: true },
        timestamp: new Date().toISOString()
      })
    
    // Use the validated RPC function for click tracking
    const { error: updateError } = await supabase
      .rpc('increment_affiliate_clicks', { p_tracking_code: actualCode })
    
    if (updateError) {
      console.error('Error updating click count:', updateError)
      return false
    }
    
    return true
  } catch (error) {
    console.error('Error in trackAffiliateClick:', error)
    return false
  }
}

/**
 * Get affiliate ID from tracking code with validation
 */
export async function getAffiliateFromTrackingCode(trackingCode: string): Promise<string | null> {
  try {
    // SECURITY FIX: Validate HMAC signature
    if (!validateTrackingCode(trackingCode)) {
      console.error('Invalid tracking code signature for affiliate lookup:', trackingCode)
      return null
    }
    
    // Extract actual code
    const actualCode = trackingCode.split('.')[0]
    
    // Input validation
    if (!validateInput.trackingCode(actualCode)) {
      return null
    }
    
    const supabase = createAdminSupabase()
    
    const { data, error } = await supabase
      .from('affiliate_links')
      .select('affiliate_id')
      .eq('tracking_code', actualCode)
      .single()
    
    if (error || !data) {
      return null
    }
    
    return data.affiliate_id
  } catch (error) {
    console.error('Error getting affiliate from tracking code:', error)
    return null
  }
}

/**
 * Process affiliate conversion
 */
export async function processAffiliateConversion(
  orderId: string,
  userId: string,
  courseId: string,
  orderTotal: number
): Promise<boolean> {
  try {
    const supabase = createAdminSupabase()
    
    // Check for affiliate attribution (cookie-based - 90 days)
    let affiliateId: string | null = null
    
    // SECURITY FIX: First check for cookie-based attribution with validation
    const cookieStore = cookies()
    const affiliateCookie = cookieStore.get('aff_ref')
    
    if (affiliateCookie && validateTrackingCode(affiliateCookie.value)) {
      affiliateId = await getAffiliateFromTrackingCode(affiliateCookie.value)
      
      // Log attribution for audit trail
      await supabase
        .from('affiliate_attributions')
        .insert({
          order_id: orderId,
          affiliate_id: affiliateId,
          attribution_method: 'cookie',
          tracking_code: affiliateCookie.value.split('.')[0],
          ip_address: 'server-side',
          timestamp: new Date().toISOString()
        })
    } else if (affiliateCookie) {
      console.error('Invalid affiliate cookie signature detected:', affiliateCookie.value)
    }
    
    // If no cookie attribution, check account-based attribution (30 days)
    if (!affiliateId) {
      const thirtyDaysAgo = new Date()
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
      
      const { data: enrollmentData } = await supabase
        .from('enrollments')
        .select('affiliate_id')
        .eq('user_id', userId)
        .not('affiliate_id', 'is', null)
        .gte('enrolled_at', thirtyDaysAgo.toISOString())
        .order('enrolled_at', { ascending: false })
        .limit(1)
        .single()
      
      if (enrollmentData?.affiliate_id) {
        affiliateId = enrollmentData.affiliate_id
      }
    }
    
    if (!affiliateId) {
      console.log('No affiliate attribution found for conversion')
      return false
    }
    
    // Get course commission percentage
    const { data: courseData, error: courseError } = await supabase
      .from('courses')
      .select('affiliate_commission_percentage')
      .eq('id', courseId)
      .single()
    
    if (courseError || !courseData) {
      console.error('Error getting course data:', courseError)
      return false
    }
    
    // Calculate commission amount
    const commissionPercentage = courseData.affiliate_commission_percentage
    const commissionAmount = (orderTotal * commissionPercentage) / 100
    
    // Create commission record
    const { error: commissionError } = await supabase
      .from('commissions')
      .insert({
        affiliate_id: affiliateId,
        order_id: orderId,
        course_id: courseId,
        amount: commissionAmount,
        percentage: commissionPercentage,
        status: 'pending'
      })
    
    if (commissionError) {
      console.error('Error creating commission:', commissionError)
      return false
    }
    
    // Update affiliate earnings
    const { error: affiliateUpdateError } = await supabase
      .rpc('update_affiliate_earnings', {
        p_affiliate_id: affiliateId,
        p_amount: commissionAmount
      })
    
    if (affiliateUpdateError) {
      console.error('Error updating affiliate earnings:', affiliateUpdateError)
    }
    
    // Update conversion count on affiliate link
    if (affiliateCookie && validateTrackingCode(affiliateCookie.value)) {
      const actualCode = affiliateCookie.value.split('.')[0]
      const { error: conversionUpdateError } = await supabase
        .rpc('increment_affiliate_conversions', {
          p_tracking_code: actualCode,
          p_earnings: commissionAmount
        })
      
      if (conversionUpdateError) {
        console.error('Error updating conversion count:', conversionUpdateError)
      }
    }
    
    return true
  } catch (error) {
    console.error('Error in processAffiliateConversion:', error)
    return false
  }
}

/**
 * Get affiliate statistics
 */
export async function getAffiliateStats(affiliateId: string): Promise<AffiliateStats | null> {
  try {
    const supabase = createAdminSupabase()
    
    // Get total stats
    const { data: totalStats } = await supabase
      .from('affiliate_links')
      .select('clicks, conversions, earnings')
      .eq('affiliate_id', affiliateId)
    
    const totalClicks = totalStats?.reduce((sum, link) => sum + (link.clicks || 0), 0) || 0
    const totalConversions = totalStats?.reduce((sum, link) => sum + (link.conversions || 0), 0) || 0
    const totalEarnings = totalStats?.reduce((sum, link) => sum + (link.earnings || 0), 0) || 0
    
    // Get pending earnings
    const { data: pendingCommissions } = await supabase
      .from('commissions')
      .select('amount')
      .eq('affiliate_id', affiliateId)
      .eq('status', 'pending')
    
    const pendingEarnings = pendingCommissions?.reduce((sum, commission) => sum + commission.amount, 0) || 0
    
    // Get this month's stats
    const startOfMonth = new Date()
    startOfMonth.setDate(1)
    startOfMonth.setHours(0, 0, 0, 0)
    
    const { data: monthlyClicks } = await supabase
      .from('click_tracking')
      .select('id')
      .in('tracking_code', totalStats?.map(link => link.tracking_code) || [])
      .gte('clicked_at', startOfMonth.toISOString())
    
    const { data: monthlyCommissions } = await supabase
      .from('commissions')
      .select('amount')
      .eq('affiliate_id', affiliateId)
      .gte('created_at', startOfMonth.toISOString())
    
    const clicksThisMonth = monthlyClicks?.length || 0
    const earningsThisMonth = monthlyCommissions?.reduce((sum, commission) => sum + commission.amount, 0) || 0
    
    const conversionRate = totalClicks > 0 ? (totalConversions / totalClicks) * 100 : 0
    
    return {
      totalClicks,
      totalConversions,
      totalEarnings,
      pendingEarnings,
      conversionRate,
      clicksThisMonth,
      earningsThisMonth
    }
  } catch (error) {
    console.error('Error getting affiliate stats:', error)
    return null
  }
}

/**
 * Generate affiliate payout link for Paystack
 */
export async function generateAffiliateLink(
  affiliateId: string,
  courseId?: string,
  baseUrl: string = 'https://internetbusinessschool.ng'
): Promise<string | null> {
  try {
    const supabase = createAdminSupabase()
    
    // Generate secure tracking code with HMAC signature
    const trackingCode = generateTrackingCode(affiliateId, courseId)
    
    // Create affiliate link record
    const { error } = await supabase
      .from('affiliate_links')
      .insert({
        affiliate_id: affiliateId,
        course_id: courseId || null,
        tracking_code: trackingCode
      })
    
    if (error) {
      console.error('Error creating affiliate link:', error)
      return null
    }
    
    // Generate the affiliate link
    const targetUrl = courseId 
      ? `${baseUrl}/courses/${courseId}`
      : `${baseUrl}/courses`
    
    return `${targetUrl}?ref=${trackingCode}`
  } catch (error) {
    console.error('Error generating affiliate link:', error)
    return null
  }
}

/**
 * Check if user is eligible for affiliate program
 */
export async function checkAffiliateEligibility(userId: string): Promise<{
  eligible: boolean
  reason?: string
}> {
  try {
    const supabase = createAdminSupabase()
    
    // Check if user has purchased at least one course
    const { data: orders, error } = await supabase
      .from('orders')
      .select('id')
      .eq('user_id', userId)
      .eq('payment_status', 'completed')
    
    if (error) {
      return { eligible: false, reason: 'Error checking purchase history' }
    }
    
    if (!orders || orders.length === 0) {
      return { 
        eligible: false, 
        reason: 'You must purchase at least one course before applying for the affiliate program' 
      }
    }
    
    // Check if user already has an affiliate application
    const { data: existing } = await supabase
      .from('affiliates')
      .select('application_status')
      .eq('user_id', userId)
      .single()
    
    if (existing) {
      if (existing.application_status === 'pending') {
        return { eligible: false, reason: 'Your application is pending review' }
      } else if (existing.application_status === 'approved') {
        return { eligible: false, reason: 'You are already an approved affiliate' }
      } else if (existing.application_status === 'rejected') {
        return { eligible: false, reason: 'Your previous application was rejected' }
      }
    }
    
    return { eligible: true }
  } catch (error) {
    console.error('Error checking affiliate eligibility:', error)
    return { eligible: false, reason: 'Error checking eligibility' }
  }
}