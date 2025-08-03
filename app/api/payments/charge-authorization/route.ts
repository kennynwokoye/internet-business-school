import { NextRequest, NextResponse } from 'next/server';
import { paystack, paystackUtils } from '@/lib/paystack';
import { createAdminSupabase } from '@/lib/supabase';
import crypto from 'crypto';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const {
      authorization_code,
      email,
      amount,
      reference,
      metadata = {}
    } = body;

    // Validate required fields
    if (!authorization_code || !email || !amount) {
      return NextResponse.json(
        { error: 'Missing required fields: authorization_code, email, and amount are required' },
        { status: 400 }
      );
    }

    // SECURITY FIX: Comprehensive authorization validation
    const supabase = createAdminSupabase();
    const isAuthorizedCharge = await validateAuthorizationOwnership(authorization_code, email, supabase);
    
    if (!isAuthorizedCharge.valid) {
      console.error('Unauthorized charge attempt:', {
        authorization_code: authorization_code.substring(0, 10) + '...',
        email,
        reason: isAuthorizedCharge.reason,
        timestamp: new Date().toISOString()
      });
      
      // Log security incident
      await supabase
        .from('security_audit_log')
        .insert({
          event_type: 'unauthorized_charge_attempt',
          user_ip: request.headers.get('x-forwarded-for')?.split(',')[0] || 'unknown',
          user_agent: request.headers.get('user-agent') || '',
          details: { 
            email, 
            authorization_code: authorization_code.substring(0, 10) + '...',
            reason: isAuthorizedCharge.reason 
          },
          timestamp: new Date().toISOString()
        });
      
      return NextResponse.json(
        { 
          error: 'Unauthorized to charge this payment method',
          reason: isAuthorizedCharge.reason
        },
        { status: 403 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Invalid email format' },
        { status: 400 }
      );
    }

    // Validate amount
    if (!paystackUtils.validateAmount(amount)) {
      return NextResponse.json(
        { error: 'Invalid payment amount' },
        { status: 400 }
      );
    }

    // Generate reference if not provided
    const paymentReference = reference || paystack.generateReference('upsell');

    // Prepare charge data
    const chargeData = {
      authorization_code,
      email,
      amount,
      reference: paymentReference,
      metadata: {
        ...metadata,
        charged_at: new Date().toISOString(),
        source: 'upsell_charge',
      }
    };

    console.log('Attempting to charge authorization:', {
      email,
      amount: paystackUtils.fromKobo(amount),
      reference: paymentReference,
      type: metadata.type || 'charge',
    });

    // Charge the authorization
    const chargeResponse = await paystack.chargeAuthorization(chargeData);

    if (!chargeResponse.status) {
      console.error('Authorization charge failed:', chargeResponse.message);
      return NextResponse.json(
        { 
          error: chargeResponse.message || 'Failed to charge authorization',
          success: false 
        },
        { status: 400 }
      );
    }

    const chargeResult = chargeResponse.data;

    // Check charge status
    if (chargeResult.status !== 'success') {
      console.error('Charge not successful:', chargeResult.status, chargeResult.gateway_response);
      return NextResponse.json(
        { 
          error: `Charge ${chargeResult.status}: ${chargeResult.gateway_response}`,
          success: false,
          data: chargeResult
        },
        { status: 400 }
      );
    }

    // Log successful charge
    console.log('Authorization charged successfully:', {
      reference: chargeResult.reference,
      amount: chargeResult.amount / 100,
      email: chargeResult.customer.email,
      type: metadata.type || 'charge',
      timestamp: new Date().toISOString(),
    });

    // Process the successful charge
    try {
      // Handle different types of charges
      const chargeType = metadata.type;
      
      if (chargeType === 'upsell') {
        // Process upsell purchase
        const upsellOfferId = metadata.upsellOfferId;
        const mainPurchaseReference = metadata.mainPurchaseReference;
        
        console.log('Processing upsell charge:', {
          upsellOfferId,
          mainPurchaseReference,
          amount: chargeResult.amount / 100,
        });

        // Grant access to upsell content
        // await grantUpsellAccess({
        //   userId: chargeResult.customer.email,
        //   upsellId: upsellOfferId,
        //   mainPurchaseReference,
        //   chargeReference: chargeResult.reference,
        //   accessGrantedAt: new Date().toISOString(),
        // });

        // Send upsell confirmation email
        // await sendUpsellConfirmationEmail({
        //   email: chargeResult.customer.email,
        //   name: chargeResult.customer.first_name,
        //   upsellName: metadata.upsellName || 'Additional Course',
        //   amount: chargeResult.amount / 100,
        // });

        // Update customer's order history
        // await updateOrderHistory({
        //   customerEmail: chargeResult.customer.email,
        //   orderType: 'upsell',
        //   productId: upsellOfferId,
        //   amount: chargeResult.amount / 100,
        //   reference: chargeResult.reference,
        // });
      }

      // Store charge record
      // await storeChargeRecord({
      //   reference: chargeResult.reference,
      //   authorizationCode: authorization_code,
      //   email: chargeResult.customer.email,
      //   amount: chargeResult.amount,
      //   status: 'success',
      //   chargeType: chargeType || 'general',
      //   metadata,
      //   chargedAt: chargeResult.transaction_date,
      // });

    } catch (processingError) {
      console.error('Post-charge processing error:', processingError);
      // Don't fail the charge response, just log the error
    }

    return NextResponse.json({
      success: true,
      data: {
        id: chargeResult.id,
        reference: chargeResult.reference,
        amount: chargeResult.amount,
        currency: chargeResult.currency,
        status: chargeResult.status,
        transaction_date: chargeResult.transaction_date,
        customer: {
          id: chargeResult.customer.id,
          first_name: chargeResult.customer.first_name,
          last_name: chargeResult.customer.last_name,
          email: chargeResult.customer.email,
          phone: chargeResult.customer.phone,
        },
        authorization: {
          authorization_code: chargeResult.authorization.authorization_code,
          bin: chargeResult.authorization.bin,
          last4: chargeResult.authorization.last4,
          exp_month: chargeResult.authorization.exp_month,
          exp_year: chargeResult.authorization.exp_year,
          channel: chargeResult.authorization.channel,
          card_type: chargeResult.authorization.card_type,
          bank: chargeResult.authorization.bank,
        },
        metadata: chargeResult.metadata,
        gateway_response: chargeResult.gateway_response,
        fees: chargeResult.fees,
      },
      message: 'Authorization charged successfully',
    });

  } catch (error) {
    console.error('Authorization charge error:', error);
    
    return NextResponse.json(
      { 
        error: 'Failed to charge authorization',
        message: error instanceof Error ? error.message : 'Unknown error occurred',
        success: false
      },
      { status: 500 }
    );
  }
}

