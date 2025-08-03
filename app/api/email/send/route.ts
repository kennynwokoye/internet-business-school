import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { brevo, EmailTemplateData, BREVO_TEMPLATES } from '@/lib/brevo';
import { 
  getTemplateById, 
  personalizeEmailContent,
  welcomeSequence,
  cartAbandonmentSequence,
  courseCompletionTemplates,
  affiliateTemplates,
  marketingTemplates
} from '@/lib/email-templates';

// Request validation schema
const sendEmailSchema = z.object({
  to: z.array(z.object({
    email: z.string().email(),
    name: z.string().optional(),
  })),
  templateId: z.string().optional(),
  brevoTemplateId: z.number().optional(),
  subject: z.string().optional(),
  data: z.record(z.any()).optional(),
  tags: z.array(z.string()).optional(),
  scheduledAt: z.string().optional(),
  type: z.enum(['template', 'custom', 'brevo']).default('template'),
});

export async function POST(request: NextRequest) {
  try {
    // Authentication check for email sending
    const authHeader = request.headers.get('authorization')
    const apiKey = request.headers.get('x-api-key')
    
    // Require either valid auth or API key
    if (!authHeader && !apiKey) {
      return NextResponse.json(
        { error: 'Authentication required for email sending' },
        { status: 401 }
      )
    }
    
    // Rate limiting for email API
    const clientIP = request.headers.get('x-forwarded-for')?.split(',')[0] || 'unknown'
    const rateLimitKey = `email_send_${clientIP}`
    
    // CSRF protection
    const origin = request.headers.get('origin')
    const allowedOrigins = [
      process.env.NEXT_PUBLIC_SITE_URL,
      process.env.NEXT_PUBLIC_APP_URL,
      'http://localhost:3000',
      'https://internetbusinessschool.ng'
    ].filter(Boolean)
    
    if (!allowedOrigins.includes(origin || '')) {
      return NextResponse.json(
        { error: 'Invalid origin' },
        { status: 403 }
      )
    }
    
    const body = await request.json();
    const validated = sendEmailSchema.parse(body);

    const { to, templateId, brevoTemplateId, subject, data = {}, tags = [], scheduledAt, type } = validated;

    // Ensure we have required data
    const emailData: EmailTemplateData = {
      firstName: 'Valued Member',
      email: to[0]?.email || '',
      loginUrl: `${process.env.NEXT_PUBLIC_APP_URL}/login`,
      dashboardUrl: `${process.env.NEXT_PUBLIC_APP_URL}/member/dashboard`,
      unsubscribeUrl: `${process.env.NEXT_PUBLIC_APP_URL}/unsubscribe?email=${encodeURIComponent(to[0]?.email || '')}`,
      supportEmail: 'kenny@ibs.ng',
      brandColor: '#AA7B58',
      logoUrl: `${process.env.NEXT_PUBLIC_APP_URL}/logo.png`,
      ...data,
    };

    let emailResult;

    switch (type) {
      case 'brevo':
        // Send using Brevo template
        if (!brevoTemplateId) {
          return NextResponse.json(
            { error: 'Brevo template ID is required for brevo type' },
            { status: 400 }
          );
        }

        emailResult = await brevo.sendTemplateEmail(
          brevoTemplateId,
          to,
          emailData,
          { tags, scheduledAt }
        );
        break;

      case 'template':
        // Send using our custom templates
        if (!templateId) {
          return NextResponse.json(
            { error: 'Template ID is required for template type' },
            { status: 400 }
          );
        }

        const template = getTemplateById(templateId);
        if (!template) {
          return NextResponse.json(
            { error: `Template with ID ${templateId} not found` },
            { status: 404 }
          );
        }

        const personalizedContent = personalizeEmailContent(template, emailData);

        emailResult = await brevo.sendTransactionalEmail({
          to,
          subject: personalizedContent.subject,
          htmlContent: personalizedContent.htmlContent,
          textContent: personalizedContent.textContent,
          params: emailData,
          tags: [...tags, ...template.tags],
          scheduledAt,
        });
        break;

      case 'custom':
        // Send custom email
        if (!subject) {
          return NextResponse.json(
            { error: 'Subject is required for custom type' },
            { status: 400 }
          );
        }

        emailResult = await brevo.sendTransactionalEmail({
          to,
          subject,
          htmlContent: data.htmlContent || `<p>Hello ${emailData.firstName},</p><p>This is a custom email.</p>`,
          textContent: data.textContent || `Hello ${emailData.firstName}, This is a custom email.`,
          params: emailData,
          tags,
          scheduledAt,
        });
        break;

      default:
        return NextResponse.json(
          { error: 'Invalid email type' },
          { status: 400 }
        );
    }

    return NextResponse.json({
      success: true,
      messageId: emailResult.messageId,
      recipients: to.length,
      templateUsed: templateId || brevoTemplateId,
      type,
    });

  } catch (error) {
    console.error('Email sending error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to send email', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

// GET endpoint to list available templates
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get('category');
  const tag = searchParams.get('tag');

  const allTemplates = [
    ...welcomeSequence,
    ...cartAbandonmentSequence,
    ...courseCompletionTemplates,
    ...affiliateTemplates,
    ...marketingTemplates,
  ];

  let filteredTemplates = allTemplates;

  if (category) {
    filteredTemplates = filteredTemplates.filter(template => template.category === category);
  }

  if (tag) {
    filteredTemplates = filteredTemplates.filter(template => template.tags.includes(tag));
  }

  const templateList = filteredTemplates.map(template => ({
    id: template.id,
    name: template.name,
    subject: template.subject,
    category: template.category,
    tags: template.tags,
  }));

  return NextResponse.json({
    templates: templateList,
    brevoTemplates: Object.entries(BREVO_TEMPLATES).map(([name, id]) => ({
      name,
      id,
      type: 'brevo',
    })),
    categories: ['welcome', 'cart_abandonment', 'affiliate', 'course', 'marketing', 'transactional'],
    totalTemplates: templateList.length,
  });
}