import { NextRequest, NextResponse } from 'next/server';
import { paystack } from '@/lib/paystack';
import { createAdminSupabase } from '@/lib/supabase';
import crypto from 'crypto';

export async function POST(request: NextRequest) {
  try {
    // Get the raw body for signature verification
    const body = await request.text();
    const signature = request.headers.get('x-paystack-signature');
    const timestamp = request.headers.get('x-paystack-timestamp');

    if (!signature) {
      console.error('Missing Paystack signature');
      return NextResponse.json(
        { error: 'Missing signature' },
        { status: 400 }
      );
    }

    // SECURITY FIX: Implement timestamp validation to prevent replay attacks
    if (!timestamp) {
      console.error('Missing Paystack timestamp');
      return NextResponse.json(
        { error: 'Missing timestamp' },
        { status: 400 }
      );
    }

    // Check if request is within tolerance window (5 minutes)
    const tolerance = 300; // 5 minutes in seconds
    const currentTime = Math.floor(Date.now() / 1000);
    const requestTime = parseInt(timestamp);
    
    if (Math.abs(currentTime - requestTime) > tolerance) {
      console.error('Webhook request too old or from future:', {
        currentTime,
        requestTime,
        difference: Math.abs(currentTime - requestTime)
      });
      return NextResponse.json(
        { error: 'Request timestamp outside tolerance window' },
        { status: 400 }
      );
    }

    // Verify webhook signature
    const isValidSignature = paystack.validateWebhookSignature(body, signature);

    if (!isValidSignature) {
      console.error('Invalid Paystack webhook signature');
      return NextResponse.json(
        { error: 'Invalid signature' },
        { status: 400 }
      );
    }

    // Parse the event data
    const event = JSON.parse(body);
    const eventType = event.event;
    const eventData = event.data;
    const eventId = event.id || `${eventType}_${eventData.reference}_${timestamp}`;

    // SECURITY FIX: Check for duplicate event processing (idempotency)
    const supabase = createAdminSupabase();
    const { data: existingEvent } = await supabase
      .from('webhook_events')
      .select('id')
      .eq('event_id', eventId)
      .eq('event_type', eventType)
      .single();

    if (existingEvent) {
      console.log('Duplicate webhook event detected - already processed:', eventId);
      return NextResponse.json({ received: true, message: 'Event already processed' });
    }

    // Store webhook event for idempotency tracking
    await supabase
      .from('webhook_events')
      .insert({
        event_id: eventId,
        event_type: eventType,
        reference: eventData.reference,
        processed_at: new Date().toISOString(),
        raw_payload: JSON.stringify(event)
      });

    console.log('Paystack webhook received:', {
      event: eventType,
      reference: eventData.reference,
      eventId,
      timestamp: new Date().toISOString(),
    });

    // Handle different webhook events
    switch (eventType) {
      case 'charge.success':
        await handleChargeSuccess(eventData);
        break;

      case 'charge.failed':
        await handleChargeFailed(eventData);
        break;

      case 'charge.dispute.create':
        await handleChargeDispute(eventData);
        break;

      case 'transfer.success':
        await handleTransferSuccess(eventData);
        break;

      case 'transfer.failed':
        await handleTransferFailed(eventData);
        break;

      case 'subscription.create':
        await handleSubscriptionCreate(eventData);
        break;

      case 'subscription.disable':
        await handleSubscriptionDisable(eventData);
        break;

      case 'invoice.create':
        await handleInvoiceCreate(eventData);
        break;

      case 'invoice.payment_failed':
        await handleInvoicePaymentFailed(eventData);
        break;

      default:
        console.log('Unhandled webhook event:', eventType);
        break;
    }

    return NextResponse.json({ received: true });

  } catch (error) {
    console.error('Webhook processing error:', error);
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    );
  }
}

// Handle successful charge
async function handleChargeSuccess(data: any) {
  try {
    console.log('Processing successful charge:', {
      reference: data.reference,
      amount: data.amount / 100,
      email: data.customer.email,
    });

    const metadata = data.metadata || {};
    const courseId = metadata.courseId;
    const customerEmail = data.customer.email;

    // Verify this is a legitimate payment
    const verification = await paystack.verifyPayment(data.reference);
    
    if (!verification.status || verification.data.status !== 'success') {
      console.error('Payment verification failed for webhook event:', data.reference);
      return;
    }

    // Process the successful payment
    await processSuccessfulPayment({
      reference: data.reference,
      amount: data.amount,
      customerEmail,
      customerData: data.customer,
      courseId,
      metadata,
      authorizationCode: data.authorization?.authorization_code,
      paymentMethod: data.channel,
      paidAt: data.paid_at,
    });

  } catch (error) {
    console.error('Error handling charge success:', error);
  }
}

