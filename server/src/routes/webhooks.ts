import express from 'express';
import crypto from 'crypto';
import Stripe from 'stripe';
import { supabase } from '../config/supabase';
import { logger } from '../utils/logger';
import { asyncHandler } from '../middleware/errorHandler';

const router = express.Router();

// Stripe webhook
router.post('/stripe', express.raw({ type: 'application/json' }), asyncHandler(async (req, res) => {
  const signature = req.headers['stripe-signature'] as string;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

  let event: Stripe.Event;

  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
      apiVersion: '2024-04-10',
    });

    event = stripe.webhooks.constructEvent(req.body, signature, webhookSecret);
  } catch (error: any) {
    logger.error('Stripe webhook signature verification failed:', error.message);
    return res.status(400).send(`Webhook Error: ${error.message}`);
  }

  logger.info(`Received Stripe webhook: ${event.type}`);

  try {
    switch (event.type) {
      case 'payment_intent.succeeded':
        await handleStripePaymentSuccess(event.data.object as Stripe.PaymentIntent);
        break;
      case 'payment_intent.payment_failed':
        await handleStripePaymentFailed(event.data.object as Stripe.PaymentIntent);
        break;
      default:
        logger.info(`Unhandled Stripe event type: ${event.type}`);
    }

    res.json({ received: true });
  } catch (error) {
    logger.error('Error processing Stripe webhook:', error);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
}));

