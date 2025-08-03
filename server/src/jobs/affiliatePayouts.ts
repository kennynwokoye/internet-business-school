import axios from 'axios';
import { supabase } from '../config/supabase';
import { logger } from '../utils/logger';

interface PayoutResult {
  processed: number;
  failed: number;
  errors: string[];
}

export async function processAffiliatePayouts(): Promise<PayoutResult> {
  const result: PayoutResult = {
    processed: 0,
    failed: 0,
    errors: []
  };

  try {
    // Get affiliates with pending balance > minimum payout threshold
    const MINIMUM_PAYOUT = 500000; // 5,000 NGN in kobo
    
    const { data: affiliates, error: affiliatesError } = await supabase
      .from('affiliates')
      .select('*, users(email, display_name)')
      .gt('pending_balance', MINIMUM_PAYOUT)
      .eq('status', 'active')
      .not('paystack_recipient_code', 'is', null);

    if (affiliatesError) {
      throw affiliatesError;
    }

    logger.info(`Found ${affiliates.length} affiliates eligible for payout`);

    for (const affiliate of affiliates) {
      try {
        // Create transfer via Paystack
        const transferResponse = await axios.post(
          'https://api.paystack.co/transfer',
          {
            source: 'balance',
            amount: affiliate.pending_balance,
            recipient: affiliate.paystack_recipient_code,
            reason: `Affiliate commission payout for ${affiliate.code}`,
            reference: `payout_${affiliate.code}_${Date.now()}`
          },
          {
            headers: {
              Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
              'Content-Type': 'application/json'
            }
          }
        );

        if (transferResponse.data.status) {
          // Record successful payout transaction
          const { error: transactionError } = await supabase
            .from('transactions')
            .insert({
              type: 'payout',
              amount: affiliate.pending_balance,
              user_id: affiliate.user_id,
              email: affiliate.users.email,
              status: 'completed',
              payment_method: 'paystack',
              reference: transferResponse.data.data.reference,
              course_ids: [],
              affiliate_id: affiliate.code,
              description: `Affiliate commission payout`,
              metadata: {
                transfer_code: transferResponse.data.data.transfer_code,
                recipient_code: affiliate.paystack_recipient_code
              }
            });

          if (transactionError) {
            logger.error('Error recording payout transaction:', transactionError);
          }

          // Update affiliate balance
          const { error: updateError } = await supabase
            .from('affiliates')
            .update({
              paid_out: affiliate.paid_out + affiliate.pending_balance,
              pending_balance: 0,
              updated_at: new Date().toISOString()
            })
            .eq('id', affiliate.id);

          if (updateError) {
            logger.error('Error updating affiliate balance:', updateError);
            result.errors.push(`Failed to update balance for ${affiliate.code}`);
          } else {
            result.processed++;
            logger.info(`Successfully processed payout for ${affiliate.code}: ₦${affiliate.pending_balance / 100}`);
          }
        } else {
          throw new Error(transferResponse.data.message || 'Transfer failed');
        }
      } catch (error: any) {
        result.failed++;
        const errorMessage = `Payout failed for ${affiliate.code}: ${error.message}`;
        result.errors.push(errorMessage);
        logger.error(errorMessage, error);

        // Record failed payout transaction
        await supabase
          .from('transactions')
          .insert({
            type: 'payout',
            amount: affiliate.pending_balance,
            user_id: affiliate.user_id,
            email: affiliate.users.email,
            status: 'failed',
            payment_method: 'paystack',
            reference: `failed_payout_${affiliate.code}_${Date.now()}`,
            course_ids: [],
            affiliate_id: affiliate.code,
            description: `Failed affiliate commission payout: ${error.message}`,
            metadata: { error: error.message }
          });
      }
    }

    logger.info(`Affiliate payouts completed: ${result.processed} processed, ${result.failed} failed`);
    return result;
  } catch (error) {
    logger.error('Error in processAffiliatePayouts:', error);
    result.errors.push(`System error: ${error.message}`);
    return result;
  }
}