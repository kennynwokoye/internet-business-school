import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { EmailAutomationService } from '@/lib/email-automation';

// Automation trigger schemas
const automationSchema = z.discriminatedUnion('trigger', [
  z.object({
    trigger: z.literal('user_registration'),
    data: z.object({
      email: z.string().email(),
      firstName: z.string().optional(),
      lastName: z.string().optional(),
      phone: z.string().optional(),
      userType: z.enum(['student', 'affiliate', 'prospect']).optional(),
    }),
  }),
  z.object({
    trigger: z.literal('cart_abandonment'),
    data: z.object({
      email: z.string().email(),
      firstName: z.string().optional(),
      cart: z.object({
        value: z.number(),
        items: z.array(z.object({
          name: z.string(),
          price: z.number(),
          courseId: z.string().optional(),
        })),
      }),
    }),
  }),
  z.object({
    trigger: z.literal('purchase_completion'),
    data: z.object({
      email: z.string().email(),
      firstName: z.string().optional(),
      purchase: z.object({
        courseId: z.string(),
        courseName: z.string(),
        amount: z.number(),
        transactionId: z.string(),
      }),
    }),
  }),
  z.object({
    trigger: z.literal('course_completion'),
    data: z.object({
      email: z.string().email(),
      firstName: z.string().optional(),
      course: z.object({
        id: z.string(),
        name: z.string(),
        completionPercentage: z.number(),
      }),
    }),
  }),
  z.object({
    trigger: z.literal('affiliate_application'),
    data: z.object({
      email: z.string().email(),
      firstName: z.string().optional(),
      lastName: z.string().optional(),
      status: z.enum(['pending', 'approved', 'rejected']),
      affiliateCode: z.string().optional(),
      commissionRate: z.number().optional(),
    }),
  }),
  z.object({
    trigger: z.literal('newsletter_subscription'),
    data: z.object({
      email: z.string().email(),
      firstName: z.string().optional(),
      interests: z.array(z.string()).optional(),
      frequency: z.enum(['weekly', 'biweekly', 'monthly']).optional(),
    }),
  }),
  z.object({
    trigger: z.literal('unsubscribe'),
    data: z.object({
      email: z.string().email(),
      reason: z.string().optional(),
    }),
  }),
]);

