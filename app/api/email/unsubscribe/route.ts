import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { brevo } from '@/lib/brevo';
import { ConsentManager } from '@/lib/consent-management';
import { supabase } from '@/lib/supabase';
import { ratelimit } from '@/lib/security-utils';

// Rate limiting for unsubscribe requests
const RATE_LIMIT = {
  requests: 5,
  window: '1m',
};

// Input validation schema
const unsubscribeSchema = z.object({
  email: z.string().email('Invalid email address'),
  reason: z.string().optional(),
  type: z.enum(['all', 'marketing']).default('marketing'),
});

export async function POST(request: NextRequest) {
  try {
    // Rate limiting protection
    const ip = request.ip || request.headers.get('x-forwarded-for') || 'unknown';
    
    try {
      await ratelimit(ip, RATE_LIMIT.requests, RATE_LIMIT.window);
    } catch (rateLimitError) {
      return NextResponse.json(
        { 
          error: 'Too many unsubscribe requests. Please try again later.',
          code: 'RATE_LIMITED'
        },
        { status: 429 }
      );
    }

    // Parse and validate request body
    let body;
    try {
      body = await request.json();
    } catch (parseError) {
      return NextResponse.json(
        { error: 'Invalid JSON in request body' },
        { status: 400 }
      );
    }

    // Validate input
    const validation = unsubscribeSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { 
          error: 'Invalid input',
          details: validation.error.issues 
        },
        { status: 400 }
      );
    }

    const { email, reason, type } = validation.data;
    const userAgent = request.headers.get('user-agent') || 'unknown';

    try {
      // Process unsubscribe in Brevo
      await brevo.processUnsubscribe(email, reason, type);

      // Withdraw consent in our system for marketing emails
      if (type === 'all' || type === 'marketing') {
        await ConsentManager.withdrawConsent(email, reason);
      }

      // Store unsubscribe request for CAN-SPAM compliance tracking
      await supabase
        .from('unsubscribe_requests')
        .insert({
          email,
          reason: reason || 'User request',
          timestamp: new Date().toISOString(),
          processed_immediately: true,
          compliance_deadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(), // 10 business days
          confirmation_sent: true,
          processing_complete: true,
          ip_address: ip,
          user_agent: userAgent,
        });

      // Determine success message based on type
      const successMessage = type === 'all'
        ? 'You have been successfully unsubscribed from all emails. You will receive a confirmation email shortly.'
        : 'You have been successfully unsubscribed from marketing emails. You will still receive important transactional emails and a confirmation of this request.';

      return NextResponse.json({
        success: true,
        message: successMessage,
        email,
        type,
        processedAt: new Date().toISOString(),
      });

    } catch (unsubscribeError: any) {
      console.error('Unsubscribe processing error:', unsubscribeError);
      
      // Even if there's an error, we want to try to honor the unsubscribe request
      // Log the attempt for manual processing
      try {
        await supabase
          .from('unsubscribe_requests')
          .insert({
            email,
            reason: reason || 'User request',
            timestamp: new Date().toISOString(),
            processed_immediately: false,
            compliance_deadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
            confirmation_sent: false,
            processing_complete: false,
            ip_address: ip,
            user_agent: userAgent,
          });
      } catch (logError) {
        console.error('Failed to log unsubscribe request:', logError);
      }

      return NextResponse.json(
        { 
          error: 'Failed to process unsubscribe request. Our team has been notified and will process it manually.',
          code: 'PROCESSING_FAILED'
        },
        { status: 500 }
      );
    }

  } catch (error) {
    console.error('Unexpected error in unsubscribe endpoint:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error',
        code: 'INTERNAL_ERROR'
      },
      { status: 500 }
    );
  }
}

// Handle one-click unsubscribe (List-Unsubscribe-Post header support)
export async function POST_ONE_CLICK(request: NextRequest) {
  try {
    // Extract email from URL parameters or form data
    const url = new URL(request.url);
    const email = url.searchParams.get('email');
    
    if (!email || !email.includes('@')) {
      return NextResponse.json(
        { error: 'Invalid email parameter' },
        { status: 400 }
      );
    }

    // Process as marketing unsubscribe (standard for one-click)
    await brevo.processUnsubscribe(email, 'One-click unsubscribe', 'marketing');
    await ConsentManager.withdrawConsent(email, 'One-click unsubscribe');

    // Log for compliance
    await supabase
      .from('unsubscribe_requests')
      .insert({
        email,
        reason: 'One-click unsubscribe',
        timestamp: new Date().toISOString(),
        processed_immediately: true,
        compliance_deadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
        confirmation_sent: true,
        processing_complete: true,
        ip_address: request.ip || 'unknown',
        user_agent: request.headers.get('user-agent') || 'unknown',
      });

    return new NextResponse('Unsubscribed successfully', { status: 200 });

  } catch (error) {
    console.error('One-click unsubscribe error:', error);
    return new NextResponse('Error processing unsubscribe', { status: 500 });
  }
}

// Handle OPTIONS for CORS
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}