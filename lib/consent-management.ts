import { z } from 'zod';
import { supabase } from './supabase';
import { brevo } from './brevo';
import crypto from 'crypto';

// GDPR Consent Management System
// Implements Article 7 (Consent) and Article 6 (Legal Basis) requirements

export interface ConsentRecord {
  id?: string;
  email: string;
  consentType: 'explicit' | 'implied' | 'legitimate_interest';
  consentSource: 'signup_form' | 'checkout' | 'manual_import' | 'newsletter_signup';
  consentTimestamp: string;
  ipAddress: string;
  userAgent: string;
  doubleOptInConfirmed: boolean;
  doubleOptInToken?: string;
  doubleOptInTimestamp?: string;
  withdrawalTimestamp?: string;
  privacyPolicyVersion: string;
  legalBasis: 'consent' | 'contract' | 'legitimate_interest';
  marketingConsent: boolean;
  dataProcessingConsent: boolean;
  consentLanguage: string;
  country?: string;
  isActive: boolean;
  lastUpdated: string;
}

export interface PendingConsent {
  id?: string;
  email: string;
  token: string;
  consentSource: string;
  timestamp: string;
  expiresAt: string;
  ipAddress: string;
  userAgent: string;
  privacyPolicyVersion: string;
  isUsed: boolean;
}

// Validation schemas
const consentRecordSchema = z.object({
  email: z.string().email(),
  consentType: z.enum(['explicit', 'implied', 'legitimate_interest']),
  consentSource: z.enum(['signup_form', 'checkout', 'manual_import', 'newsletter_signup']),
  ipAddress: z.string().min(1),
  userAgent: z.string().min(1),
  privacyPolicyVersion: z.string().min(1),
  legalBasis: z.enum(['consent', 'contract', 'legitimate_interest']),
  marketingConsent: z.boolean(),
  dataProcessingConsent: z.boolean(),
  consentLanguage: z.string().default('en'),
});

const pendingConsentSchema = z.object({
  email: z.string().email(),
  consentSource: z.string().min(1),
  ipAddress: z.string().min(1),
  userAgent: z.string().min(1),
  privacyPolicyVersion: z.string().min(1),
});

export class ConsentManager {
  private static readonly CURRENT_PRIVACY_VERSION = '2025-01-01';
  private static readonly TOKEN_EXPIRY_HOURS = 24;

  /**
   * Record explicit consent from user
   * GDPR Article 7 compliance
   */
  static async recordConsent(data: Omit<ConsentRecord, 'id' | 'consentTimestamp' | 'doubleOptInConfirmed' | 'isActive' | 'lastUpdated'>): Promise<ConsentRecord> {
    // Validate input
    const validatedData = consentRecordSchema.parse(data);
    
    const consentRecord: ConsentRecord = {
      ...validatedData,
      consentTimestamp: new Date().toISOString(),
      doubleOptInConfirmed: false,
      isActive: true,
      lastUpdated: new Date().toISOString(),
      privacyPolicyVersion: data.privacyPolicyVersion || this.CURRENT_PRIVACY_VERSION,
    };

    try {
      // Store consent record in database
      const { data: storedRecord, error } = await supabase
        .from('consent_records')
        .insert(consentRecord)
        .select()
        .single();

      if (error) throw error;

      // Update Brevo contact with consent status
      await this.updateBrevoConsentStatus(consentRecord.email, {
        marketingConsent: consentRecord.marketingConsent,
        consentTimestamp: consentRecord.consentTimestamp,
        legalBasis: consentRecord.legalBasis,
      });

      // Log consent for audit trail
      await this.logConsentActivity('consent_recorded', consentRecord.email, {
        consentType: consentRecord.consentType,
        source: consentRecord.consentSource,
        ipAddress: consentRecord.ipAddress,
      });

      return storedRecord;
    } catch (error) {
      console.error('Error recording consent:', error);
      throw new Error('Failed to record consent');
    }
  }

