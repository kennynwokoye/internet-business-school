import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { DataSubjectPortal } from '@/lib/data-subject-portal';

// Input validation schema
const exportRequestSchema = z.object({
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
    const validation = exportRequestSchema.safeParse(body);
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
      // First verify the request is valid and verified
      const requests = await DataSubjectPortal.getRequestStatus(email);
      const validRequest = requests.find(req => 
        req.verificationToken === token && 
        req.status === 'processing' &&
        (req.requestType === 'access' || req.requestType === 'portability')
      );

      if (!validRequest) {
        return NextResponse.json(
          { 
            error: 'Invalid or unverified export request',
            code: 'INVALID_REQUEST'
          },
          { status: 404 }
        );
      }

      // Export user data
      const exportData = await DataSubjectPortal.exportUserData(email);
      
      // Create filename with timestamp
      const timestamp = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
      const filename = `ibs-data-export-${email.replace('@', '-at-')}-${timestamp}.json`;

      // Return as downloadable JSON file
      return new NextResponse(JSON.stringify(exportData, null, 2), {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Content-Disposition': `attachment; filename="${filename}"`,
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0',
        },
      });

    } catch (exportError: any) {
      console.error('Data export error:', exportError);
      
      return NextResponse.json(
        { 
          error: 'Failed to export user data',
          code: 'EXPORT_FAILED'
        },
        { status: 500 }
      );
    }

  } catch (error) {
    console.error('Unexpected error in data export endpoint:', error);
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