import { NextRequest, NextResponse } from 'next/server'
import { createAuthenticatedSupabase, handleSupabaseError, auditLog } from '@/lib/supabase'
import { InputValidator, addSecurityHeaders, sanitizeRequest } from '@/middleware/input-validation'

export async function POST(request: NextRequest) {
  try {
    const { affiliateId, amount } = await request.json()
    const { ip, userAgent } = sanitizeRequest(request)

    // Input validation
    const validator = new InputValidator()
    validator
      .validateUUID(affiliateId, 'affiliateId')
      .validateAmount(amount, 'amount')

    if (validator.hasErrors()) {
      return addSecurityHeaders(NextResponse.json(
        { error: 'Invalid input', details: validator.getErrors() },
        { status: 400 }
      ))
    }

    const MINIMUM_PAYOUT = 5000

    if (amount < MINIMUM_PAYOUT) {
      return NextResponse.json(
        { error: `Minimum payout amount is ₦${MINIMUM_PAYOUT.toLocaleString()}` },
        { status: 400 }
      )
    }

    // Verify user authentication
    const supabase = createAuthenticatedSupabase()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return addSecurityHeaders(NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      ))
    }

    // Verify the affiliate belongs to the authenticated user (using RLS)
    const { data: affiliate, error: affiliateError } = await supabase
      .from('affiliates')
      .select('id, user_id, pending_payouts, bank_name, account_number, account_name, application_status')
      .eq('id', affiliateId)
      .eq('user_id', user.id)
      .single()

    if (affiliateError || !affiliate) {
      await auditLog.logFinancialOperation('PAYOUT_REQUEST_DENIED', affiliateId, null, {
        reason: 'Affiliate not found or access denied',
        user_id: user.id,
        ip,
        userAgent
      })
      return addSecurityHeaders(NextResponse.json(
        { error: 'Affiliate not found or access denied' },
        { status: 404 }
      ))
    }

    if (affiliate.application_status !== 'approved') {
      return NextResponse.json(
        { error: 'Affiliate application not approved' },
        { status: 400 }
      )
    }

    if (!affiliate.bank_name || !affiliate.account_number || !affiliate.account_name) {
      return NextResponse.json(
        { error: 'Bank details are required for payout' },
        { status: 400 }
      )
    }

    if (affiliate.pending_payouts < amount) {
      return NextResponse.json(
        { error: 'Insufficient pending payout amount' },
        { status: 400 }
      )
    }

    // Check if there's already a pending payout request (using RLS)
    const { data: existingPayout } = await supabase
      .from('affiliate_payouts')
      .select('id')
      .eq('affiliate_id', affiliateId)
      .in('status', ['pending', 'processing'])
      .limit(1)

    if (existingPayout && existingPayout.length > 0) {
      return NextResponse.json(
        { error: 'You already have a pending payout request' },
        { status: 400 }
      )
    }

    // Create payout request (using RLS)
    const { data: payout, error: payoutError } = await supabase
      .from('affiliate_payouts')
      .insert({
        affiliate_id: affiliateId,
        amount: amount,
        status: 'pending',
        bank_name: affiliate.bank_name,
        account_number: affiliate.account_number,
        account_name: affiliate.account_name
      })
      .select()
      .single()

    if (payoutError) {
      console.error('Error creating payout request:', payoutError)
      await auditLog.logFinancialOperation('PAYOUT_REQUEST_FAILED', affiliateId, null, {
        error: payoutError.message,
        user_id: user.id,
        ip,
        userAgent
      })
      return addSecurityHeaders(NextResponse.json(
        { error: handleSupabaseError(payoutError) },
        { status: 500 }
      ))
    }

    // Update affiliate pending_payouts (subtract the requested amount) - using RLS
    const { error: updateError } = await supabase
      .from('affiliates')
      .update({
        pending_payouts: affiliate.pending_payouts - amount
      })
      .eq('id', affiliateId)
      .eq('user_id', user.id) // Extra security check

    if (updateError) {
      console.error('Error updating affiliate pending payouts:', updateError)
      // Rollback the payout request
      await supabase
        .from('affiliate_payouts')
        .delete()
        .eq('id', payout.id)

      await auditLog.logFinancialOperation('PAYOUT_UPDATE_FAILED', affiliateId, affiliate, {
        error: updateError.message,
        user_id: user.id,
        ip,
        userAgent
      })

      return addSecurityHeaders(NextResponse.json(
        { error: handleSupabaseError(updateError) },
        { status: 500 }
      ))
    }

    // Log successful payout request
    await auditLog.logFinancialOperation('PAYOUT_REQUEST_CREATED', payout.id, null, {
      affiliate_id: affiliateId,
      amount,
      user_id: user.id,
      ip,
      userAgent
    })

    // TODO: Integrate with Paystack transfer API
    // For now, we'll leave it as pending for manual processing

    return addSecurityHeaders(NextResponse.json({
      success: true,
      message: 'Payout request created successfully',
      payoutId: payout.id
    }))
  } catch (error) {
    console.error('Error in payout request API:', error)
    return addSecurityHeaders(NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    ))
  }
}