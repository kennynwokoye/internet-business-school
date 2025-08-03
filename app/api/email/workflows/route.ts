import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { brevo, createContactFromUser, createCartAbandonmentContact, BREVO_WORKFLOWS, BREVO_LISTS } from '@/lib/brevo';

// Workflow trigger schemas
const welcomeSequenceSchema = z.object({
  type: z.literal('welcome_sequence'),
  user: z.object({
    email: z.string().email(),
    firstName: z.string().optional(),
    lastName: z.string().optional(),
    phone: z.string().optional(),
    userType: z.enum(['student', 'affiliate', 'prospect']).optional(),
  }),
  delay: z.number().optional().default(0), // minutes to delay first email
});

const cartAbandonmentSchema = z.object({
  type: z.literal('cart_abandonment'),
  user: z.object({
    email: z.string().email(),
    firstName: z.string().optional(),
  }),
  cart: z.object({
    value: z.number(),
    items: z.array(z.object({
      name: z.string(),
      price: z.number(),
      courseId: z.string().optional(),
    })),
  }),
  delay: z.number().optional().default(60), // minutes to delay first email
});

const affiliateOnboardingSchema = z.object({
  type: z.literal('affiliate_onboarding'),
  user: z.object({
    email: z.string().email(),
    firstName: z.string().optional(),
    lastName: z.string().optional(),
  }),
  affiliate: z.object({
    code: z.string(),
    commissionRate: z.number(),
    status: z.enum(['pending', 'approved', 'rejected']),
  }),
});

const courseCompletionSchema = z.object({
  type: z.literal('course_completion'),
  user: z.object({
    email: z.string().email(),
    firstName: z.string().optional(),
  }),
  course: z.object({
    id: z.string(),
    name: z.string(),
    completionDate: z.string(),
  }),
});

const reEngagementSchema = z.object({
  type: z.literal('re_engagement'),
  user: z.object({
    email: z.string().email(),
    firstName: z.string().optional(),
  }),
  lastActivity: z.string(), // ISO date string
  courseProgress: z.number().optional(), // percentage
});

const workflowTriggerSchema = z.discriminatedUnion('type', [
  welcomeSequenceSchema,
  cartAbandonmentSchema,
  affiliateOnboardingSchema,
  courseCompletionSchema,
  reEngagementSchema,
]);

