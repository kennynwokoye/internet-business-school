import { NextRequest, NextResponse } from 'next/server'
import { trackAffiliateClick, setAffiliateTrackingCookie } from '@/lib/affiliate-tracking'

export async function POST(request: NextRequest) {
  try {
    const { trackingCode } = await request.json()

    if (!trackingCode) {
      return NextResponse.json(
        { error: 'Tracking code is required' },
        { status: 400 }
      )
    }

    // Track the click
    const success = await trackAffiliateClick(trackingCode, request)

    if (!success) {
      return NextResponse.json(
        { error: 'Failed to track click' },
        { status: 500 }
      )
    }

    // Create response to set cookie
    const response = NextResponse.json({ success: true })
    
    // Set affiliate tracking cookie (90 days)
    const expiryDate = new Date()
    expiryDate.setDate(expiryDate.getDate() + 90)
    
    response.cookies.set('aff_ref', trackingCode, {
      expires: expiryDate,
      path: '/',
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production'
    })

    return response
  } catch (error) {
    console.error('Error in track-click API:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const trackingCode = searchParams.get('ref')

    if (!trackingCode) {
      return NextResponse.json(
        { error: 'Tracking code is required' },
        { status: 400 }
      )
    }

    // Track the click
    const success = await trackAffiliateClick(trackingCode, request)

    if (!success) {
      console.warn('Failed to track click for tracking code:', trackingCode)
    }

    // Create response to set cookie
    const response = NextResponse.json({ success: true })
    
    // Set affiliate tracking cookie (90 days)
    const expiryDate = new Date()
    expiryDate.setDate(expiryDate.getDate() + 90)
    
    response.cookies.set('aff_ref', trackingCode, {
      expires: expiryDate,
      path: '/',
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production'
    })

    return response
  } catch (error) {
    console.error('Error in track-click GET API:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}