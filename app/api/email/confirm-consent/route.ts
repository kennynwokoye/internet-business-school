import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { ConsentManager } from '@/lib/consent-management';
import { ratelimit } from '@/lib/security-utils';

// Rate limiting for consent confirmation
const RATE_LIMIT = {
  requests: 10,
  window: '1m',
};

// Input validation schema
const confirmConsentSchema = z.object({
  token: z.string().min(1, 'Confirmation token is required'),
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
          error: 'Too many confirmation attempts. Please try again later.',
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
    const validation = confirmConsentSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { 
          error: 'Invalid input',
          details: validation.error.issues 
        },
        { status: 400 }
      );
    }

    const { token } = validation.data;

    // Confirm opt-in
    try {
      const consentRecord = await ConsentManager.confirmOptIn(token);
      
      return NextResponse.json({
        success: true,
        message: 'Consent confirmed successfully',
        email: consentRecord.email,
        timestamp: consentRecord.doubleOptInTimestamp,
      });
      
    } catch (confirmError: any) {
      const errorMessage = confirmError.message;
      
      // Handle specific error cases
      if (errorMessage.includes('expired')) {
        return NextResponse.json(
          { 
            error: 'Confirmation link has expired',
            code: 'TOKEN_EXPIRED'
          },
          { status: 410 } // Gone
        );
      }
      
      if (errorMessage.includes('Invalid')) {
        return NextResponse.json(
          { 
            error: 'Invalid confirmation token',
            code: 'INVALID_TOKEN'
          },
          { status: 404 }
        );
      }
      
      // Generic error
      console.error('Consent confirmation error:', confirmError);
      return NextResponse.json(
        { 
          error: 'Failed to confirm consent',
          code: 'CONFIRMATION_FAILED'
        },
        { status: 500 }
      );
    }

  } catch (error) {
    console.error('Unexpected error in consent confirmation:', error);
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