// Handle GET request to check if authorization can be charged
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const authorizationCode = searchParams.get('authorization_code');
    const email = searchParams.get('email');

    if (!authorizationCode || !email) {
      return NextResponse.json(
        { error: 'Authorization code and email are required' },
        { status: 400 }
      );
    }

    // SECURITY FIX: Comprehensive authorization validation
    try {
      const supabase = createAdminSupabase();
      const customer = await paystack.getCustomer(email);
      
      if (!customer.status) {
        return NextResponse.json(
          { 
            error: 'Customer not found',
            canCharge: false
          },
          { status: 404 }
        );
      }

      // Enhanced authorization validation
      const validation = await validateAuthorizationOwnership(authorizationCode, email, supabase);
      const canCharge = validation.valid && customer.data.email === email;

      return NextResponse.json({
        success: true,
        canCharge,
        customer: {
          email: customer.data.email,
          first_name: customer.data.first_name,
          last_name: customer.data.last_name,
          customer_code: customer.data.customer_code,
        },
        validation: {
          valid: validation.valid,
          reason: validation.reason
        },
        message: canCharge ? 'Authorization can be charged' : `Authorization invalid: ${validation.reason}`,
      });

    } catch (customerError) {
      console.error('Customer lookup error:', customerError);
      
      return NextResponse.json(
        { 
          error: 'Could not validate authorization',
          canCharge: false,
          message: 'Customer validation failed'
        },
        { status: 400 }
      );
    }

  } catch (error) {
    console.error('Authorization validation error:', error);
    
    return NextResponse.json(
      { 
        error: 'Failed to validate authorization',
        message: error instanceof Error ? error.message : 'Unknown error occurred',
        canCharge: false
      },
      { status: 500 }
    );
  }
}

/**
 * SECURITY FUNCTION: Validate authorization code ownership
 */
async function validateAuthorizationOwnership(
  authorizationCode: string, 
  email: string, 
  supabase: any
): Promise<{ valid: boolean; reason?: string }> {
  try {
    // Check if authorization exists in our records
    const { data: storedAuth } = await supabase
      .from('customer_authorizations')
      .select('*')
      .eq('authorization_code', authorizationCode)
      .eq('customer_email', email)
      .eq('status', 'active')
      .single();

    if (!storedAuth) {
      return { valid: false, reason: 'Authorization not found in our records' };
    }

    // Check if authorization is not expired (90 days max)
    const ninetyDaysAgo = new Date();
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
    
    if (new Date(storedAuth.created_at) < ninetyDaysAgo) {
      return { valid: false, reason: 'Authorization expired' };
    }

    // Verify with Paystack
    try {
      const customer = await paystack.getCustomer(email);
      if (!customer.status || customer.data.email !== email) {
        return { valid: false, reason: 'Customer verification failed' };
      }
    } catch (error) {
      console.error('Paystack customer verification error:', error);
      return { valid: false, reason: 'Unable to verify customer with payment provider' };
    }

    // Check for suspicious activity patterns
    const recentCharges = await supabase
      .from('charge_history')
      .select('amount, created_at')
      .eq('authorization_code', authorizationCode)
      .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()) // Last 24 hours
      .order('created_at', { ascending: false });

    if (recentCharges.data && recentCharges.data.length > 5) {
      return { valid: false, reason: 'Too many recent charges - potential fraud' };
    }

    return { valid: true };
  } catch (error) {
    console.error('Authorization validation error:', error);
    return { valid: false, reason: 'Authorization validation failed' };
  }
}