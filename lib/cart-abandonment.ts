import { paystackUtils } from './paystack';

// Cart abandonment tracking interface
export interface CartSession {
  id: string;
  email?: string;
  courseId: string;
  courseName: string;
  price: number;
  originalPrice: number;
  customerData?: {
    firstName?: string;
    lastName?: string;
    phone?: string;
  };
  createdAt: string;
  lastActivity: string;
  abandonedAt?: string;
  recoveredAt?: string;
  status: 'active' | 'abandoned' | 'recovered' | 'purchased';
  recoveryEmails: number;
  lastRecoveryEmail?: string;
  source: 'sales_page' | 'direct_link' | 'affiliate';
  affiliateCode?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
}

// Recovery email template data
export interface RecoveryEmailData {
  customerName: string;
  courseName: string;
  originalPrice: number;
  discountedPrice: number;
  savings: number;
  checkoutUrl: string;
  expiryTime: string;
  emailType: 'immediate' | 'reminder' | 'final_offer' | 'last_chance';
}

export class CartAbandonmentManager {
  private static readonly ABANDONMENT_THRESHOLD = 15 * 60 * 1000; // 15 minutes
  private static readonly MAX_RECOVERY_EMAILS = 4;
  private static readonly RECOVERY_INTERVALS = [
    30 * 60 * 1000,      // 30 minutes
    24 * 60 * 60 * 1000, // 24 hours
    72 * 60 * 60 * 1000, // 3 days
    168 * 60 * 60 * 1000 // 7 days
  ];

  // Track cart session
  static trackCartSession(sessionData: Partial<CartSession>): string {
    const sessionId = this.generateSessionId();
    const now = new Date().toISOString();

    const cartSession: CartSession = {
      id: sessionId,
      email: sessionData.email,
      courseId: sessionData.courseId!,
      courseName: sessionData.courseName!,
      price: sessionData.price!,
      originalPrice: sessionData.originalPrice!,
      customerData: sessionData.customerData,
      createdAt: now,
      lastActivity: now,
      status: 'active',
      recoveryEmails: 0,
      source: sessionData.source || 'direct_link',
      affiliateCode: sessionData.affiliateCode,
      utm_source: sessionData.utm_source,
      utm_medium: sessionData.utm_medium,
      utm_campaign: sessionData.utm_campaign,
    };

    // Store in localStorage for tracking
    this.storeCartSession(cartSession);

    return sessionId;
  }

  // Update cart session activity
  static updateCartActivity(sessionId: string, updates: Partial<CartSession>) {
    const session = this.getCartSession(sessionId);
    if (!session) return;

    const updatedSession = {
      ...session,
      ...updates,
      lastActivity: new Date().toISOString(),
    };

    this.storeCartSession(updatedSession);
  }

  // Mark cart as abandoned
  static markAsAbandoned(sessionId: string) {
    const session = this.getCartSession(sessionId);
    if (!session || session.status !== 'active') return;

    const abandonedSession = {
      ...session,
      status: 'abandoned' as const,
      abandonedAt: new Date().toISOString(),
    };

    this.storeCartSession(abandonedSession);
    
    // Trigger recovery sequence
    this.startRecoverySequence(abandonedSession);
  }

  // Mark cart as recovered
  static markAsRecovered(sessionId: string) {
    const session = this.getCartSession(sessionId);
    if (!session) return;

    const recoveredSession = {
      ...session,
      status: 'recovered' as const,
      recoveredAt: new Date().toISOString(),
    };

    this.storeCartSession(recoveredSession);
  }

  // Mark cart as purchased
  static markAsPurchased(sessionId: string) {
    const session = this.getCartSession(sessionId);
    if (!session) return;

    const purchasedSession = {
      ...session,
      status: 'purchased' as const,
    };

    this.storeCartSession(purchasedSession);
  }

  // Start recovery email sequence
  private static async startRecoverySequence(session: CartSession) {
    if (!session.email || !session.customerData?.firstName) {
      console.log('Cannot start recovery sequence: missing email or customer data');
      return;
    }

    // Schedule recovery emails
    for (let i = 0; i < this.MAX_RECOVERY_EMAILS; i++) {
      setTimeout(async () => {
        await this.sendRecoveryEmail(session, i);
      }, this.RECOVERY_INTERVALS[i]);
    }
  }

