import { NextRequest, NextResponse } from 'next/server';
import { paystack } from '@/lib/paystack';
import { createAdminSupabase } from '@/lib/supabase';
import { processAffiliateConversion, getAffiliateFromTrackingCode } from '@/lib/affiliate-tracking';
import { acquireDistributedLock, releaseDistributedLock, generateLockId } from '@/lib/distributed-locking';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { reference } = body;

    if (!reference) {
      return NextResponse.json(
        { error: 'Payment reference is required' },
        { status: 400 }
      );
    }

    // Verify payment with Paystack
    const verification = await paystack.verifyPayment(reference);

    if (!verification.status) {
      return NextResponse.json(
        { 
          error: verification.message || 'Payment verification failed',
          success: false 
        },
        { status: 400 }
      );
    }

    const paymentData = verification.data;

    // Check if payment was successful
    if (paymentData.status !== 'success') {
      return NextResponse.json(
        { 
          error: `Payment ${paymentData.status}`,
          success: false,
          data: paymentData
        },
        { status: 400 }
      );
    }

    // Extract course information from metadata
    const metadata = paymentData.metadata;
    const courseId = metadata?.courseId;
    const courseName = metadata?.courseName;

    if (!courseId) {
      console.error('Missing course ID in payment metadata:', metadata);
      return NextResponse.json(
        { 
          error: 'Invalid payment metadata',
          success: false 
        },
        { status: 400 }
      );
    }

    // Log successful payment
    console.log('Payment verified successfully:', {
      reference: paymentData.reference,
      amount: paymentData.amount / 100, // Convert from kobo
      email: paymentData.customer.email,
      courseId,
      courseName,
      timestamp: new Date().toISOString(),
    });

    try {
      const supabase = createAdminSupabase();
      const amountInNaira = paymentData.amount / 100; // Convert from kobo to naira
      
      // 1. Find or create user
      let userId: string | null = null;
      
      // Check if user exists
      const { data: existingUser } = await supabase
        .from('users')
        .select('id')
        .eq('email', paymentData.customer.email)
        .single();
      
      if (existingUser) {
        userId = existingUser.id;
      } else {
        // Create new user
        const { data: newUser, error: userError } = await supabase.auth.admin.createUser({
          email: paymentData.customer.email,
          email_confirm: true,
          user_metadata: {
            first_name: paymentData.customer.first_name || '',
            last_name: paymentData.customer.last_name || '',
            phone: paymentData.customer.phone || ''
          }
        });
        
        if (userError) {
          console.error('Error creating user:', userError);
          throw userError;
        }
        
        userId = newUser.user.id;
        
        // Create user profile
        await supabase
          .from('users')
          .insert({
            id: userId,
            email: paymentData.customer.email,
            first_name: paymentData.customer.first_name || '',
            last_name: paymentData.customer.last_name || '',
            role: 'member'
          });
      }

      // 2. Determine affiliate attribution
      let affiliateId: string | null = null;
      
      // Check for affiliate code in metadata
      if (metadata?.affiliateCode) {
        affiliateId = await getAffiliateFromTrackingCode(metadata.affiliateCode);
      }

      // 3. Create order
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: userId,
          subtotal: amountInNaira,
          total: amountInNaira,
          payment_status: 'completed',
          payment_reference: paymentData.reference,
          affiliate_id: affiliateId,
          completed_at: new Date().toISOString()
        })
        .select()
        .single();

      if (orderError) {
        console.error('Error creating order:', orderError);
        throw orderError;
      }

      // 4. Create order item
      await supabase
        .from('order_items')
        .insert({
          order_id: order.id,
          course_id: courseId,
          price: amountInNaira,
          item_type: 'main'
        });

      // 5. Create enrollment with race condition protection
      const lockKey = `enrollment-${userId}-${courseId}`
      const lockId = generateLockId()
      let lockAcquired = false
      
      try {
        // Acquire distributed lock to prevent race conditions
        lockAcquired = await acquireDistributedLock(lockKey, lockId, supabase)
        
        if (!lockAcquired) {
          console.warn('Could not acquire enrollment lock, proceeding with caution')
        }
        
        const { error: enrollmentError } = await supabase
          .from('enrollments')
          .insert({
            user_id: userId,
            course_id: courseId,
            status: 'active',
            affiliate_id: affiliateId
          });

        if (enrollmentError && enrollmentError.code !== '23505') { // Ignore duplicate enrollment
          console.error('Error creating enrollment:', enrollmentError);
        }

        // 6. Process affiliate conversion if applicable
        if (affiliateId) {
          try {
            await processAffiliateConversion(order.id, userId, courseId, amountInNaira);
            console.log('Affiliate conversion processed successfully for order:', order.id);
          } catch (affiliateError) {
            console.error('Error processing affiliate conversion:', affiliateError);
            // Don't fail the payment for affiliate processing errors
          }
        }

        console.log('Order processing completed successfully:', {
          orderId: order.id,
          userId,
          courseId,
          amount: amountInNaira,
          affiliateId
        });
      } finally {
        // SECURITY FIX: Always release the distributed lock
        if (lockAcquired && lockKey && lockId) {
          await releaseDistributedLock(lockKey, lockId, supabase)
        }
      }

    } catch (processingError) {
      console.error('Post-payment processing error:', processingError);
      // Don't fail the verification, just log the error
      // The payment is still valid even if some post-processing fails
    }

    return NextResponse.json({
      success: true,
      data: {
        id: paymentData.id,
        reference: paymentData.reference,
        amount: paymentData.amount,
        currency: paymentData.currency,
        status: paymentData.status,
        paid_at: paymentData.paid_at,
        customer: {
          id: paymentData.customer.id,
          first_name: paymentData.customer.first_name,
          last_name: paymentData.customer.last_name,
          email: paymentData.customer.email,
          phone: paymentData.customer.phone,
        },
        authorization: paymentData.authorization ? {
          authorization_code: paymentData.authorization.authorization_code,
          bin: paymentData.authorization.bin,
          last4: paymentData.authorization.last4,
          exp_month: paymentData.authorization.exp_month,
          exp_year: paymentData.authorization.exp_year,
          channel: paymentData.authorization.channel,
          card_type: paymentData.authorization.card_type,
          bank: paymentData.authorization.bank,
          reusable: paymentData.authorization.reusable,
        } : null,
        metadata: paymentData.metadata,
        gateway_response: paymentData.gateway_response,
        channel: paymentData.channel,
        fees: paymentData.fees,
      },
      message: 'Payment verified successfully',
    });

  } catch (error) {
    console.error('Payment verification error:', error);
    
    return NextResponse.json(
      { 
        error: 'Payment verification failed',
        message: error instanceof Error ? error.message : 'Unknown error occurred',
        success: false
      },
      { status: 500 }
    );
  }
}

// Handle GET request for payment verification by reference
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const reference = searchParams.get('reference');

    if (!reference) {
      return NextResponse.json(
        { error: 'Payment reference is required' },
        { status: 400 }
      );
    }

    // Get payment details from Paystack
    const verification = await paystack.verifyPayment(reference);

    return NextResponse.json({
      success: verification.status,
      data: verification.data,
      message: verification.message,
    });

  } catch (error) {
    console.error('Payment verification error:', error);
    
    return NextResponse.json(
      { 
        error: 'Payment verification failed',
        message: error instanceof Error ? error.message : 'Unknown error occurred',
        success: false
      },
      { status: 500 }
    );
  }
}