// Paystack webhook
router.post('/paystack', express.json(), asyncHandler(async (req, res) => {
  const hash = crypto
    .createHmac('sha512', process.env.PAYSTACK_WEBHOOK_SECRET!)
    .update(JSON.stringify(req.body))
    .digest('hex');

  if (hash !== req.headers['x-paystack-signature']) {
    logger.error('Paystack webhook signature verification failed');
    return res.status(401).send('Invalid signature');
  }

  const event = req.body;
  logger.info(`Received Paystack webhook: ${event.event}`);

  try {
    switch (event.event) {
      case 'charge.success':
        await handlePaystackChargeSuccess(event.data);
        break;
      case 'charge.failed':
        await handlePaystackChargeFailed(event.data);
        break;
      default:
        logger.info(`Unhandled Paystack event type: ${event.event}`);
    }

    res.status(200).send('Webhook received');
  } catch (error) {
    logger.error('Error processing Paystack webhook:', error);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
}));

// Stripe payment success handler
async function handleStripePaymentSuccess(paymentIntent: Stripe.PaymentIntent) {
  const { id, amount, customer, metadata } = paymentIntent;

  // Check if transaction already exists
  const { data: existingTransaction } = await supabase
    .from('transactions')
    .select('id')
    .eq('reference', id)
    .single();

  if (existingTransaction) {
    logger.info(`Transaction ${id} already processed`);
    return;
  }

  // Create transaction record
  const { data: transaction, error: transactionError } = await supabase
    .from('transactions')
    .insert({
      type: 'purchase',
      amount: amount, // Amount in cents
      user_id: metadata?.userId || null,
      email: metadata?.email || '',
      status: 'completed',
      payment_method: 'stripe',
      reference: id,
      course_ids: metadata?.courseIds ? JSON.parse(metadata.courseIds) : [],
      affiliate_id: metadata?.affiliateCode || null,
      description: `Purchase of ${metadata?.courseName || 'course'}`,
      metadata: metadata,
    })
    .select()
    .single();

  if (transactionError) {
    logger.error('Error creating transaction:', transactionError);
    throw transactionError;
  }

  // Process enrollment and affiliate commission
  await processSuccessfulPurchase(transaction);
}

// Stripe payment failed handler
async function handleStripePaymentFailed(paymentIntent: Stripe.PaymentIntent) {
  const { id, last_payment_error, metadata } = paymentIntent;

  await supabase
    .from('transactions')
    .insert({
      type: 'purchase',
      amount: paymentIntent.amount,
      user_id: metadata?.userId || null,
      email: metadata?.email || '',
      status: 'failed',
      payment_method: 'stripe',
      reference: id,
      course_ids: metadata?.courseIds ? JSON.parse(metadata.courseIds) : [],
      affiliate_id: metadata?.affiliateCode || null,
      description: `Failed purchase: ${last_payment_error?.message || 'Unknown error'}`,
      metadata: { ...metadata, error: last_payment_error },
    });

  logger.info(`Stripe payment failed: ${id}`);
}

// Paystack charge success handler
async function handlePaystackChargeSuccess(data: any) {
  const { reference, amount, customer, metadata } = data;

  // Check if transaction already exists
  const { data: existingTransaction } = await supabase
    .from('transactions')
    .select('id')
    .eq('reference', reference)
    .single();

  if (existingTransaction) {
    logger.info(`Transaction ${reference} already processed`);
    return;
  }

  // Create transaction record
  const { data: transaction, error: transactionError } = await supabase
    .from('transactions')
    .insert({
      type: 'purchase',
      amount: amount, // Amount in kobo
      user_id: metadata?.userId || null,
      email: customer?.email || metadata?.email || '',
      status: 'completed',
      payment_method: 'paystack',
      reference: reference,
      course_ids: [metadata?.courseId, ...(metadata?.includedBump ? [metadata?.bumpProductId] : [])].filter(Boolean),
      affiliate_id: metadata?.affiliateCode || null,
      description: `Purchase of ${metadata?.courseName || 'course'}`,
      metadata: metadata,
    })
    .select()
    .single();

  if (transactionError) {
    logger.error('Error creating transaction:', transactionError);
    throw transactionError;
  }

  // Process enrollment and affiliate commission
  await processSuccessfulPurchase(transaction);
}

// Paystack charge failed handler
async function handlePaystackChargeFailed(data: any) {
  const { reference, amount, customer, metadata } = data;

  await supabase
    .from('transactions')
    .insert({
      type: 'purchase',
      amount: amount,
      user_id: metadata?.userId || null,
      email: customer?.email || metadata?.email || '',
      status: 'failed',
      payment_method: 'paystack',
      reference: reference,
      course_ids: [metadata?.courseId].filter(Boolean),
      affiliate_id: metadata?.affiliateCode || null,
      description: `Failed purchase: ${data.gateway_response || 'Unknown error'}`,
      metadata: { ...metadata, error: data },
    });

  logger.info(`Paystack payment failed: ${reference}`);
}

// Process successful purchase (enrollment + affiliate commission)
async function processSuccessfulPurchase(transaction: any) {
  const { user_id, course_ids, affiliate_id, amount } = transaction;

  try {
    // Create enrollments for each course
    const enrollmentPromises = course_ids.map(async (courseId: string) => {
      // Skip if user already enrolled
      const { data: existingEnrollment } = await supabase
        .from('enrollments')
        .select('id')
        .eq('user_id', user_id)
        .eq('course_id', courseId)
        .single();

      if (existingEnrollment) {
        logger.info(`User ${user_id} already enrolled in course ${courseId}`);
        return null;
      }

      return supabase
        .from('enrollments')
        .insert({
          user_id,
          course_id: courseId,
          purchase_date: new Date().toISOString(),
          price: amount,
          status: 'active',
          progress: 0,
          completed_topics: [],
        });
    });

    await Promise.all(enrollmentPromises);

    // Process affiliate commission if applicable
    if (affiliate_id && course_ids.length > 0) {
      await processAffiliateCommission(transaction);
    }

    // Update course student counter
    for (const courseId of course_ids) {
      await supabase.rpc('increment_course_students', { course_uuid: courseId });
    }

    logger.info(`Successfully processed purchase: ${transaction.reference}`);
  } catch (error) {
    logger.error('Error processing successful purchase:', error);
    throw error;
  }
}

// Process affiliate commission
async function processAffiliateCommission(transaction: any) {
  const { affiliate_id, course_ids, amount } = transaction;

  try {
    // Get affiliate info
    const { data: affiliate } = await supabase
      .from('affiliates')
      .select('*')
      .eq('code', affiliate_id)
      .single();

    if (!affiliate) {
      logger.error(`Affiliate not found: ${affiliate_id}`);
      return;
    }

    // Get course commission rate (use first course for simplicity)
    const { data: course } = await supabase
      .from('courses')
      .select('commission_percent')
      .eq('course_id', course_ids[0])
      .single();

    if (!course) {
      logger.error(`Course not found: ${course_ids[0]}`);
      return;
    }

    // Calculate commission
    const commissionAmount = Math.floor((amount * course.commission_percent) / 100);

    // Update affiliate balance
    await supabase
      .from('affiliates')
      .update({
        total_earnings: affiliate.total_earnings + commissionAmount,
        pending_balance: affiliate.pending_balance + commissionAmount,
      })
      .eq('id', affiliate.id);

    logger.info(`Processed affiliate commission: ${commissionAmount} for ${affiliate_id}`);
  } catch (error) {
    logger.error('Error processing affiliate commission:', error);
    throw error;
  }
}

export default router;