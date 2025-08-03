import crypto from 'crypto';

// Paystack configuration
export const PAYSTACK_CONFIG = {
  publicKey: process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY || '',
  secretKey: process.env.PAYSTACK_SECRET_KEY || '',
  baseUrl: 'https://api.paystack.co',
  webhookSecret: process.env.PAYSTACK_WEBHOOK_SECRET || '',
};

// Payment metadata interface
export interface PaymentMetadata {
  courseId: string;
  courseName: string;
  customerEmail: string;
  customerName: string;
  customerPhone?: string;
  affiliateCode?: string;
  upsellOffers?: string[];
  originalPrice: number;
  discountApplied?: number;
  source: 'web' | 'mobile' | 'api';
  timestamp: string;
}

// Initialize payment interface
export interface InitializePaymentRequest {
  email: string;
  amount: number; // Amount in kobo (smallest currency unit)
  reference?: string;
  callback_url?: string;
  metadata: PaymentMetadata;
  channels?: string[];
  currency?: 'NGN' | 'USD' | 'GHS' | 'ZAR' | 'KES';
  plan?: string;
  invoice_limit?: number;
  split_code?: string;
  subaccount?: string;
  transaction_charge?: number;
  bearer?: 'account' | 'subaccount';
}

// Payment response interface
export interface PaymentResponse {
  status: boolean;
  message: string;
  data: {
    authorization_url: string;
    access_code: string;
    reference: string;
  };
}

// Verification response interface
export interface VerificationResponse {
  status: boolean;
  message: string;
  data: {
    id: number;
    domain: string;
    status: 'success' | 'failed' | 'abandoned';
    reference: string;
    amount: number;
    gateway_response: string;
    paid_at: string;
    created_at: string;
    channel: string;
    currency: string;
    ip_address: string;
    metadata: PaymentMetadata;
    fees: number;
    customer: {
      id: number;
      first_name: string;
      last_name: string;
      email: string;
      phone: string;
      customer_code: string;
    };
    authorization: {
      authorization_code: string;
      bin: string;
      last4: string;
      exp_month: string;
      exp_year: string;
      channel: string;
      card_type: string;
      bank: string;
      country_code: string;
      brand: string;
      reusable: boolean;
      signature: string;
    };
  };
}

// Paystack API client class
export class PaystackClient {
  private baseUrl: string;
  private secretKey: string;

  constructor() {
    this.baseUrl = PAYSTACK_CONFIG.baseUrl;
    this.secretKey = PAYSTACK_CONFIG.secretKey;

    if (!this.secretKey) {
      throw new Error('Paystack secret key is required');
    }
  }

