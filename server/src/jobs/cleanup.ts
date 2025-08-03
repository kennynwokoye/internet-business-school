import { supabase } from '../config/supabase';
import { logger } from '../utils/logger';

interface CleanupResult {
  deleted: number;
}

export async function cleanupExpiredClicks(): Promise<CleanupResult> {
  try {
    // Delete affiliate clicks older than 90 days
    const ninetyDaysAgo = new Date();
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

    const { error, count } = await supabase
      .from('affiliate_clicks')
      .delete({ count: 'exact' })
      .lt('created_at', ninetyDaysAgo.toISOString());

    if (error) {
      throw error;
    }

    logger.info(`Cleaned up ${count || 0} expired affiliate clicks`);
    return { deleted: count || 0 };
  } catch (error) {
    logger.error('Error cleaning up expired clicks:', error);
    throw error;
  }
}

export async function cleanupOldAuditLogs(): Promise<CleanupResult> {
  try {
    // Delete audit logs older than 1 year
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

    const { error, count } = await supabase
      .from('audit_logs')
      .delete({ count: 'exact' })
      .lt('created_at', oneYearAgo.toISOString());

    if (error) {
      throw error;
    }

    logger.info(`Cleaned up ${count || 0} old audit logs`);
    return { deleted: count || 0 };
  } catch (error) {
    logger.error('Error cleaning up old audit logs:', error);
    throw error;
  }
}

export async function cleanupAbandonedCarts(): Promise<CleanupResult> {
  try {
    // Delete recovered abandoned carts older than 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const { error, count } = await supabase
      .from('abandoned_carts')
      .delete({ count: 'exact' })
      .eq('recovered', true)
      .lt('updated_at', thirtyDaysAgo.toISOString());

    if (error) {
      throw error;
    }

    logger.info(`Cleaned up ${count || 0} old recovered abandoned carts`);
    return { deleted: count || 0 };
  } catch (error) {
    logger.error('Error cleaning up abandoned carts:', error);
    throw error;
  }
}