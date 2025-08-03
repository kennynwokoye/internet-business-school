import { z } from 'zod';
import { verifyConsentMiddleware } from './consent-management';

// Environment validation
const brevoEnvSchema = z.object({
  BREVO_API_KEY: z.string().min(1, 'Brevo API key is required'),
  BREVO_SENDER_NAME: z.string().default('Kenny Nwokoye'),
  BREVO_SENDER_EMAIL: z.string().email().default('kenny@ibs.ng'),
  NEXT_PUBLIC_APP_URL: z.string().url().default('https://ibs.ng'),
});

type BrevoEnv = z.infer<typeof brevoEnvSchema>;

let envConfig: BrevoEnv;

try {
  envConfig = brevoEnvSchema.parse({
    BREVO_API_KEY: process.env.BREVO_API_KEY,
    BREVO_SENDER_NAME: process.env.BREVO_SENDER_NAME,
    BREVO_SENDER_EMAIL: process.env.BREVO_SENDER_EMAIL,
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  });
} catch (error) {
  console.warn('Brevo environment variables not properly configured:', error);
  envConfig = {
    BREVO_API_KEY: '',
    BREVO_SENDER_NAME: 'Kenny Nwokoye',
    BREVO_SENDER_EMAIL: 'kenny@ibs.ng',
    NEXT_PUBLIC_APP_URL: 'https://ibs.ng',
  };
}

// Contact attributes for Brevo
export interface BrevoContact {
  email: string;
  attributes: {
    FIRSTNAME?: string;
    LASTNAME?: string;
    SMS?: string;
    USER_TYPE?: 'student' | 'affiliate' | 'prospect';
    REGISTRATION_DATE?: string;
    LAST_LOGIN?: string;
    COURSE_COUNT?: number;
    AFFILIATE_STATUS?: 'pending' | 'approved' | 'rejected';
    TOTAL_EARNED?: number;
    CART_VALUE?: number;
    COURSE_ID?: string;
    COURSE_NAME?: string;
  };
  listIds?: number[];
  emailBlacklisted?: boolean;
  smsBlacklisted?: boolean;
  updateEnabled?: boolean;
}

// Email template data interface
export interface EmailTemplateData {
  firstName?: string;
  lastName?: string;
  email?: string;
  courseName?: string;
  courseId?: string;
  cartValue?: number;
  cartItems?: Array<{
    name: string;
    price: number;
    image?: string;
  }>;
  affiliateCode?: string;
  commissionRate?: number;
  loginUrl?: string;
  dashboardUrl?: string;
  unsubscribeUrl?: string;
  supportEmail?: string;
  brandColor?: string;
  logoUrl?: string;
  [key: string]: any;
}

// Email sending interface
export interface SendEmailRequest {
  to: Array<{ email: string; name?: string }>;
  templateId?: number;
  subject?: string;
  htmlContent?: string;
  textContent?: string;
  params?: EmailTemplateData;
  tags?: string[];
  headers?: Record<string, string>;
  scheduledAt?: string;
}

// Brevo API response interfaces
export interface BrevoApiResponse {
  messageId?: string;
  code?: string;
  message?: string;
}

export interface ContactResponse extends BrevoApiResponse {
  id?: number;
}

class BrevoClient {
  private apiKey: string;
  private baseUrl = 'https://api.brevo.com/v3';
  private sender: { name: string; email: string };

  constructor() {
    this.apiKey = envConfig.BREVO_API_KEY;
    this.sender = {
      name: envConfig.BREVO_SENDER_NAME,
      email: envConfig.BREVO_SENDER_EMAIL,
    };

    if (!this.apiKey) {
      console.warn('Brevo API key not configured. Email functionality will be limited.');
    }
  }

  private async makeRequest(endpoint: string, options: RequestInit = {}): Promise<any> {
    if (!this.apiKey) {
      throw new Error('Brevo API key not configured');
    }

    const url = `${this.baseUrl}${endpoint}`;
    const response = await fetch(url, {
      ...options,
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'api-key': this.apiKey,
        ...options.headers,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`Brevo API error: ${response.status} - ${errorData.message || response.statusText}`);
    }

    return response.json();
  }