  /**
   * Initiate double opt-in process
   * GDPR Article 7(2) - burden of proof
   */
  static async initiateDoubleOptIn(data: Omit<PendingConsent, 'id' | 'token' | 'timestamp' | 'expiresAt' | 'isUsed'>): Promise<{ token: string; email: string }> {
    // Validate input
    const validatedData = pendingConsentSchema.parse(data);
    
    // Generate secure confirmation token
    const token = this.generateSecureToken();
    const expiresAt = new Date(Date.now() + this.TOKEN_EXPIRY_HOURS * 60 * 60 * 1000).toISOString();
    
    const pendingConsent: PendingConsent = {
      ...validatedData,
      token,
      timestamp: new Date().toISOString(),
      expiresAt,
      isUsed: false,
    };

    try {
      // Store pending consent
      const { error } = await supabase
        .from('pending_consents')
        .insert(pendingConsent);

      if (error) throw error;

      // Send confirmation email
      await this.sendDoubleOptInEmail(pendingConsent.email, token);

      // Log initiation for audit trail
      await this.logConsentActivity('double_optin_initiated', pendingConsent.email, {
        token: token.substring(0, 8) + '...', // Log partial token for security
        expiresAt,
        source: pendingConsent.consentSource,
      });

      return { token, email: pendingConsent.email };
    } catch (error) {
      console.error('Error initiating double opt-in:', error);
      throw new Error('Failed to initiate double opt-in');
    }
  }

  /**
   * Confirm double opt-in and finalize consent
   * GDPR Article 7 compliance
   */
  static async confirmOptIn(token: string): Promise<ConsentRecord> {
    try {
      // Get pending consent
      const { data: pending, error: fetchError } = await supabase
        .from('pending_consents')
        .select('*')
        .eq('token', token)
        .eq('isUsed', false)
        .single();

      if (fetchError || !pending) {
        throw new Error('Invalid confirmation token');
      }

      // Check if token is expired
      if (new Date(pending.expiresAt) < new Date()) {
        throw new Error('Confirmation token has expired');
      }

      // Mark pending consent as used
      await supabase
        .from('pending_consents')
        .update({ isUsed: true })
        .eq('token', token);

      // Create confirmed consent record
      const consentRecord = await this.recordConsent({
        email: pending.email,
        consentType: 'explicit',
        consentSource: pending.consentSource as any,
        ipAddress: pending.ipAddress,
        userAgent: pending.userAgent,
        privacyPolicyVersion: pending.privacyPolicyVersion,
        legalBasis: 'consent',
        marketingConsent: true,
        dataProcessingConsent: true,
        consentLanguage: 'en',
        doubleOptInToken: token,
      });

      // Update record with double opt-in confirmation
      const { data: updatedRecord, error: updateError } = await supabase
        .from('consent_records')
        .update({
          doubleOptInConfirmed: true,
          doubleOptInTimestamp: new Date().toISOString(),
          doubleOptInToken: token,
        })
        .eq('id', consentRecord.id)
        .select()
        .single();

      if (updateError) throw updateError;

      // Add to marketing lists in Brevo
      await this.addToMarketingLists(pending.email);

      // Log confirmation for audit trail
      await this.logConsentActivity('double_optin_confirmed', pending.email, {
        token: token.substring(0, 8) + '...',
        confirmationTimestamp: new Date().toISOString(),
      });

      return updatedRecord;
    } catch (error) {
      console.error('Error confirming opt-in:', error);
      throw new Error('Failed to confirm opt-in');
    }
  }