// Handle failed charge
async function handleChargeFailed(data: any) {
  try {
    console.log('Processing failed charge:', {
      reference: data.reference,
      amount: data.amount / 100,
      email: data.customer.email,
      reason: data.gateway_response,
    });

    // Log failed payment
    // await logFailedPayment({
    //   reference: data.reference,
    //   amount: data.amount,
    //   customerEmail: data.customer.email,
    //   reason: data.gateway_response,
    //   failedAt: new Date().toISOString(),
    // });

    // Send payment failure notification to customer
    // await sendPaymentFailureEmail({
    //   email: data.customer.email,
    //   name: data.customer.first_name,
    //   amount: data.amount / 100,
    //   reason: data.gateway_response,
    //   retryUrl: `${process.env.NEXT_PUBLIC_BASE_URL}/checkout/${data.metadata?.courseId}`,
    // });

    // Trigger cart abandonment recovery if applicable
    // await triggerAbandonmentRecovery({
    //   customerEmail: data.customer.email,
    //   courseId: data.metadata?.courseId,
    //   amount: data.amount / 100,
    //   failureReason: data.gateway_response,
    // });

  } catch (error) {
    console.error('Error handling charge failure:', error);
  }
}

// Handle charge dispute
async function handleChargeDispute(data: any) {
  try {
    console.log('Processing charge dispute:', {
      reference: data.transaction.reference,
      amount: data.transaction.amount / 100,
      reason: data.reason,
      status: data.status,
    });

    // Log dispute
    // await logPaymentDispute({
    //   transactionId: data.transaction.id,
    //   reference: data.transaction.reference,
    //   amount: data.transaction.amount,
    //   reason: data.reason,
    //   status: data.status,
    //   disputeId: data.id,
    //   createdAt: data.created_at,
    // });

    // Notify admin about dispute
    // await notifyAdminOfDispute({
    //   disputeId: data.id,
    //   transactionReference: data.transaction.reference,
    //   amount: data.transaction.amount / 100,
    //   reason: data.reason,
    //   customerEmail: data.transaction.customer.email,
    // });

    // Optionally, temporarily suspend course access pending dispute resolution
    // await suspendCourseAccess({
    //   reference: data.transaction.reference,
    //   reason: 'Payment dispute',
    //   disputeId: data.id,
    // });

  } catch (error) {
    console.error('Error handling charge dispute:', error);
  }
}

// Handle successful transfer (for affiliate payouts)
async function handleTransferSuccess(data: any) {
  try {
    console.log('Processing successful transfer:', {
      reference: data.reference,
      amount: data.amount / 100,
      recipient: data.recipient.name,
    });

    // Update affiliate payout status
    // await updateAffiliatePayoutStatus({
    //   transferReference: data.reference,
    //   status: 'completed',
    //   completedAt: new Date().toISOString(),
    // });

    // Notify affiliate of successful payout
    // await notifyAffiliateOfPayout({
    //   email: data.recipient.email,
    //   name: data.recipient.name,
    //   amount: data.amount / 100,
    //   reference: data.reference,
    // });

  } catch (error) {
    console.error('Error handling transfer success:', error);
  }
}

// Handle failed transfer
async function handleTransferFailed(data: any) {
  try {
    console.log('Processing failed transfer:', {
      reference: data.reference,
      amount: data.amount / 100,
      reason: data.failures?.length > 0 ? data.failures[0].message : 'Unknown',
    });

    // Update affiliate payout status
    // await updateAffiliatePayoutStatus({
    //   transferReference: data.reference,
    //   status: 'failed',
    //   failureReason: data.failures?.length > 0 ? data.failures[0].message : 'Unknown',
    //   failedAt: new Date().toISOString(),
    // });

    // Notify admin of failed transfer
    // await notifyAdminOfFailedTransfer({
    //   reference: data.reference,
    //   amount: data.amount / 100,
    //   reason: data.failures?.length > 0 ? data.failures[0].message : 'Unknown',
    //   recipientEmail: data.recipient.email,
    // });

  } catch (error) {
    console.error('Error handling transfer failure:', error);
  }
}