  // Send recovery email
  private static async sendRecoveryEmail(session: CartSession, emailIndex: number) {
    // Check if session is still abandoned
    const currentSession = this.getCartSession(session.id);
    if (!currentSession || currentSession.status !== 'abandoned') {
      return; // Don't send if recovered or purchased
    }

    if (currentSession.recoveryEmails >= this.MAX_RECOVERY_EMAILS) {
      return; // Max emails reached
    }

    const emailTypes: RecoveryEmailData['emailType'][] = [
      'immediate',
      'reminder', 
      'final_offer',
      'last_chance'
    ];

    // Generate special discount for recovery
    const discountPercentage = this.getRecoveryDiscount(emailIndex);
    const discountedPrice = session.price * (1 - discountPercentage);
    const savings = session.price - discountedPrice;

    // Generate recovery URL with tracking
    const recoveryUrl = this.generateRecoveryUrl(session, discountPercentage);

    const emailData: RecoveryEmailData = {
      customerName: session.customerData?.firstName || 'Valued Customer',
      courseName: session.courseName,
      originalPrice: session.originalPrice,
      discountedPrice,
      savings,
      checkoutUrl: recoveryUrl,
      expiryTime: this.getOfferExpiryTime(emailIndex),
      emailType: emailTypes[emailIndex],
    };

    try {
      // Send email via your email service
      await this.sendEmail(session.email!, emailData);

      // Update session with recovery email sent
      this.updateCartActivity(session.id, {
        recoveryEmails: currentSession.recoveryEmails + 1,
        lastRecoveryEmail: new Date().toISOString(),
      });

      console.log(`Recovery email ${emailIndex + 1} sent to ${session.email}`);

    } catch (error) {
      console.error('Failed to send recovery email:', error);
    }
  }

  // Get recovery discount based on email sequence
  private static getRecoveryDiscount(emailIndex: number): number {
    const discounts = [0.05, 0.10, 0.15, 0.20]; // 5%, 10%, 15%, 20%
    return discounts[emailIndex] || 0;
  }

  // Generate recovery URL with tracking parameters
  private static generateRecoveryUrl(session: CartSession, discount: number): string {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
    const params = new URLSearchParams({
      recovery: session.id,
      discount: (discount * 100).toString(),
      utm_source: 'cart_recovery',
      utm_medium: 'email',
      utm_campaign: 'abandoned_cart',
    });

    if (session.affiliateCode) {
      params.append('affiliate', session.affiliateCode);
    }

    return `${baseUrl}/checkout/${session.courseId}?${params.toString()}`;
  }

