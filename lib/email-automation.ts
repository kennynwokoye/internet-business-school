import { brevo, EmailTemplateData, BREVO_LISTS, BREVO_WORKFLOWS } from './brevo';
import { getTemplateById, personalizeEmailContent } from './email-templates';

// Email automation service class
export class EmailAutomationService {
  // User registration automation
  static async onUserRegistration(user: {
    email: string;
    firstName?: string;
    lastName?: string;
    phone?: string;
    userType?: 'student' | 'affiliate' | 'prospect';
  }) {
    try {
      // Create contact in Brevo
      await brevo.createOrUpdateContact({
        email: user.email,
        attributes: {
          FIRSTNAME: user.firstName,
          LASTNAME: user.lastName,
          SMS: user.phone,
          USER_TYPE: user.userType || 'prospect',
          REGISTRATION_DATE: new Date().toISOString(),
        },
        listIds: [BREVO_LISTS.ALL_CONTACTS],
      });

      // Trigger welcome sequence
      const response = await fetch('/api/email/workflows', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'welcome_sequence',
          user,
          delay: 5, // 5 minutes delay
        }),
      });

      return await response.json();
    } catch (error) {
      console.error('User registration automation error:', error);
      throw error;
    }
  }

  // Cart abandonment automation
  static async onCartAbandonment(
    email: string,
    cartData: {
      value: number;
      items: Array<{
        name: string;
        price: number;
        courseId?: string;
      }>;
    },
    userInfo?: { firstName?: string }
  ) {
    try {
      const response = await fetch('/api/email/workflows', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'cart_abandonment',
          user: {
            email,
            firstName: userInfo?.firstName,
          },
          cart: cartData,
          delay: 60, // 1 hour delay
        }),
      });

      return await response.json();
    } catch (error) {
      console.error('Cart abandonment automation error:', error);
      throw error;
    }
  }

  // Purchase completion automation
  static async onPurchaseCompletion(
    email: string,
    purchaseData: {
      courseId: string;
      courseName: string;
      amount: number;
      transactionId: string;
    },
    userInfo?: { firstName?: string }
  ) {
    try {
      // Update contact with purchase info
      await brevo.updateContact(email, {
        LAST_PURCHASE_DATE: new Date().toISOString(),
        LAST_PURCHASED_COURSE: purchaseData.courseName,
        TOTAL_SPENT: purchaseData.amount,
        USER_TYPE: 'student',
      });

      // Add to students list
      await brevo.addContactToList(email, BREVO_LISTS.STUDENTS);

      // Remove from cart abandoners if they were there
      try {
        await brevo.removeContactFromList(email, BREVO_LISTS.CART_ABANDONERS);
      } catch (error) {
        // Ignore if not in list
      }

      // Send purchase confirmation email
      const response = await fetch('/api/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'template',
          templateId: 'purchase-confirmation',
          to: [{ email, name: userInfo?.firstName }],
          data: {
            firstName: userInfo?.firstName,
            courseName: purchaseData.courseName,
            courseId: purchaseData.courseId,
            amount: purchaseData.amount,
            transactionId: purchaseData.transactionId,
            accessUrl: `/courses/${purchaseData.courseId}`,
          },
          tags: ['purchase', 'confirmation', 'transactional'],
        }),
      });

      return await response.json();
    } catch (error) {
      console.error('Purchase completion automation error:', error);
      throw error;
    }
  }

  // Course completion automation
  static async onCourseCompletion(
    email: string,
    courseData: {
      id: string;
      name: string;
      completionPercentage: number;
    },
    userInfo?: { firstName?: string }
  ) {
    try {
      const response = await fetch('/api/email/workflows', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'course_completion',
          user: {
            email,
            firstName: userInfo?.firstName,
          },
          course: {
            id: courseData.id,
            name: courseData.name,
            completionDate: new Date().toISOString(),
          },
        }),
      });

      return await response.json();
    } catch (error) {
      console.error('Course completion automation error:', error);
      throw error;
    }
  }

  // Affiliate application automation
  static async onAffiliateApplication(
    email: string,
    applicationData: {
      firstName?: string;
      lastName?: string;
      status: 'pending' | 'approved' | 'rejected';
      affiliateCode?: string;
      commissionRate?: number;
    }
  ) {
    try {
      const response = await fetch('/api/email/workflows', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'affiliate_onboarding',
          user: {
            email,
            firstName: applicationData.firstName,
            lastName: applicationData.lastName,
          },
          affiliate: {
            code: applicationData.affiliateCode || '',
            commissionRate: applicationData.commissionRate || 30,
            status: applicationData.status,
          },
        }),
      });

      return await response.json();
    } catch (error) {
      console.error('Affiliate application automation error:', error);
      throw error;
    }
  }

  // Re-engagement automation
  static async triggerReEngagement(
    email: string,
    activityData: {
      lastActivity: string;
      courseProgress?: number;
      firstName?: string;
    }
  ) {
    try {
      const response = await fetch('/api/email/workflows', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 're_engagement',
          user: {
            email,
            firstName: activityData.firstName,
          },
          lastActivity: activityData.lastActivity,
          courseProgress: activityData.courseProgress,
        }),
      });

      return await response.json();
    } catch (error) {
      console.error('Re-engagement automation error:', error);
      throw error;
    }
  }

  // Newsletter subscription
  static async subscribeToNewsletter(
    email: string,
    preferences: {
      firstName?: string;
      interests?: string[];
      frequency?: 'weekly' | 'biweekly' | 'monthly';
    }
  ) {
    try {
      // Update contact preferences
      await brevo.createOrUpdateContact({
        email,
        attributes: {
          FIRSTNAME: preferences.firstName,
          NEWSLETTER_FREQUENCY: preferences.frequency || 'weekly',
          INTERESTS: preferences.interests?.join(','),
          NEWSLETTER_SUBSCRIBED: 'yes',
          SUBSCRIPTION_DATE: new Date().toISOString(),
        },
        listIds: [BREVO_LISTS.ALL_CONTACTS, BREVO_LISTS.NEWSLETTER_SUBSCRIBERS],
      });

      return { success: true, email, subscribed: true };
    } catch (error) {
      console.error('Newsletter subscription error:', error);
      throw error;
    }
  }

  // Unsubscribe from all emails
  static async unsubscribeUser(email: string, reason?: string) {
    try {
      // Update contact to mark as unsubscribed
      await brevo.updateContact(email, {
        UNSUBSCRIBED: 'yes',
        UNSUBSCRIBE_DATE: new Date().toISOString(),
        UNSUBSCRIBE_REASON: reason || 'user_request',
      });

      // Remove from all marketing lists but keep in transactional
      const marketingLists = [
        BREVO_LISTS.NEWSLETTER_SUBSCRIBERS,
        BREVO_LISTS.CART_ABANDONERS,
        BREVO_LISTS.PROSPECTS,
      ];

      for (const listId of marketingLists) {
        try {
          await brevo.removeContactFromList(email, listId);
        } catch (error) {
          // Ignore if not in list
        }
      }

      return { success: true, email, unsubscribed: true };
    } catch (error) {
      console.error('Unsubscribe error:', error);
      throw error;
    }
  }

  // Send weekly newsletter
  static async sendWeeklyNewsletter(
    content: {
      subject: string;
      weeklyTopic: string;
      strategyContent: string;
      successStory: string;
      hotTopic: string;
      actionItem: string;
    }
  ) {
    try {
      // Get newsletter template
      const template = getTemplateById('weekly-newsletter');
      if (!template) {
        throw new Error('Weekly newsletter template not found');
      }

      // Create campaign for newsletter subscribers
      const campaign = await brevo.createEmailCampaign({
        name: `Weekly Newsletter - ${content.weeklyTopic}`,
        subject: content.subject,
        htmlContent: personalizeEmailContent(template, content).htmlContent,
        listIds: [BREVO_LISTS.NEWSLETTER_SUBSCRIBERS],
        tags: ['newsletter', 'weekly', 'marketing'],
      });

      return { success: true, campaignId: campaign.id };
    } catch (error) {
      console.error('Weekly newsletter error:', error);
      throw error;
    }
  }

  // Send promotional campaign
  static async sendPromotionalCampaign(
    campaignData: {
      name: string;
      subject: string;
      content: string;
      targetLists: number[];
      scheduledAt?: string;
      tags?: string[];
    }
  ) {
    try {
      const campaign = await brevo.createEmailCampaign({
        name: campaignData.name,
        subject: campaignData.subject,
        htmlContent: campaignData.content,
        listIds: campaignData.targetLists,
        scheduledAt: campaignData.scheduledAt,
        tags: campaignData.tags || ['promotional'],
      });

      return { success: true, campaignId: campaign.id };
    } catch (error) {
      console.error('Promotional campaign error:', error);
      throw error;
    }
  }

  // Get email analytics
  static async getEmailAnalytics(email: string) {
    try {
      const contact = await brevo.getContact(email);
      const activity = await brevo.getContactActivity(email);

      return {
        contact,
        activity,
        engagement: {
          totalEmailsSent: activity?.campaigns?.length || 0,
          totalOpens: activity?.opens || 0,
          totalClicks: activity?.clicks || 0,
          lastActivity: contact?.attributes?.LAST_ACTIVITY,
          subscriptionStatus: contact?.attributes?.UNSUBSCRIBED === 'yes' ? 'unsubscribed' : 'subscribed',
        },
      };
    } catch (error) {
      console.error('Email analytics error:', error);
      throw error;
    }
  }

  // Batch operations for multiple users
  static async batchUpdateContacts(
    contacts: Array<{
      email: string;
      attributes: Record<string, any>;
      listIds?: number[];
    }>
  ) {
    try {
      const results = await Promise.allSettled(
        contacts.map(contact =>
          brevo.createOrUpdateContact({
            email: contact.email,
            attributes: contact.attributes,
            listIds: contact.listIds,
          })
        )
      );

      const successful = results.filter(r => r.status === 'fulfilled').length;
      const failed = results.filter(r => r.status === 'rejected').length;

      return {
        success: true,
        processed: contacts.length,
        successful,
        failed,
        results,
      };
    } catch (error) {
      console.error('Batch update error:', error);
      throw error;
    }
  }
}