// Handle subscription creation
async function handleSubscriptionCreate(data: any) {
  try {
    console.log('Processing subscription creation:', {
      code: data.subscription_code,
      email: data.customer.email,
      plan: data.plan.name,
    });

    // Grant subscription access
    // await grantSubscriptionAccess({
    //   customerEmail: data.customer.email,
    //   subscriptionCode: data.subscription_code,
    //   planCode: data.plan.plan_code,
    //   planName: data.plan.name,
    //   amount: data.plan.amount,
    //   interval: data.plan.interval,
    //   createdAt: data.created_at,
    // });

  } catch (error) {
    console.error('Error handling subscription creation:', error);
  }
}

// Handle subscription disable
async function handleSubscriptionDisable(data: any) {
  try {
    console.log('Processing subscription disable:', {
      code: data.subscription_code,
      email: data.customer.email,
    });

    // Revoke subscription access
    // await revokeSubscriptionAccess({
    //   customerEmail: data.customer.email,
    //   subscriptionCode: data.subscription_code,
    //   disabledAt: new Date().toISOString(),
    // });

  } catch (error) {
    console.error('Error handling subscription disable:', error);
  }
}

// Handle invoice creation
async function handleInvoiceCreate(data: any) {
  try {
    console.log('Processing invoice creation:', {
      code: data.invoice_code,
      email: data.customer.email,
      amount: data.amount / 100,
    });

    // Process invoice creation
    // await processInvoiceCreation({
    //   invoiceCode: data.invoice_code,
    //   customerEmail: data.customer.email,
    //   amount: data.amount,
    //   description: data.description,
    //   dueDate: data.due_date,
    //   createdAt: data.created_at,
    // });

  } catch (error) {
    console.error('Error handling invoice creation:', error);
  }
}

// Handle invoice payment failure
async function handleInvoicePaymentFailed(data: any) {
  try {
    console.log('Processing invoice payment failure:', {
      code: data.invoice_code,
      email: data.customer.email,
      amount: data.amount / 100,
    });

    // Handle invoice payment failure
    // await handleInvoicePaymentFailure({
    //   invoiceCode: data.invoice_code,
    //   customerEmail: data.customer.email,
    //   amount: data.amount,
    //   failedAt: new Date().toISOString(),
    // });

  } catch (error) {
    console.error('Error handling invoice payment failure:', error);
  }
}

// Process successful payment (shared logic)
async function processSuccessfulPayment(paymentData: {
  reference: string;
  amount: number;
  customerEmail: string;
  customerData: any;
  courseId?: string;
  metadata: any;
  authorizationCode?: string;
  paymentMethod: string;
  paidAt: string;
}) {
  try {
    const { 
      reference, 
      amount, 
      customerEmail, 
      customerData, 
      courseId, 
      metadata,
      authorizationCode,
      paymentMethod,
      paidAt 
    } = paymentData;

    console.log('Processing successful payment:', {
      reference,
      amount: amount / 100,
      customerEmail,
      courseId,
    });

    // 1. Store payment record
    // await storePaymentRecord({
    //   reference,
    //   amount,
    //   customerEmail,
    //   customerData,
    //   courseId,
    //   courseName: metadata.courseName,
    //   status: 'success',
    //   paymentMethod,
    //   authorizationCode,
    //   paidAt,
    //   metadata,
    // });

    // 2. Grant course access if courseId exists
    // if (courseId) {
    //   await grantCourseAccess({
    //     userId: customerEmail,
    //     courseId,
    //     accessType: 'lifetime',
    //     grantedAt: paidAt,
    //     paymentReference: reference,
    //   });
    // }

    // 3. Send confirmation email
    // await sendPaymentConfirmationEmail({
    //   email: customerEmail,
    //   name: customerData.first_name,
    //   amount: amount / 100,
    //   courseId,
    //   courseName: metadata.courseName,
    //   reference,
    // });

    // 4. Process affiliate commissions
    // if (metadata.affiliateCode) {
    //   await processAffiliateCommission({
    //     affiliateCode: metadata.affiliateCode,
    //     saleAmount: amount / 100,
    //     reference,
    //     customerEmail,
    //   });
    // }

    // 5. Trigger automation workflows
    // await triggerCourseEnrollmentWorkflow({
    //   email: customerEmail,
    //   courseId,
    //   purchaseAmount: amount / 100,
    //   paymentReference: reference,
    // });

    console.log('Payment processing completed successfully:', reference);

  } catch (error) {
    console.error('Error processing successful payment:', error);
    throw error;
  }
}