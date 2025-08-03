import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { DataSubjectPortal } from '@/lib/data-subject-portal';
import { ratelimit } from '@/lib/security-utils';

// Rate limiting for data subject requests
const RATE_LIMIT = {
  requests: 3,
  window: '1h',
};

// Input validation schema
const submitRequestSchema = z.object({
  email: z.string().email('Invalid email address'),
  requestType: z.enum(['access', 'rectification', 'erasure', 'portability', 'objection']),
  requestDetails: z.string().optional(),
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
          error: 'Too many data subject requests. Please try again later.',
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
    const validation = submitRequestSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { 
          error: 'Invalid input',
          details: validation.error.issues 
        },
        { status: 400 }
      );
    }

    const { email, requestType, requestDetails } = validation.data;
    const userAgent = request.headers.get('user-agent') || 'unknown';

    try {
      // Submit the data subject request
      const result = await DataSubjectPortal.submitRequest(
        {
          email,
          requestType,
          requestDetails,
        },
        ip,
        userAgent
      );

      return NextResponse.json({
        success: true,
        message: 'Your data subject request has been submitted successfully. Please check your email for verification instructions.',
        requestId: result.requestId,
        verificationRequired: true,
        processingDeadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days
      });

    } catch (submitError: any) {
      console.error('Data subject request submission error:', submitError);
      
      return NextResponse.json(
        { 
          error: 'Failed to submit data subject request. Please try again or contact our privacy team.',
          code: 'SUBMISSION_FAILED'
        },
        { status: 500 }
      );
    }

  } catch (error) {
    console.error('Unexpected error in data subject request endpoint:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error',
        code: 'INTERNAL_ERROR'
      },
      { status: 500 }
    );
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