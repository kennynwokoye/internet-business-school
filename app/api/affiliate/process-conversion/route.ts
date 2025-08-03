import { NextRequest, NextResponse } from 'next/server'
import { processAffiliateConversion } from '@/lib/affiliate-tracking'
import { createAdminSupabase } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const { orderId, userId, courseId, orderTotal } = await request.json()

    if (!orderId || !userId || !courseId || !orderTotal) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Verify the order exists and is completed
    const supabase = createAdminSupabase()
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select('id, payment_status, total')
      .eq('id', orderId)
      .eq('user_id', userId)
      .single()

    if (orderError || !order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      )
    }

    if (order.payment_status !== 'completed') {
      return NextResponse.json(
        { error: 'Order is not completed' },
        { status: 400 }
      )
    }

    // Process the affiliate conversion
    const success = await processAffiliateConversion(orderId, userId, courseId, orderTotal)

    if (success) {
      return NextResponse.json({ 
        success: true,
        message: 'Affiliate conversion processed successfully'
      })
    } else {
      return NextResponse.json({ 
        success: false,
        message: 'No affiliate attribution found or conversion already processed'
      })
    }
  } catch (error) {
    console.error('Error in process-conversion API:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}