// Webhook payload schema for external integrations
const webhookSchema = z.object({
  source: z.string(),
  event: z.string(),
  data: z.record(z.any()),
  timestamp: z.string().optional(),
  signature: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { searchParams } = new URL(request.url);
    const isWebhook = searchParams.get('webhook') === 'true';

    if (isWebhook) {
      return await handleWebhook(body);
    }

    const validated = automationSchema.parse(body);
    let result;

    switch (validated.trigger) {
      case 'user_registration':
        result = await EmailAutomationService.onUserRegistration(validated.data);
        break;

      case 'cart_abandonment':
        result = await EmailAutomationService.onCartAbandonment(
          validated.data.email,
          validated.data.cart,
          { firstName: validated.data.firstName }
        );
        break;

      case 'purchase_completion':
        result = await EmailAutomationService.onPurchaseCompletion(
          validated.data.email,
          validated.data.purchase,
          { firstName: validated.data.firstName }
        );
        break;

      case 'course_completion':
        result = await EmailAutomationService.onCourseCompletion(
          validated.data.email,
          validated.data.course,
          { firstName: validated.data.firstName }
        );
        break;

      case 'affiliate_application':
        result = await EmailAutomationService.onAffiliateApplication(
          validated.data.email,
          validated.data
        );
        break;

      case 'newsletter_subscription':
        result = await EmailAutomationService.subscribeToNewsletter(
          validated.data.email,
          validated.data
        );
        break;

      case 'unsubscribe':
        result = await EmailAutomationService.unsubscribeUser(
          validated.data.email,
          validated.data.reason
        );
        break;

      default:
        return NextResponse.json(
          { error: 'Unknown automation trigger' },
          { status: 400 }
        );
    }

    return NextResponse.json({
      success: true,
      trigger: validated.trigger,
      ...result,
    });

  } catch (error) {
    console.error('Automation trigger error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to trigger automation', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

// Handle webhook integrations from external systems
async function handleWebhook(body: any) {
  try {
    const validated = webhookSchema.parse(body);

    switch (validated.source) {
      case 'supabase_auth':
        return await handleSupabaseAuthWebhook(validated);
      
      case 'paystack':
        return await handlePaystackWebhook(validated);
      
      case 'course_progress':
        return await handleCourseProgressWebhook(validated);
      
      default:
        console.warn(`Unknown webhook source: ${validated.source}`);
        return NextResponse.json({ received: true });
    }

  } catch (error) {
    console.error('Webhook processing error:', error);
    return NextResponse.json(
      { error: 'Failed to process webhook' },
      { status: 500 }
    );
  }
}

// Supabase auth webhook handler
async function handleSupabaseAuthWebhook(webhook: z.infer<typeof webhookSchema>) {
  switch (webhook.event) {
    case 'user.created':
      return await EmailAutomationService.onUserRegistration({
        email: webhook.data.email,
        firstName: webhook.data.user_metadata?.firstName,
        lastName: webhook.data.user_metadata?.lastName,
        userType: 'prospect',
      });

    default:
      console.log(`Unhandled Supabase auth event: ${webhook.event}`);
      return NextResponse.json({ received: true });
  }
}

// Paystack webhook handler
async function handlePaystackWebhook(webhook: z.infer<typeof webhookSchema>) {
  switch (webhook.event) {
    case 'charge.success':
      const metadata = webhook.data.metadata || {};
      return await EmailAutomationService.onPurchaseCompletion(
        webhook.data.customer.email,
        {
          courseId: metadata.courseId || 'unknown',
          courseName: metadata.courseName || 'Course Purchase',
          amount: webhook.data.amount / 100, // Paystack amounts are in kobo
          transactionId: webhook.data.reference,
        },
        { firstName: webhook.data.customer.first_name }
      );

    default:
      console.log(`Unhandled Paystack event: ${webhook.event}`);
      return NextResponse.json({ received: true });
  }
}

// Course progress webhook handler
async function handleCourseProgressWebhook(webhook: z.infer<typeof webhookSchema>) {
  switch (webhook.event) {
    case 'course.completed':
      return await EmailAutomationService.onCourseCompletion(
        webhook.data.email,
        {
          id: webhook.data.courseId,
          name: webhook.data.courseName,
          completionPercentage: webhook.data.completionPercentage || 100,
        },
        { firstName: webhook.data.firstName }
      );

    case 'course.abandoned':
      // Trigger re-engagement for abandoned courses
      return await EmailAutomationService.triggerReEngagement(
        webhook.data.email,
        {
          lastActivity: webhook.data.lastActivity,
          courseProgress: webhook.data.progressPercentage,
          firstName: webhook.data.firstName,
        }
      );

    default:
      console.log(`Unhandled course progress event: ${webhook.event}`);
      return NextResponse.json({ received: true });
  }
}

// GET endpoint for automation analytics
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email');
    const action = searchParams.get('action');

    switch (action) {
      case 'analytics':
        if (!email) {
          return NextResponse.json(
            { error: 'Email parameter required for analytics' },
            { status: 400 }
          );
        }
        
        const analytics = await EmailAutomationService.getEmailAnalytics(email);
        return NextResponse.json(analytics);

      case 'status':
        // Return automation service status
        return NextResponse.json({
          status: 'operational',
          features: {
            welcomeSequence: true,
            cartAbandonment: true,
            courseCompletion: true,
            affiliateOnboarding: true,
            newsletter: true,
            reEngagement: true,
          },
          webhooks: {
            supabase: true,
            paystack: true,
            courseProgress: true,
          },
        });

      default:
        return NextResponse.json(
          { error: 'Invalid action parameter' },
          { status: 400 }
        );
    }

  } catch (error) {
    console.error('Automation GET error:', error);
    return NextResponse.json(
      { error: 'Failed to process request' },
      { status: 500 }
    );
  }
}

// PUT endpoint for batch operations
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, data } = body;

    switch (action) {
      case 'batch_update':
        const result = await EmailAutomationService.batchUpdateContacts(data.contacts);
        return NextResponse.json(result);

      case 'send_newsletter':
        const newsletterResult = await EmailAutomationService.sendWeeklyNewsletter(data.content);
        return NextResponse.json(newsletterResult);

      case 'send_campaign':
        const campaignResult = await EmailAutomationService.sendPromotionalCampaign(data.campaign);
        return NextResponse.json(campaignResult);

      default:
        return NextResponse.json(
          { error: 'Invalid action' },
          { status: 400 }
        );
    }

  } catch (error) {
    console.error('Automation PUT error:', error);
    return NextResponse.json(
      { error: 'Failed to process batch operation' },
      { status: 500 }
    );
  }
}