  // Get offer expiry time for urgency
  private static getOfferExpiryTime(emailIndex: number): string {
    const hours = [24, 48, 72, 24]; // Hours until expiry
    const expiryDate = new Date();
    expiryDate.setHours(expiryDate.getHours() + hours[emailIndex]);
    
    return expiryDate.toLocaleDateString('en-NG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  // Check for abandoned carts (run periodically)
  static checkAbandonedCarts() {
    const sessions = this.getAllCartSessions();
    const now = Date.now();

    sessions.forEach(session => {
      if (session.status === 'active') {
        const lastActivity = new Date(session.lastActivity).getTime();
        const timeSinceActivity = now - lastActivity;

        if (timeSinceActivity > this.ABANDONMENT_THRESHOLD) {
          this.markAsAbandoned(session.id);
        }
      }
    });
  }

  // Analytics and reporting
  static getAbandonmentAnalytics() {
    const sessions = this.getAllCartSessions();
    const totalSessions = sessions.length;
    
    const abandoned = sessions.filter(s => s.status === 'abandoned').length;
    const recovered = sessions.filter(s => s.status === 'recovered').length;
    const purchased = sessions.filter(s => s.status === 'purchased').length;

    const abandonmentRate = totalSessions > 0 ? (abandoned / totalSessions) * 100 : 0;
    const recoveryRate = abandoned > 0 ? (recovered / abandoned) * 100 : 0;
    const conversionRate = totalSessions > 0 ? (purchased / totalSessions) * 100 : 0;

    // Calculate potential revenue lost and recovered
    const potentialRevenue = sessions
      .filter(s => s.status === 'abandoned')
      .reduce((sum, s) => sum + s.price, 0);

    const recoveredRevenue = sessions
      .filter(s => s.status === 'recovered')
      .reduce((sum, s) => sum + s.price, 0);

    return {
      totalSessions,
      abandoned,
      recovered,
      purchased,
      abandonmentRate,
      recoveryRate,
      conversionRate,
      potentialRevenue,
      recoveredRevenue,
      revenueRecoveryRate: potentialRevenue > 0 ? (recoveredRevenue / potentialRevenue) * 100 : 0,
    };
  }

  // Utility methods
  private static generateSessionId(): string {
    return `cart_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
  }

  private static storeCartSession(session: CartSession) {
    if (typeof window !== 'undefined') {
      const sessions = this.getAllCartSessions();
      const index = sessions.findIndex(s => s.id === session.id);
      
      if (index >= 0) {
        sessions[index] = session;
      } else {
        sessions.push(session);
      }

      localStorage.setItem('cart_sessions', JSON.stringify(sessions));
    }

    // Also store server-side if you have a database
    // await storeCartSessionInDB(session);
  }

  private static getCartSession(sessionId: string): CartSession | null {
    if (typeof window !== 'undefined') {
      const sessions = this.getAllCartSessions();
      return sessions.find(s => s.id === sessionId) || null;
    }
    return null;
  }

  private static getAllCartSessions(): CartSession[] {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('cart_sessions');
      return stored ? JSON.parse(stored) : [];
    }
    return [];
  }

  // Email service integration (implement based on your email provider)
  private static async sendEmail(email: string, data: RecoveryEmailData) {
    // Updated to use new email automation system
    const response = await fetch('/api/email/send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        type: 'template',
        templateId: `cart-${data.emailType === 'immediate' ? '1' : data.emailType === 'reminder' ? '2' : data.emailType === 'final_offer' ? '3' : '4'}`,
        to: [{ email, name: data.customerName }],
        data: {
          firstName: data.customerName,
          courseName: data.courseName,
          cartValue: data.discountedPrice,
          originalPrice: data.originalPrice,
          savings: data.savings,
        },
        tags: ['cart_abandonment', data.emailType, 'automated'],
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to send recovery email');
    }

    return response.json();
  }
}

// Initialize cart abandonment tracking
export function initCartAbandonmentTracking() {
  // Check for abandoned carts every 5 minutes
  if (typeof window !== 'undefined') {
    setInterval(() => {
      CartAbandonmentManager.checkAbandonedCarts();
    }, 5 * 60 * 1000);
  }
}

// Email templates for recovery
export const recoveryEmailTemplates = {
  immediate: {
    subject: "Don't Miss Out! Complete Your Purchase",
    preheader: "Your course is waiting for you...",
    headline: "You're Just One Step Away!",
    message: "We noticed you were interested in {courseName}. Complete your purchase now and start your learning journey!",
    cta: "Complete My Purchase",
    urgency: "This offer is available for the next 24 hours.",
  },
  reminder: {
    subject: "Still Thinking? Here's 10% Off!",
    preheader: "Special discount just for you",
    headline: "Your Course + 10% Discount",
    message: "We understand you might need more time to decide. Here's a special 10% discount to help you get started with {courseName}.",
    cta: "Claim My 10% Discount",
    urgency: "This discount expires in 48 hours.",
  },
  final_offer: {
    subject: "Final Offer: 15% Off {courseName}",
    preheader: "Don't let this opportunity slip away",
    headline: "Last Chance for 15% Off",
    message: "This is our final offer! Get {courseName} with a 15% discount before this opportunity disappears forever.",
    cta: "Get 15% Off Now",
    urgency: "Offer expires in 72 hours.",
  },
  last_chance: {
    subject: "FINAL HOURS: 20% Off Before It's Gone",
    preheader: "This offer expires tonight",
    headline: "Last Chance - 20% Off",
    message: "This is absolutely the last time we'll offer {courseName} at this price. Get 20% off before the offer expires tonight!",
    cta: "Save 20% - Final Hours",
    urgency: "Offer expires in 24 hours!",
  },
};