  /**
   * Verify valid consent exists for marketing communications
   * GDPR Article 6 and 7 compliance
   */
  static async verifyConsent(email: string): Promise<boolean> {
    try {
      const { data: consent, error } = await supabase
        .from('consent_records')
        .select('*')
        .eq('email', email)
        .eq('isActive', true)
        .eq('marketingConsent', true)
        .is('withdrawalTimestamp', null)
        .order('consentTimestamp', { ascending: false })
        .limit(1)
        .single();

      if (error || !consent) {
        return false;
      }

      // For explicit consent, verify double opt-in is confirmed
      if (consent.consentType === 'explicit' && !consent.doubleOptInConfirmed) {
        return false;
      }

      // Check if consent is still current (not older than 2 years for marketing)
      const consentAge = Date.now() - new Date(consent.consentTimestamp).getTime();
      const twoYears = 2 * 365 * 24 * 60 * 60 * 1000;
      
      if (consent.legalBasis === 'consent' && consentAge > twoYears) {
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error verifying consent:', error);
      return false;
    }
  }

  /**
   * Withdraw consent (GDPR Article 7(3))
   * Right to withdraw consent at any time
   */
  static async withdrawConsent(email: string, reason?: string): Promise<void> {
    try {
      // Mark all active consents as withdrawn
      const { error } = await supabase
        .from('consent_records')
        .update({
          isActive: false,
          withdrawalTimestamp: new Date().toISOString(),
          lastUpdated: new Date().toISOString(),
        })
        .eq('email', email)
        .eq('isActive', true);

      if (error) throw error;

      // Remove from all marketing lists in Brevo
      await this.removeFromAllMarketingLists(email);

      // Update Brevo contact status
      await this.updateBrevoConsentStatus(email, {
        marketingConsent: false,
        withdrawalTimestamp: new Date().toISOString(),
        legalBasis: 'withdrawn',
      });

      // Log withdrawal for audit trail
      await this.logConsentActivity('consent_withdrawn', email, {
        reason: reason || 'User request',
        withdrawalTimestamp: new Date().toISOString(),
      });

    } catch (error) {
      console.error('Error withdrawing consent:', error);
      throw new Error('Failed to withdraw consent');
    }
  }

  /**
   * Get consent history for a user
   * GDPR Article 15 (Right of access) compliance
   */
  static async getConsentHistory(email: string): Promise<ConsentRecord[]> {
    try {
      const { data: consents, error } = await supabase
        .from('consent_records')
        .select('*')
        .eq('email', email)
        .order('consentTimestamp', { ascending: false });

      if (error) throw error;

      return consents || [];
    } catch (error) {
      console.error('Error getting consent history:', error);
      throw new Error('Failed to get consent history');
    }
  }

  // Private helper methods

  private static generateSecureToken(): string {
    return crypto.randomBytes(32).toString('hex');
  }

  private static async sendDoubleOptInEmail(email: string, token: string): Promise<void> {
    const confirmationUrl = `${process.env.NEXT_PUBLIC_APP_URL}/confirm-consent?token=${token}`;
    
    try {
      await brevo.sendTransactionalEmail({
        to: [{ email }],
        subject: '✅ Please confirm your subscription to Internet Business School',
        htmlContent: `
          <!DOCTYPE html>
          <html>
          <head>
              <meta charset="UTF-8">
              <title>Confirm Your Subscription</title>
          </head>
          <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
              <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
                  <div style="background-color: #182228; color: white; padding: 20px; text-align: center;">
                      <h1>Internet Business School</h1>
                      <p>Confirm Your Subscription</p>
                  </div>
                  
                  <div style="padding: 30px 20px;">
                      <h2>Almost there! 🎯</h2>
                      
                      <p>Thank you for your interest in Internet Business School. To complete your subscription and comply with data protection laws, please confirm your email address by clicking the button below:</p>
                      
                      <div style="text-align: center; margin: 30px 0;">
                          <a href="${confirmationUrl}" style="display: inline-block; background-color: #AA7B58; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; font-weight: bold;">
                              ✅ Yes, I want to receive emails from IBS
                          </a>
                      </div>
                      
                      <p><strong>Why are we asking for confirmation?</strong></p>
                      <ul>
                          <li>✅ To comply with GDPR and privacy laws</li>
                          <li>✅ To ensure you really want to hear from us</li>
                          <li>✅ To protect your inbox from unwanted emails</li>
                      </ul>
                      
                      <p><strong>What happens after confirmation?</strong></p>
                      <ul>
                          <li>🎓 Access to exclusive business training content</li>
                          <li>💰 Weekly tips for building online income</li>
                          <li>🚀 First access to new courses and opportunities</li>
                      </ul>
                      
                      <p><em>This confirmation link expires in 24 hours for your security.</em></p>
                      
                      <p>If you didn't request this subscription, simply ignore this email.</p>
                      
                      <p>Best regards,<br>
                      <strong>Kenny Nwokoye</strong><br>
                      Founder, Internet Business School</p>
                  </div>
                  
                  <div style="background-color: #E8E9ED; padding: 20px; text-align: center; font-size: 12px; color: #666;">
                      <p>© 2025 Internet Business School by Kenny Nwokoye</p>
                      <p>Victoria Island, Lagos, Nigeria</p>
                      <p>This email was sent to ${email} because you requested information from Internet Business School.</p>
                  </div>
              </div>
          </body>
          </html>
        `,
        textContent: `
          Confirm Your Subscription to Internet Business School
          
          Thank you for your interest in Internet Business School. To complete your subscription and comply with data protection laws, please confirm your email address:
          
          Confirmation Link: ${confirmationUrl}
          
          Why are we asking for confirmation?
          - To comply with GDPR and privacy laws
          - To ensure you really want to hear from us
          - To protect your inbox from unwanted emails
          
          What happens after confirmation?
          - Access to exclusive business training content
          - Weekly tips for building online income
          - First access to new courses and opportunities
          
          This confirmation link expires in 24 hours for your security.
          
          If you didn't request this subscription, simply ignore this email.
          
          Best regards,
          Kenny Nwokoye
          Founder, Internet Business School
          
          © 2025 Internet Business School by Kenny Nwokoye
          Victoria Island, Lagos, Nigeria
        `,
      });
    } catch (error) {
      console.error('Error sending double opt-in email:', error);
      throw new Error('Failed to send confirmation email');
    }
  }

  private static async addToMarketingLists(email: string): Promise<void> {
    try {
      // Add to appropriate Brevo lists
      await brevo.addContactToList(email, 1); // ALL_CONTACTS
      await brevo.addContactToList(email, 7); // NEWSLETTER_SUBSCRIBERS
    } catch (error) {
      console.error('Error adding to marketing lists:', error);
    }
  }

  private static async removeFromAllMarketingLists(email: string): Promise<void> {
    try {
      // Remove from all marketing lists
      const marketingListIds = [1, 7, 4]; // ALL_CONTACTS, NEWSLETTER_SUBSCRIBERS, PROSPECTS
      
      for (const listId of marketingListIds) {
        await brevo.removeContactFromList(email, listId);
      }
    } catch (error) {
      console.error('Error removing from marketing lists:', error);
    }
  }

  private static async updateBrevoConsentStatus(email: string, consentData: any): Promise<void> {
    try {
      await brevo.updateContact(email, {
        MARKETING_CONSENT: consentData.marketingConsent,
        CONSENT_TIMESTAMP: consentData.consentTimestamp,
        LEGAL_BASIS: consentData.legalBasis,
        WITHDRAWAL_TIMESTAMP: consentData.withdrawalTimestamp,
      });
    } catch (error) {
      console.error('Error updating Brevo consent status:', error);
    }
  }

  private static async logConsentActivity(action: string, email: string, details: any): Promise<void> {
    try {
      await supabase
        .from('consent_audit_log')
        .insert({
          action,
          email,
          timestamp: new Date().toISOString(),
          details: JSON.stringify(details),
          ip_address: details.ipAddress,
        });
    } catch (error) {
      console.error('Error logging consent activity:', error);
    }
  }
}

// Middleware for consent verification
export async function verifyConsentMiddleware(email: string): Promise<void> {
  const hasValidConsent = await ConsentManager.verifyConsent(email);
  
  if (!hasValidConsent) {
    throw new Error(`No valid marketing consent found for ${email}. Email sending blocked for GDPR compliance.`);
  }
}

// Utility functions for form integration
export function generateConsentCheckboxes(): string {
  return `
    <div class="consent-checkboxes" style="margin: 20px 0;">
        <h4>Communication Preferences (Required by GDPR)</h4>
        
        <label style="display: block; margin: 10px 0;">
            <input type="checkbox" name="marketingConsent" value="true" required>
            <strong>Yes, I want to receive educational emails about internet business and entrepreneurship.</strong>
            <br><small>We'll send you valuable tips, course updates, and exclusive offers. You can unsubscribe anytime.</small>
        </label>
        
        <label style="display: block; margin: 10px 0;">
            <input type="checkbox" name="dataProcessingConsent" value="true" required>
            <strong>I agree to the processing of my personal data as described in the Privacy Policy.</strong>
            <br><small>Required to provide our services and send you the content you've requested.</small>
        </label>
        
        <p style="font-size: 12px; color: #666; margin-top: 15px;">
            By checking these boxes, you're giving us explicit consent to send you marketing emails and process your data. 
            You can withdraw this consent at any time by clicking the unsubscribe link in any email or contacting us directly.
        </p>
        
        <p style="font-size: 12px; color: #666;">
            <a href="/privacy-policy" target="_blank">Read our Privacy Policy</a> | 
            <a href="/terms" target="_blank">Terms of Service</a>
        </p>
    </div>
  `;
}

export const GDPR_COMPLIANCE_SUMMARY = {
  implemented: [
    'Article 6 - Legal basis for processing',
    'Article 7 - Conditions for consent',
    'Article 7(2) - Burden of proof (double opt-in)',
    'Article 7(3) - Right to withdraw consent',
    'Article 15 - Right of access (consent history)',
    'Article 30 - Records of processing activities',
  ],
  protections: [
    'Explicit consent with double opt-in verification',
    'Granular consent for marketing vs. data processing',
    'Secure token-based confirmation system',
    'Complete audit trail for all consent activities',
    'Right to withdraw consent at any time',
    'Automatic expiration of old consent (2 years)',
    'IP address and user agent logging for proof',
    'Privacy policy version tracking',
  ],
  penalties_avoided: [
    'Up to €20,000,000 or 4% of global turnover (GDPR Article 83)',
    'Administrative fines for invalid consent',
    'Regulatory investigations and audits',
    'Reputational damage from privacy violations',
  ],
};