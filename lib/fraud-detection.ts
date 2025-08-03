import { createAdminSupabase } from './supabase';

export interface FraudAnalysis {
  score: number; // 0-100, higher = more suspicious
  factors: string[];
  action: 'allow' | 'review' | 'block';
  details: Record<string, any>;
}

/**
 * SECURITY FUNCTION: Calculate fraud score for payment attempts
 */
export async function calculateFraudScore(paymentData: {
  email: string;
  amount: number;
  ipAddress: string;
  userAgent: string;
  courseId: string;
  paymentMethod?: string;
}): Promise<FraudAnalysis> {
  const supabase = createAdminSupabase();
  let score = 0;
  const factors: string[] = [];
  const details: Record<string, any> = {};

  try {
    // 1. Velocity checks - multiple payments from same email/IP
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    
    // Check email velocity
    const { data: recentEmailPayments } = await supabase
      .from('orders')
      .select('id, total, created_at')
      .eq('user_id', paymentData.email)
      .gte('created_at', twentyFourHoursAgo.toISOString());
    
    const emailPaymentCount = recentEmailPayments?.length || 0;
    const emailPaymentTotal = recentEmailPayments?.reduce((sum, order) => sum + order.total, 0) || 0;
    
    if (emailPaymentCount > 3) {
      score += 25;
      factors.push('High email velocity (>3 payments/24h)');
    }
    
    if (emailPaymentTotal > 500000) { // 5M NGN in 24h
      score += 35;
      factors.push('High email payment volume (>5M NGN/24h)');
    }
    
    details.emailVelocity = { count: emailPaymentCount, total: emailPaymentTotal };

    // 2. IP Address checks
    const { data: recentIpPayments } = await supabase
      .from('payment_audit_log')
      .select('amount, created_at')
      .eq('ip_address', paymentData.ipAddress)
      .gte('created_at', twentyFourHoursAgo.toISOString());
    
    const ipPaymentCount = recentIpPayments?.length || 0;
    
    if (ipPaymentCount > 5) {
      score += 20;
      factors.push('High IP velocity (>5 payments/24h)');
    }
    
    details.ipVelocity = { count: ipPaymentCount };

    // 3. Geographic anomaly detection
    const { data: userHistory } = await supabase
      .from('payment_audit_log')
      .select('ip_address, country_code')
      .eq('email', paymentData.email)
      .order('created_at', { ascending: false })
      .limit(10);
    
    if (userHistory && userHistory.length > 0) {
      const historicalCountries = new Set(userHistory.map(h => h.country_code).filter(Boolean));
      // If this is from a new country and user has history
      if (historicalCountries.size > 0 && !historicalCountries.has('NG')) { // Assuming NG for Nigeria
        score += 15;
        factors.push('Geographic anomaly detected');
      }
    }

    // 4. Amount anomaly detection
    const { data: userPurchaseHistory } = await supabase
      .from('orders')
      .select('total')
      .eq('user_id', paymentData.email)
      .eq('payment_status', 'completed')
      .order('created_at', { ascending: false })
      .limit(5);
    
    if (userPurchaseHistory && userPurchaseHistory.length > 0) {
      const avgAmount = userPurchaseHistory.reduce((sum, order) => sum + order.total, 0) / userPurchaseHistory.length;
      
      if (paymentData.amount > avgAmount * 5) {
        score += 20;
        factors.push('Amount significantly higher than user average');
      }
    }

    // 5. Time-based patterns
    const hour = new Date().getHours();
    if (hour < 6 || hour > 23) {
      score += 10;
      factors.push('Payment attempt during unusual hours');
    }

    // 6. Failed payment attempts
    const { data: failedAttempts } = await supabase
      .from('payment_audit_log')
      .select('id')
      .eq('email', paymentData.email)
      .eq('status', 'failed')
      .gte('created_at', twentyFourHoursAgo.toISOString());
    
    const failedCount = failedAttempts?.length || 0;
    if (failedCount > 3) {
      score += 25;
      factors.push('Multiple failed payment attempts');
    }

    // 7. User agent anomalies
    if (!paymentData.userAgent || paymentData.userAgent.length < 50) {
      score += 15;
      factors.push('Suspicious or missing user agent');
    }

    // 8. Course-specific checks
    const { data: courseStats } = await supabase
      .rpc('get_course_fraud_stats', { course_id: paymentData.courseId });
    
    if (courseStats && courseStats.chargeback_rate > 0.05) { // 5% chargeback rate
      score += 10;
      factors.push('Course has high chargeback rate');
    }

    // Determine action based on score
    let action: 'allow' | 'review' | 'block';
    if (score >= 80) {
      action = 'block';
    } else if (score >= 50) {
      action = 'review';
    } else {
      action = 'allow';
    }

    details.calculatedAt = new Date().toISOString();
    details.riskLevel = score >= 80 ? 'high' : score >= 50 ? 'medium' : 'low';

    return {
      score,
      factors,
      action,
      details
    };

  } catch (error) {
    console.error('Error calculating fraud score:', error);
    // Default to manual review on error
    return {
      score: 60,
      factors: ['Error in fraud detection - manual review required'],
      action: 'review',
      details: { error: error instanceof Error ? error.message : 'Unknown error' }
    };
  }
}

