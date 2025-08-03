import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { DataSubjectPortal } from '@/lib/data-subject-portal';

// Input validation schema
const verifyRequestSchema = z.object({
  email: z.string().email('Invalid email address'),
  token: z.string().min(1, 'Verification token is required'),
});

export async function POST(request: NextRequest) {
  try {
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
    const validation = verifyRequestSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { 
          error: 'Invalid input',
          details: validation.error.issues 
        },
        { status: 400 }
      );
    }

    const { email, token } = validation.data;

    try {
      // Verify the data subject request
      const request = await DataSubjectPortal.verifyRequest(email, token);
      
      return NextResponse.json({
        success: true,
        message: 'Your data subject request has been verified and is now being processed.',
        request: {
          id: request.id,
          email: request.email,
          type: request.requestType,
          status: request.status,
          deadline: request.deadline,
          verifiedAt: request.verifiedAt,
        },
      });

    } catch (verifyError: any) {
      const errorMessage = verifyError.message;
      
      // Handle specific error cases
      if (errorMessage.includes('expired')) {
        return NextResponse.json(
          { 
            error: 'Verification token has expired',
            code: 'TOKEN_EXPIRED'
          },
          { status: 410 } // Gone
        );
      }
      
      if (errorMessage.includes('Invalid') || errorMessage.includes('not found')) {
        return NextResponse.json(
          { 
            error: 'Invalid verification token or request not found',
            code: 'INVALID_TOKEN'
          },
          { status: 404 }
        );
      }
      
      // Generic error
      console.error('Data subject request verification error:', verifyError);
      return NextResponse.json(
        { 
          error: 'Failed to verify data subject request',
          code: 'VERIFICATION_FAILED'
        },
        { status: 500 }
      );
    }

  } catch (error) {
    console.error('Unexpected error in data subject verification endpoint:', error);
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