  // Generate unique payment reference
  generateReference(prefix = 'ibs'): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 8);
    return `${prefix}_${timestamp}_${random}`;
  }

  // Initialize payment
  async initializePayment(data: InitializePaymentRequest): Promise<PaymentResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/transaction/initialize`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.secretKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Failed to initialize payment');
      }

      return result;
    } catch (error) {
      console.error('Payment initialization error:', error);
      throw new Error('Failed to initialize payment');
    }
  }

  // Verify payment
  async verifyPayment(reference: string): Promise<VerificationResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/transaction/verify/${reference}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.secretKey}`,
          'Content-Type': 'application/json',
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Failed to verify payment');
      }

      return result;
    } catch (error) {
      console.error('Payment verification error:', error);
      throw new Error('Failed to verify payment');
    }
  }

  // Charge authorization (for recurring payments/upsells)
  async chargeAuthorization(data: {
    authorization_code: string;
    email: string;
    amount: number;
    reference?: string;
    metadata?: Partial<PaymentMetadata>;
  }) {
    try {
      const response = await fetch(`${this.baseUrl}/transaction/charge_authorization`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.secretKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Failed to charge authorization');
      }

      return result;
    } catch (error) {
      console.error('Authorization charge error:', error);
      throw new Error('Failed to charge authorization');
    }
  }

  // Validate webhook signature
  validateWebhookSignature(payload: string, signature: string): boolean {
    const hash = crypto
      .createHmac('sha512', PAYSTACK_CONFIG.webhookSecret)
      .update(payload)
      .digest('hex');
    
    return hash === signature;
  }

  // Get transaction
  async getTransaction(transactionId: string | number) {
    try {
      const response = await fetch(`${this.baseUrl}/transaction/${transactionId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.secretKey}`,
          'Content-Type': 'application/json',
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Failed to get transaction');
      }

      return result;
    } catch (error) {
      console.error('Get transaction error:', error);
      throw new Error('Failed to get transaction');
    }
  }

  // List transactions
  async listTransactions(params?: {
    perPage?: number;
    page?: number;
    customer?: string;
    status?: 'failed' | 'success' | 'abandoned';
    from?: string;
    to?: string;
    amount?: number;
  }) {
    try {
      const searchParams = new URLSearchParams();
      if (params) {
        Object.entries(params).forEach(([key, value]) => {
          if (value !== undefined) {
            searchParams.append(key, value.toString());
          }
        });
      }

      const response = await fetch(`${this.baseUrl}/transaction?${searchParams.toString()}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.secretKey}`,
          'Content-Type': 'application/json',
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Failed to list transactions');
      }

      return result;
    } catch (error) {
      console.error('List transactions error:', error);
      throw new Error('Failed to list transactions');
    }
  }

  // Create customer
  async createCustomer(data: {
    email: string;
    first_name: string;
    last_name: string;
    phone?: string;
    metadata?: Record<string, any>;
  }) {
    try {
      const response = await fetch(`${this.baseUrl}/customer`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.secretKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Failed to create customer');
      }

      return result;
    } catch (error) {
      console.error('Create customer error:', error);
      throw new Error('Failed to create customer');
    }
  }

  // Get customer
  async getCustomer(emailOrCode: string) {
    try {
      const response = await fetch(`${this.baseUrl}/customer/${emailOrCode}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.secretKey}`,
          'Content-Type': 'application/json',
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Failed to get customer');
      }

      return result;
    } catch (error) {
      console.error('Get customer error:', error);
      throw new Error('Failed to get customer');
    }
  }
}

// Utility functions
export const paystackUtils = {
  // Convert amount to kobo (Paystack uses kobo as the smallest unit)
  toKobo: (amount: number): number => Math.round(amount * 100),

  // Convert kobo to naira
  fromKobo: (amount: number): number => amount / 100,

  // Format amount for display
  formatAmount: (amount: number, currency = 'NGN'): string => {
    const formatter = new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
    });
    return formatter.format(amount);
  },

  // Generate metadata for course purchase
  generateCourseMetadata: (courseData: {
    courseId: string;
    courseName: string;
    customerEmail: string;
    customerName: string;
    customerPhone?: string;
    originalPrice: number;
    discountApplied?: number;
    affiliateCode?: string;
  }): PaymentMetadata => {
    return {
      courseId: courseData.courseId,
      courseName: courseData.courseName,
      customerEmail: courseData.customerEmail,
      customerName: courseData.customerName,
      customerPhone: courseData.customerPhone,
      affiliateCode: courseData.affiliateCode,
      originalPrice: courseData.originalPrice,
      discountApplied: courseData.discountApplied,
      source: 'web',
      timestamp: new Date().toISOString(),
    };
  },

  // Validate payment amount
  validateAmount: (amount: number): boolean => {
    return amount > 0 && amount <= 50000000; // Max 500,000 NGN in kobo
  },

  // Get supported channels for Nigerian payments
  getSupportedChannels: (): string[] => {
    return ['card', 'bank', 'ussd', 'qr', 'mobile_money', 'bank_transfer'];
  },

  // Get mobile money providers
  getMobileMoneyProviders: (): string[] => {
    return ['mtn', 'airtel', 'glo', '9mobile'];
  },
};

// Error handling
export class PaystackError extends Error {
  constructor(
    message: string,
    public code?: string,
    public statusCode?: number
  ) {
    super(message);
    this.name = 'PaystackError';
  }
}

// Export default instance
export const paystack = new PaystackClient();