// Integration hooks for existing systems
export const emailIntegrationHooks = {
  // Supabase auth integration
  onUserSignUp: async (user: any) => {
    await EmailAutomationService.onUserRegistration({
      email: user.email,
      firstName: user.user_metadata?.firstName,
      lastName: user.user_metadata?.lastName,
      userType: 'prospect',
    });
  },

  // Cart integration
  onCartAbandoned: async (cartData: any) => {
    await EmailAutomationService.onCartAbandonment(
      cartData.email,
      {
        value: cartData.total,
        items: cartData.items,
      },
      { firstName: cartData.firstName }
    );
  },

  // Payment integration
  onPaymentSuccess: async (paymentData: any) => {
    await EmailAutomationService.onPurchaseCompletion(
      paymentData.email,
      {
        courseId: paymentData.courseId,
        courseName: paymentData.courseName,
        amount: paymentData.amount,
        transactionId: paymentData.transactionId,
      },
      { firstName: paymentData.firstName }
    );
  },

  // Course progress integration
  onCourseCompleted: async (progressData: any) => {
    await EmailAutomationService.onCourseCompletion(
      progressData.email,
      {
        id: progressData.courseId,
        name: progressData.courseName,
        completionPercentage: 100,
      },
      { firstName: progressData.firstName }
    );
  },

  // Affiliate integration
  onAffiliateStatusChange: async (affiliateData: any) => {
    await EmailAutomationService.onAffiliateApplication(
      affiliateData.email,
      {
        firstName: affiliateData.firstName,
        lastName: affiliateData.lastName,
        status: affiliateData.status,
        affiliateCode: affiliateData.code,
        commissionRate: affiliateData.commissionRate,
      }
    );
  },
};

// Scheduled automation tasks (to be run via cron jobs)
export const scheduledAutomations = {
  // Daily re-engagement check
  dailyReEngagement: async () => {
    // Implementation would query database for inactive users
    // and trigger re-engagement emails
    console.log('Running daily re-engagement automation...');
  },

  // Weekly newsletter
  weeklyNewsletter: async () => {
    // Implementation would prepare and send weekly newsletter
    console.log('Sending weekly newsletter...');
  },

  // Monthly analytics report
  monthlyAnalytics: async () => {
    // Implementation would generate and send analytics reports
    console.log('Generating monthly analytics...');
  },
};

export default EmailAutomationService;