/**
 * SECURITY FUNCTION: Log payment attempt for fraud analysis
 */
export async function logPaymentAttempt(paymentData: {
  email: string;
  amount: number;
  ipAddress: string;
  userAgent: string;
  courseId: string;
  reference: string;
  status: 'success' | 'failed' | 'pending';
  fraudScore?: number;
  fraudFactors?: string[];
}): Promise<void> {
  try {
    const supabase = createAdminSupabase();
    
    await supabase
      .from('payment_audit_log')
      .insert({
        email: paymentData.email,
        amount: paymentData.amount,
        ip_address: paymentData.ipAddress,
        user_agent: paymentData.userAgent,
        course_id: paymentData.courseId,
        reference: paymentData.reference,
        status: paymentData.status,
        fraud_score: paymentData.fraudScore,
        fraud_factors: paymentData.fraudFactors,
        created_at: new Date().toISOString()
      });
  } catch (error) {
    console.error('Error logging payment attempt:', error);
  }
}

/**
 * SECURITY FUNCTION: Check if IP address is blacklisted
 */
export async function isBlacklistedIP(ipAddress: string): Promise<boolean> {
  try {
    const supabase = createAdminSupabase();
    
    const { data } = await supabase
      .from('ip_blacklist')
      .select('id')
      .eq('ip_address', ipAddress)
      .eq('is_active', true)
      .single();
    
    return !!data;
  } catch (error) {
    console.error('Error checking IP blacklist:', error);
    return false;
  }
}

/**
 * SECURITY FUNCTION: Add IP to blacklist
 */
export async function blacklistIP(
  ipAddress: string, 
  reason: string, 
  addedBy: string
): Promise<void> {
  try {
    const supabase = createAdminSupabase();
    
    await supabase
      .from('ip_blacklist')
      .insert({
        ip_address: ipAddress,
        reason,
        added_by: addedBy,
        is_active: true,
        created_at: new Date().toISOString()
      });
  } catch (error) {
    console.error('Error blacklisting IP:', error);
  }
}

/**
 * SECURITY FUNCTION: Sanitize financial data for logging
 */
export function sanitizeFinancialData(data: any): any {
  const sensitiveFields = [
    'authorization_code',
    'authorization',
    'card_number', 
    'cvv',
    'pin',
    'otp',
    'customer_code',
    'account_number'
  ];

  const sanitized = { ...data };

  function sanitizeObject(obj: any): any {
    if (typeof obj !== 'object' || obj === null) return obj;
    
    const result: any = Array.isArray(obj) ? [] : {};
    
    for (const [key, value] of Object.entries(obj)) {
      const lowerKey = key.toLowerCase();
      
      if (sensitiveFields.some(field => lowerKey.includes(field))) {
        result[key] = '[REDACTED]';
      } else if (typeof value === 'object' && value !== null) {
        result[key] = sanitizeObject(value);
      } else if (key === 'email' && typeof value === 'string') {
        // Mask email for privacy
        const [username, domain] = value.split('@');
        result[key] = `${username.substring(0, 2)}***@${domain}`;
      } else {
        result[key] = value;
      }
    }
    
    return result;
  }

  return sanitizeObject(sanitized);
}

/**
 * SECURITY FUNCTION: Validate payment amount against course price with tolerance
 */
export async function validatePaymentAmount(
  courseId: string, 
  providedAmount: number
): Promise<{ valid: boolean; expectedAmount?: number; difference?: number }> {
  try {
    const supabase = createAdminSupabase();
    
    const { data: course } = await supabase
      .from('courses')
      .select('price, discount_price')
      .eq('id', courseId)
      .single();
    
    if (!course) {
      return { valid: false };
    }
    
    const expectedAmount = course.discount_price || course.price;
    const difference = Math.abs(providedAmount - expectedAmount);
    const tolerance = 1; // 1 NGN tolerance
    
    return {
      valid: difference <= tolerance,
      expectedAmount,
      difference
    };
  } catch (error) {
    console.error('Error validating payment amount:', error);
    return { valid: false };
  }
}