// Workflow status schema
const workflowStatusSchema = z.object({
  email: z.string().email(),
  workflowType: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = workflowTriggerSchema.parse(body);

    let result;

    switch (validated.type) {
      case 'welcome_sequence':
        result = await triggerWelcomeSequence(validated);
        break;
      
      case 'cart_abandonment':
        result = await triggerCartAbandonmentSequence(validated);
        break;
      
      case 'affiliate_onboarding':
        result = await triggerAffiliateOnboarding(validated);
        break;
      
      case 'course_completion':
        result = await triggerCourseCompletion(validated);
        break;
      
      case 're_engagement':
        result = await triggerReEngagement(validated);
        break;
      
      default:
        return NextResponse.json(
          { error: 'Unknown workflow type' },
          { status: 400 }
        );
    }

    return NextResponse.json({
      success: true,
      workflowType: validated.type,
      email: validated.user.email,
      ...result,
    });

  } catch (error) {
    console.error('Workflow trigger error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to trigger workflow', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

// GET endpoint to check workflow status
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email');
    const workflowType = searchParams.get('workflowType');

    if (!email) {
      return NextResponse.json(
        { error: 'Email parameter is required' },
        { status: 400 }
      );
    }

    const contact = await brevo.getContact(email);
    
    if (!contact) {
      return NextResponse.json(
        { error: 'Contact not found' },
        { status: 404 }
      );
    }

    // Get contact activity and campaign stats
    const activity = await brevo.getContactActivity(email);

    return NextResponse.json({
      email,
      contact: {
        attributes: contact.attributes,
        listIds: contact.listIds,
      },
      activity,
      activeWorkflows: getActiveWorkflows(contact, activity),
    });

  } catch (error) {
    console.error('Workflow status error:', error);
    return NextResponse.json(
      { error: 'Failed to get workflow status' },
      { status: 500 }
    );
  }
}

// Workflow trigger functions
async function triggerWelcomeSequence(data: z.infer<typeof welcomeSequenceSchema>) {
  // Create or update contact
  const contact = createContactFromUser(data.user);
  contact.listIds = [BREVO_LISTS.ALL_CONTACTS, BREVO_LISTS.STUDENTS];
  
  await brevo.createOrUpdateContact(contact);

  // Trigger welcome workflow
  await brevo.triggerAutomation(BREVO_WORKFLOWS.WELCOME_SEQUENCE, data.user.email, {
    firstName: data.user.firstName,
    userType: data.user.userType,
    delay: data.delay,
  });

  return {
    workflowId: BREVO_WORKFLOWS.WELCOME_SEQUENCE,
    contactCreated: true,
    delay: data.delay,
  };
}

async function triggerCartAbandonmentSequence(data: z.infer<typeof cartAbandonmentSchema>) {
  // Create cart abandonment contact
  const contact = createCartAbandonmentContact(data.user.email, data.cart);
  contact.attributes.FIRSTNAME = data.user.firstName;
  
  await brevo.createOrUpdateContact(contact);

  // Add to cart abandoners list
  await brevo.addContactToList(data.user.email, BREVO_LISTS.CART_ABANDONERS);

  // Trigger cart abandonment workflow
  await brevo.triggerAutomation(BREVO_WORKFLOWS.CART_ABANDONMENT, data.user.email, {
    firstName: data.user.firstName,
    cartValue: data.cart.value,
    courseName: data.cart.items[0]?.name,
    courseId: data.cart.items[0]?.courseId,
    delay: data.delay,
  });

  return {
    workflowId: BREVO_WORKFLOWS.CART_ABANDONMENT,
    cartValue: data.cart.value,
    itemCount: data.cart.items.length,
    delay: data.delay,
  };
}

async function triggerAffiliateOnboarding(data: z.infer<typeof affiliateOnboardingSchema>) {
  // Update contact with affiliate information
  await brevo.createOrUpdateContact({
    email: data.user.email,
    attributes: {
      FIRSTNAME: data.user.firstName,
      LASTNAME: data.user.lastName,
      USER_TYPE: 'affiliate',
      AFFILIATE_STATUS: data.affiliate.status,
      AFFILIATE_CODE: data.affiliate.code,
      COMMISSION_RATE: data.affiliate.commissionRate,
    },
    listIds: [BREVO_LISTS.ALL_CONTACTS, BREVO_LISTS.AFFILIATES],
  });

  // Only trigger onboarding for approved affiliates
  if (data.affiliate.status === 'approved') {
    await brevo.triggerAutomation(BREVO_WORKFLOWS.AFFILIATE_ONBOARDING, data.user.email, {
      firstName: data.user.firstName,
      affiliateCode: data.affiliate.code,
      commissionRate: data.affiliate.commissionRate,
    });

    return {
      workflowId: BREVO_WORKFLOWS.AFFILIATE_ONBOARDING,
      affiliateCode: data.affiliate.code,
      commissionRate: data.affiliate.commissionRate,
      status: 'approved',
    };
  }

  return {
    status: data.affiliate.status,
    message: 'Contact updated, workflow not triggered for non-approved status',
  };
}

async function triggerCourseCompletion(data: z.infer<typeof courseCompletionSchema>) {
  // Update contact with course completion info
  await brevo.updateContact(data.user.email, {
    COURSE_COMPLETION_DATE: data.course.completionDate,
    LAST_COMPLETED_COURSE: data.course.name,
    COURSE_COUNT: (await brevo.getContact(data.user.email))?.attributes.COURSE_COUNT || 0 + 1,
  });

  // Add to course completers list
  await brevo.addContactToList(data.user.email, BREVO_LISTS.COURSE_COMPLETERS);

  // Trigger course completion workflow
  await brevo.triggerAutomation(BREVO_WORKFLOWS.COURSE_COMPLETION, data.user.email, {
    firstName: data.user.firstName,
    courseName: data.course.name,
    courseId: data.course.id,
    completionDate: data.course.completionDate,
  });

  return {
    workflowId: BREVO_WORKFLOWS.COURSE_COMPLETION,
    courseName: data.course.name,
    completionDate: data.course.completionDate,
  };
}

async function triggerReEngagement(data: z.infer<typeof reEngagementSchema>) {
  // Update contact with activity info
  await brevo.updateContact(data.user.email, {
    LAST_ACTIVITY: data.lastActivity,
    COURSE_PROGRESS: data.courseProgress,
  });

  // Trigger re-engagement workflow
  await brevo.triggerAutomation(BREVO_WORKFLOWS.RE_ENGAGEMENT, data.user.email, {
    firstName: data.user.firstName,
    lastActivity: data.lastActivity,
    courseProgress: data.courseProgress,
    daysSinceActivity: Math.floor((Date.now() - new Date(data.lastActivity).getTime()) / (1000 * 60 * 60 * 24)),
  });

  return {
    workflowId: BREVO_WORKFLOWS.RE_ENGAGEMENT,
    lastActivity: data.lastActivity,
    courseProgress: data.courseProgress,
  };
}

// Helper function to determine active workflows
function getActiveWorkflows(contact: any, activity: any): string[] {
  const activeWorkflows: string[] = [];
  
  // Analyze contact attributes and activity to determine active workflows
  if (contact.attributes?.USER_TYPE === 'affiliate' && contact.attributes?.AFFILIATE_STATUS === 'approved') {
    activeWorkflows.push('affiliate_onboarding');
  }
  
  if (contact.listIds?.includes(BREVO_LISTS.CART_ABANDONERS)) {
    activeWorkflows.push('cart_abandonment');
  }
  
  if (contact.attributes?.REGISTRATION_DATE) {
    const registrationDate = new Date(contact.attributes.REGISTRATION_DATE);
    const daysSinceRegistration = Math.floor((Date.now() - registrationDate.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysSinceRegistration <= 7) {
      activeWorkflows.push('welcome_sequence');
    }
  }
  
  if (contact.attributes?.LAST_ACTIVITY) {
    const lastActivity = new Date(contact.attributes.LAST_ACTIVITY);
    const daysSinceActivity = Math.floor((Date.now() - lastActivity.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysSinceActivity >= 7) {
      activeWorkflows.push('re_engagement');
    }
  }
  
  return activeWorkflows;
}

// Utility endpoint to stop/pause workflows
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email');
    const workflowType = searchParams.get('workflowType');

    if (!email) {
      return NextResponse.json(
        { error: 'Email parameter is required' },
        { status: 400 }
      );
    }

    // Remove from specific lists based on workflow type
    switch (workflowType) {
      case 'cart_abandonment':
        await brevo.removeContactFromList(email, BREVO_LISTS.CART_ABANDONERS);
        break;
      case 'affiliate_onboarding':
        await brevo.removeContactFromList(email, BREVO_LISTS.AFFILIATES);
        break;
      case 're_engagement':
        await brevo.updateContact(email, { LAST_ACTIVITY: new Date().toISOString() });
        break;
    }

    return NextResponse.json({
      success: true,
      email,
      workflowType,
      action: 'stopped',
    });

  } catch (error) {
    console.error('Workflow stop error:', error);
    return NextResponse.json(
      { error: 'Failed to stop workflow' },
      { status: 500 }
    );
  }
}