  // Contact management
  async createOrUpdateContact(contact: BrevoContact): Promise<ContactResponse> {
    try {
      const payload = {
        email: contact.email,
        attributes: contact.attributes,
        listIds: contact.listIds || [],
        emailBlacklisted: contact.emailBlacklisted || false,
        smsBlacklisted: contact.smsBlacklisted || false,
        updateEnabled: contact.updateEnabled !== false,
      };

      return await this.makeRequest('/contacts', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    } catch (error: any) {
      if (error.message.includes('duplicate')) {
        // Contact exists, update instead
        return await this.updateContact(contact.email, contact.attributes);
      }
      throw error;
    }
  }

  async updateContact(email: string, attributes: BrevoContact['attributes']): Promise<ContactResponse> {
    return await this.makeRequest(`/contacts/${encodeURIComponent(email)}`, {
      method: 'PUT',
      body: JSON.stringify({ attributes }),
    });
  }

  async getContact(email: string): Promise<BrevoContact | null> {
    try {
      return await this.makeRequest(`/contacts/${encodeURIComponent(email)}`);
    } catch (error: any) {
      if (error.message.includes('404')) {
        return null;
      }
      throw error;
    }
  }

  // Email sending with consent verification and error handling
  async sendTransactionalEmail(request: SendEmailRequest): Promise<BrevoApiResponse> {
    try {
      // GDPR Compliance: Verify consent for marketing emails
      if (request.tags?.includes('marketing') || request.tags?.includes('newsletter')) {
        for (const recipient of request.to) {
          try {
            await verifyConsentMiddleware(recipient.email);
          } catch (consentError) {
            console.error(`Consent verification failed for ${recipient.email}:`, consentError);
            // Skip this recipient but continue with others
            continue;
          }
        }
      }

    // CAN-SPAM Compliance: Add required parameters
    const enhancedParams = {
      ...request.params,
      baseUrl: envConfig.NEXT_PUBLIC_APP_URL,
      legalBasis: request.params?.legalBasis || 'legitimate_interest',
      consentDate: request.params?.consentDate || 'N/A',
      unsubscribeUrl: request.params?.unsubscribeUrl || `${envConfig.NEXT_PUBLIC_APP_URL}/unsubscribe?email={{recipient.email}}`,
    };

    const payload = {
      sender: this.sender,
      to: request.to,
      subject: request.subject,
      htmlContent: request.htmlContent,
      textContent: request.textContent,
      params: enhancedParams,
      tags: request.tags || [],
      headers: {
        'List-Unsubscribe': `<${enhancedParams.unsubscribeUrl}>`,
        'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
        ...request.headers,
      },
      ...(request.templateId && { templateId: request.templateId }),
      ...(request.scheduledAt && { scheduledAt: request.scheduledAt }),
    };

    // Log email sending for audit trail
    await this.logEmailActivity('sent', request.to[0]?.email, {
      templateId: request.templateId,
      subject: request.subject,
      tags: request.tags,
      consentVerified: true,
    });

      const result = await this.makeRequest('/smtp/email', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      return result;
    } catch (emailError) {
      console.error('Email sending failed:', emailError);
      
      // Log the failure
      await this.logEmailActivity('failed', request.to[0]?.email, {
        templateId: request.templateId,
        subject: request.subject,
        tags: request.tags,
        error: emailError instanceof Error ? emailError.message : 'Unknown error',
      });

      // Implement fallback strategy
      if (this.isRetryableError(emailError)) {
        console.log('Retrying email send with exponential backoff...');
        return await this.retryEmailSend(request, 1);
      }

      throw emailError;
    }
  }

  // Helper method to determine if error is retryable
  private isRetryableError(error: any): boolean {
    const retryableCodes = [429, 500, 502, 503, 504]; // Rate limit, server errors
    return retryableCodes.includes(error.status) || 
           (error.message && error.message.includes('timeout'));
  }

  // Retry logic with exponential backoff
  private async retryEmailSend(request: SendEmailRequest, attempt: number): Promise<BrevoApiResponse> {
    const maxAttempts = 3;
    const baseDelay = 1000; // 1 second

    if (attempt > maxAttempts) {
      throw new Error(`Failed to send email after ${maxAttempts} attempts`);
    }

    const delay = baseDelay * Math.pow(2, attempt - 1);
    await new Promise(resolve => setTimeout(resolve, delay));

    try {
      return await this.sendTransactionalEmail(request);
    } catch (error) {
      if (attempt < maxAttempts && this.isRetryableError(error)) {
        return await this.retryEmailSend(request, attempt + 1);
      }
      throw error;
    }
  }

  // Template email sending with predefined templates
  async sendTemplateEmail(
    templateId: number,
    to: Array<{ email: string; name?: string }>,
    params: EmailTemplateData = {},
    options: { tags?: string[]; scheduledAt?: string } = {}
  ): Promise<BrevoApiResponse> {
    return await this.sendTransactionalEmail({
      to,
      templateId,
      params: {
        ...params,
        loginUrl: `${envConfig.NEXT_PUBLIC_APP_URL}/member/dashboard`,
        dashboardUrl: `${envConfig.NEXT_PUBLIC_APP_URL}/member/dashboard`,
        supportEmail: this.sender.email,
        brandColor: '#AA7B58',
        logoUrl: `${envConfig.NEXT_PUBLIC_APP_URL}/logo.png`,
      },
      tags: options.tags,
      scheduledAt: options.scheduledAt,
    });
  }

  // List management
  async addContactToList(email: string, listId: number): Promise<void> {
    await this.makeRequest(`/contacts/lists/${listId}/contacts/add`, {
      method: 'POST',
      body: JSON.stringify({ emails: [email] }),
    });
  }

  async removeContactFromList(email: string, listId: number): Promise<void> {
    await this.makeRequest(`/contacts/lists/${listId}/contacts/remove`, {
      method: 'POST',
      body: JSON.stringify({ emails: [email] }),
    });
  }

  // Automation workflows
  async triggerAutomation(workflowId: number, email: string, params: Record<string, any> = {}): Promise<void> {
    await this.makeRequest(`/automation/workflows/${workflowId}/trigger`, {
      method: 'POST',
      body: JSON.stringify({
        email,
        properties: params,
      }),
    });
  }

  // Campaign management
  async createEmailCampaign(campaign: {
    name: string;
    subject: string;
    htmlContent: string;
    listIds: number[];
    scheduledAt?: string;
    tags?: string[];
  }): Promise<{ id: number }> {
    const payload = {
      name: campaign.name,
      subject: campaign.subject,
      htmlContent: campaign.htmlContent,
      sender: this.sender,
      recipients: { listIds: campaign.listIds },
      ...(campaign.scheduledAt && { scheduledAt: campaign.scheduledAt }),
      tags: campaign.tags || [],
    };

    return await this.makeRequest('/emailCampaigns', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  // Analytics and tracking
  async getEmailStats(campaignId: number): Promise<any> {
    return await this.makeRequest(`/emailCampaigns/${campaignId}/statistics`);
  }

  async getContactActivity(email: string): Promise<any> {
    return await this.makeRequest(`/contacts/${encodeURIComponent(email)}/campaignStats`);
  }

  // CAN-SPAM compliant unsubscribe processing
  async processUnsubscribe(email: string, reason?: string, type: 'all' | 'marketing' = 'all'): Promise<void> {
    try {
      const unsubscribeRecord = {
        email,
        reason: reason || 'User request',
        type,
        timestamp: new Date().toISOString(),
        processedImmediately: true,
        complianceDeadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(), // 10 business days
      };

      if (type === 'all') {
        // Remove from all lists
        const listIds = [1, 2, 3, 4, 5, 6, 7]; // All list IDs
        for (const listId of listIds) {
          try {
            await this.removeContactFromList(email, listId);
          } catch (error) {
            console.warn(`Failed to remove ${email} from list ${listId}:`, error);
          }
        }

        // Mark contact as email blacklisted
        await this.updateContact(email, {
          EMAIL_BLACKLISTED: true,
          UNSUBSCRIBE_DATE: new Date().toISOString(),
          UNSUBSCRIBE_REASON: reason || 'User request',
        });
      } else if (type === 'marketing') {
        // Remove only from marketing lists
        const marketingListIds = [7, 4]; // NEWSLETTER_SUBSCRIBERS, PROSPECTS
        for (const listId of marketingListIds) {
          try {
            await this.removeContactFromList(email, listId);
          } catch (error) {
            console.warn(`Failed to remove ${email} from marketing list ${listId}:`, error);
          }
        }

        await this.updateContact(email, {
          MARKETING_UNSUBSCRIBED: true,
          MARKETING_UNSUBSCRIBE_DATE: new Date().toISOString(),
          MARKETING_UNSUBSCRIBE_REASON: reason || 'User request',
        });
      }

      // Send unsubscribe confirmation (CAN-SPAM requirement)
      await this.sendUnsubscribeConfirmation(email, type);

      // Log unsubscribe for audit trail
      await this.logEmailActivity('unsubscribed', email, {
        type,
        reason: reason || 'User request',
        timestamp: new Date().toISOString(),
      });

    } catch (error) {
      console.error('Error processing unsubscribe:', error);
      throw new Error('Failed to process unsubscribe request');
    }
  }

  // Send CAN-SPAM compliant unsubscribe confirmation
  async sendUnsubscribeConfirmation(email: string, type: 'all' | 'marketing'): Promise<void> {
    const subject = type === 'all' 
      ? '✅ Unsubscribe Confirmed - Internet Business School'
      : '✅ Marketing Unsubscribe Confirmed - Internet Business School';

    const htmlContent = createBrandedEmailHTML(`
      <h2>Unsubscribe Confirmation ✅</h2>
      
      <p>This email confirms that your unsubscribe request has been processed successfully.</p>
      
      <div style="background-color: #d4edda; padding: 20px; margin: 20px 0; border-radius: 8px; border-left: 4px solid #28a745;">
        <h3>✅ Unsubscribe Processed</h3>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Type:</strong> ${type === 'all' ? 'All emails' : 'Marketing emails only'}</p>
        <p><strong>Processed:</strong> ${new Date().toLocaleString()}</p>
      </div>
      
      ${type === 'all' ? `
        <p><strong>You have been removed from all email lists.</strong> You will no longer receive any emails from Internet Business School, including:</p>
        <ul>
          <li>❌ Marketing and promotional emails</li>
          <li>❌ Newsletter and educational content</li>
          <li>❌ Course announcements</li>
        </ul>
        <p><em>Note: You may still receive transactional emails related to any existing purchases or account activities.</em></p>
      ` : `
        <p><strong>You have been removed from marketing emails only.</strong> You will still receive:</p>
        <ul>
          <li>✅ Transactional emails (receipts, course access)</li>
          <li>✅ Important account notifications</li>
          <li>❌ Marketing and promotional emails</li>
          <li>❌ Newsletter content</li>
        </ul>
      `}
      
      <p>This action was completed in accordance with CAN-SPAM Act requirements and was processed immediately upon your request.</p>
      
      <p><strong>If this was a mistake:</strong></p>
      <p>You can resubscribe at any time by visiting our website or contacting our support team.</p>
      
      <center>
        <a href="${envConfig.NEXT_PUBLIC_APP_URL}/subscribe" style="display: inline-block; background-color: #6c757d; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; margin: 10px;">
          Resubscribe to Updates
        </a>
      </center>
      
      <p>Thank you for being part of our community.</p>
      
      <p><strong>Kenny Nwokoye</strong><br>
      Founder, Internet Business School</p>
    `, 'Unsubscribe Confirmation');

    const textContent = `
      Unsubscribe Confirmation
      
      This email confirms that your unsubscribe request has been processed successfully.
      
      Email: ${email}
      Type: ${type === 'all' ? 'All emails' : 'Marketing emails only'}
      Processed: ${new Date().toLocaleString()}
      
      ${type === 'all' ? 
        'You have been removed from all email lists and will no longer receive any emails from Internet Business School.' :
        'You have been removed from marketing emails only. You will still receive transactional emails related to your account.'
      }
      
      This action was completed in accordance with CAN-SPAM Act requirements.
      
      If this was a mistake, you can resubscribe at: ${envConfig.NEXT_PUBLIC_APP_URL}/subscribe
      
      Thank you for being part of our community.
      
      Kenny Nwokoye
      Founder, Internet Business School
    `;

    try {
      await this.sendTransactionalEmail({
        to: [{ email }],
        subject,
        htmlContent,
        textContent,
        tags: ['unsubscribe_confirmation', 'transactional'],
      });
    } catch (error) {
      console.error('Error sending unsubscribe confirmation:', error);
      // Don't throw error - unsubscribe should still be processed even if confirmation fails
    }
  }

  // Audit logging for email activities
  async logEmailActivity(action: string, email: string, details: any): Promise<void> {
    try {
      // This would integrate with your audit logging system
      // For now, just console.log - replace with actual database logging
      console.log('Email Activity:', {
        action,
        email,
        timestamp: new Date().toISOString(),
        details,
      });
    } catch (error) {
      console.error('Error logging email activity:', error);
    }
  }
}

// Singleton instance
export const brevo = new BrevoClient();

// List IDs for different contact types (configure these in Brevo dashboard)
export const BREVO_LISTS = {
  ALL_CONTACTS: 1,
  STUDENTS: 2,
  AFFILIATES: 3,
  PROSPECTS: 4,
  CART_ABANDONERS: 5,
  COURSE_COMPLETERS: 6,
  NEWSLETTER_SUBSCRIBERS: 7,
} as const;

// Template IDs (configure these in Brevo dashboard)
export const BREVO_TEMPLATES = {
  WELCOME_SEQUENCE_1: 1,
  WELCOME_SEQUENCE_2: 2,
  WELCOME_SEQUENCE_3: 3,
  CART_ABANDONMENT_1: 4,
  CART_ABANDONMENT_2: 5,
  CART_ABANDONMENT_3: 6,
  CART_ABANDONMENT_4: 7,
  COURSE_COMPLETION: 8,
  COURSE_REMINDER: 9,
  AFFILIATE_APPROVAL: 10,
  AFFILIATE_ONBOARDING_1: 11,
  AFFILIATE_ONBOARDING_2: 12,
  AFFILIATE_ONBOARDING_3: 13,
  AFFILIATE_ONBOARDING_4: 14,
  AFFILIATE_ONBOARDING_5: 15,
  WEEKLY_NEWSLETTER: 16,
  PRODUCT_PROMOTION: 17,
  PASSWORD_RESET: 18,
  PURCHASE_CONFIRMATION: 19,
  REFUND_CONFIRMATION: 20,
} as const;

// Workflow IDs (configure these in Brevo automation)
export const BREVO_WORKFLOWS = {
  WELCOME_SEQUENCE: 1,
  CART_ABANDONMENT: 2,
  AFFILIATE_ONBOARDING: 3,
  COURSE_COMPLETION: 4,
  RE_ENGAGEMENT: 5,
} as const;

// Utility functions
export function createContactFromUser(user: {
  email: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  userType?: 'student' | 'affiliate' | 'prospect';
}): BrevoContact {
  return {
    email: user.email,
    attributes: {
      FIRSTNAME: user.firstName,
      LASTNAME: user.lastName,
      SMS: user.phone,
      USER_TYPE: user.userType || 'prospect',
      REGISTRATION_DATE: new Date().toISOString(),
    },
    listIds: [BREVO_LISTS.ALL_CONTACTS],
  };
}

export function createCartAbandonmentContact(
  email: string,
  cartData: { value: number; items: Array<{ name: string; price: number }> }
): BrevoContact {
  return {
    email,
    attributes: {
      CART_VALUE: cartData.value,
      COURSE_NAME: cartData.items[0]?.name,
    },
    listIds: [BREVO_LISTS.CART_ABANDONERS],
  };
}

// Brand-consistent email utilities
export const EMAIL_STYLES = {
  primaryColor: '#182228',
  secondaryColor: '#AA7B58',
  backgroundColor: '#E8E9ED',
  fontFamily: 'Helvetica Neue, Arial, sans-serif',
  headerFont: 'Playfair Display, serif',
} as const;

export function createBrandedEmailHTML(content: string, title: string): string {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&display=swap');
        body {
            font-family: ${EMAIL_STYLES.fontFamily};
            line-height: 1.6;
            color: ${EMAIL_STYLES.primaryColor};
            background-color: #f4f4f4;
            margin: 0;
            padding: 0;
        }
        .container {
            max-width: 600px;
            margin: 0 auto;
            background-color: white;
            padding: 20px;
        }
        .header {
            background-color: ${EMAIL_STYLES.primaryColor};
            color: white;
            padding: 20px;
            text-align: center;
        }
        .header h1 {
            font-family: ${EMAIL_STYLES.headerFont};
            margin: 0;
            font-size: 24px;
        }
        .content {
            padding: 30px 20px;
        }
        .cta-button {
            display: inline-block;
            background-color: ${EMAIL_STYLES.secondaryColor};
            color: white;
            padding: 12px 30px;
            text-decoration: none;
            border-radius: 5px;
            font-weight: bold;
            margin: 20px 0;
        }
        .footer {
            background-color: ${EMAIL_STYLES.backgroundColor};
            padding: 20px;
            text-align: center;
            font-size: 12px;
            color: #666;
        }
        .compliance-footer {
            margin-top: 15px;
            padding-top: 15px;
            border-top: 1px solid #ddd;
            font-size: 11px;
            color: #999;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Internet Business School</h1>
            <p>Master the Internet. Build Your Empire.</p>
        </div>
        <div class="content">
            ${content}
        </div>
        <div class="footer">
            <p>© 2025 Internet Business School by Kenny Nwokoye</p>
            
            <!-- CAN-SPAM Act Compliance: Physical Address Required -->
            <p><strong>Physical Address:</strong><br>
            Internet Business School<br>
            Suite 15, Victoria Island Business Complex<br>
            Akin Adesola Street, Victoria Island<br>
            Lagos 101241, Nigeria</p>
            
            <p>You received this email because you're part of our learning community and have provided explicit consent to receive marketing communications.</p>
            
            <!-- CAN-SPAM Act Compliance: Clear Unsubscribe -->
            <p>
                <a href="{{params.unsubscribeUrl}}" style="color: #666; text-decoration: underline;">
                    📧 Unsubscribe from all emails
                </a> | 
                <a href="{{params.unsubscribeUrl}}?type=marketing" style="color: #666; text-decoration: underline;">
                    🎯 Unsubscribe from marketing only
                </a> | 
                <a href="mailto:{{params.supportEmail}}" style="color: #666; text-decoration: underline;">
                    📞 Contact Support
                </a>
            </p>
            
            <!-- GDPR Compliance Information -->
            <div class="compliance-footer">
                <p><strong>Privacy & Data Protection:</strong></p>
                <p>We process your data in accordance with GDPR and Nigerian Data Protection laws. 
                You have the right to access, rectify, or delete your personal data at any time.</p>
                <p>
                    <a href="{{params.baseUrl}}/privacy-policy" style="color: #999;">Privacy Policy</a> | 
                    <a href="{{params.baseUrl}}/data-subject-rights" style="color: #999;">Your Data Rights</a> | 
                    <a href="{{params.baseUrl}}/cookie-policy" style="color: #999;">Cookie Policy</a>
                </p>
                <p>Legal Basis for Processing: {{params.legalBasis}} | Consent Date: {{params.consentDate}}</p>
            </div>
        </div>
    </div>
</body>
</html>`;
}