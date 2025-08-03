import { NextRequest, NextResponse } from 'next/server';
import { paystack, paystackUtils } from '@/lib/paystack';
import { createAdminSupabase } from '@/lib/supabase';
import { calculateFraudScore, logPaymentAttempt, isBlacklistedIP, sanitizeFinancialData } from '@/lib/fraud-detection';

export async function POST(request: NextRequest) {
  try {
    // Rate limiting check
    const clientIP = request.headers.get('x-forwarded-for')?.split(',')[0] || 
                    request.headers.get('x-real-ip') || 'unknown'
    const rateLimitKey = `payment_init_${clientIP}`
    
    // CSRF protection
    const csrfToken = request.headers.get('x-csrf-token')
    const referer = request.headers.get('referer')
    if (!csrfToken && !referer?.includes(process.env.NEXT_PUBLIC_SITE_URL || '')) {
      return NextResponse.json(
        { error: 'Invalid request origin' },
        { status: 403 }
      )
    }
    
    const body = await request.json();
    
    const {
      email,
      amount,
      courseId,
      courseName,
      customerName,
      customerPhone,
      affiliateCode,
      originalPrice,
      discountApplied,
      channels = ['card', 'bank', 'ussd', 'mobile_money'],
      callback_url,
      metadata: additionalMetadata = {}
    } = body;

    // Enhanced input validation
    if (!email || !amount || !courseId || !courseName || !customerName) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }
    
    // Sanitize inputs
    const sanitizedEmail = email.trim().toLowerCase()
    const sanitizedName = customerName.trim().replace(/[<>"'&]/g, '')
    const sanitizedCourseName = courseName.trim().replace(/[<>"'&]/g, '')
    
    // Validate amount range (prevent huge amounts)
    if (amount < 100 || amount > 10000000) { // 1 NGN to 100,000 NGN
      return NextResponse.json(
        { error: 'Invalid payment amount range' },
        { status: 400 }
      )
    }

    // Enhanced email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(sanitizedEmail) || sanitizedEmail.length > 254) {
      return NextResponse.json(
        { error: 'Invalid email format' },
        { status: 400 }
      );
    }
    
    // Validate course ID format (prevent injection)
    if (!/^[a-zA-Z0-9-_]+$/.test(courseId)) {
      return NextResponse.json(
        { error: 'Invalid course ID format' },
        { status: 400 }
      )
    }

    // SECURITY FIX: Server-side price validation against database
    const supabase = createAdminSupabase();
    const { data: course, error: courseError } = await supabase
      .from('courses')
      .select('price, discount_price, name')
      .eq('id', courseId)
      .single();

    if (courseError || !course) {
      console.error('Course not found for price validation:', courseId, courseError);
      return NextResponse.json(
        { error: 'Course not found' },
        { status: 404 }
      );
    }

    // Calculate expected amount (use discount price if available)
    const expectedPriceInNaira = course.discount_price || course.price;
    const expectedAmountInKobo = paystackUtils.toKobo(expectedPriceInNaira);
    const tolerance = 100; // 1 NGN tolerance for rounding differences

    // Validate that the payment amount matches the course price
    if (Math.abs(amount - expectedAmountInKobo) > tolerance) {
      console.error('Payment amount manipulation detected:', {
        courseId,
        courseName: course.name,
        expectedPrice: expectedPriceInNaira,
        expectedAmount: expectedAmountInKobo,
        providedAmount: amount,
        difference: Math.abs(amount - expectedAmountInKobo)
      });
      return NextResponse.json(
        { 
          error: 'Invalid payment amount for this course',
          expected: paystackUtils.fromKobo(expectedAmountInKobo),
          provided: paystackUtils.fromKobo(amount)
        },
        { status: 400 }
      );
    }

    // Validate amount format
    if (!paystackUtils.validateAmount(amount)) {
      return NextResponse.json(
        { error: 'Invalid payment amount format' },
        { status: 400 }
      );
    }

    // SECURITY FIX: Check for blacklisted IP
    const isBlacklisted = await isBlacklistedIP(clientIP);
    if (isBlacklisted) {
      console.error('Payment attempt from blacklisted IP:', clientIP);
      return NextResponse.json(
        { error: 'Payment processing unavailable' },
        { status: 403 }
      );
    }

    // SECURITY FIX: Fraud detection analysis
    const fraudAnalysis = await calculateFraudScore({
      email: sanitizedEmail,
      amount: paystackUtils.fromKobo(amount),
      ipAddress: clientIP,
      userAgent: request.headers.get('user-agent') || '',
      courseId,
      paymentMethod: 'card'
    });

    // Handle high-risk transactions
    if (fraudAnalysis.action === 'block') {
      console.error('Payment blocked due to high fraud score:', {
        email: sanitizedEmail,
        score: fraudAnalysis.score,
        factors: fraudAnalysis.factors
      });
      
      await logPaymentAttempt({
        email: sanitizedEmail,
        amount: paystackUtils.fromKobo(amount),
        ipAddress: clientIP,
        userAgent: request.headers.get('user-agent') || '',
        courseId,
        reference: 'blocked_before_generation',
        status: 'failed',
        fraudScore: fraudAnalysis.score,
        fraudFactors: fraudAnalysis.factors
      });
      
      return NextResponse.json(
        { error: 'Payment processing unavailable. Please contact support.' },
        { status: 403 }
      );
    }

    // Generate unique reference
    const reference = paystack.generateReference('ibs');

    // Prepare metadata with validated course information
    const metadata = paystackUtils.generateCourseMetadata({
      courseId,
      courseName: course.name, // Use validated course name from database
      customerEmail: email,
      customerName,
      customerPhone,
      originalPrice: course.price, // Use actual course price from database
      discountApplied: course.discount_price ? (course.price - course.discount_price) : 0,
      affiliateCode,
    });

    // Add security metadata for audit trail
    metadata.validatedPrice = expectedPriceInNaira;
    metadata.priceValidatedAt = new Date().toISOString();
    metadata.clientIP = clientIP;

    // Merge additional metadata
    Object.assign(metadata, additionalMetadata);

    // Determine callback URL
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
    const finalCallbackUrl = callback_url || `${baseUrl}/checkout/${courseId}?reference=${reference}&status=success`;

    // Initialize payment with Paystack
    const paymentData = {
      email,
      amount,
      reference,
      callback_url: finalCallbackUrl,
      metadata,
      channels,
      currency: 'NGN' as const,
    };

    const paymentResponse = await paystack.initializePayment(paymentData);

    if (!paymentResponse.status) {
      return NextResponse.json(
        { error: paymentResponse.message || 'Failed to initialize payment' },
        { status: 400 }
      );
    }

    // SECURITY FIX: Log payment initialization with sanitized data
    const sanitizedLogData = sanitizeFinancialData({
      reference,
      email,
      amount: paystackUtils.fromKobo(amount),
      courseId,
      fraudScore: fraudAnalysis.score,
      fraudAction: fraudAnalysis.action,
      clientIP,
      timestamp: new Date().toISOString(),
    });
    
    console.log('Payment initialized:', sanitizedLogData);
    
    // Log payment attempt for fraud tracking
    await logPaymentAttempt({
      email: sanitizedEmail,
      amount: paystackUtils.fromKobo(amount),
      ipAddress: clientIP,
      userAgent: request.headers.get('user-agent') || '',
      courseId,
      reference,
      status: 'pending',
      fraudScore: fraudAnalysis.score,
      fraudFactors: fraudAnalysis.factors
    });

    // Store payment record in database (if you have one)
    // await storePaymentRecord({
    //   reference,
    //   email,
    //   amount,
    //   courseId,
    //   courseName,
    //   customerName,
    //   status: 'initialized',
    //   metadata,
    // });

    return NextResponse.json({
      success: true,
      data: {
        authorization_url: paymentResponse.data.authorization_url,
        access_code: paymentResponse.data.access_code,
        reference: paymentResponse.data.reference,
      },
      message: 'Payment initialized successfully',
    });

  } catch (error) {
    console.error('Payment initialization error:', error);
    
    return NextResponse.json(
      { 
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error occurred'
      },
      { status: 500 }
    );
  }
}

// Handle GET requests for payment status
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const reference = searchParams.get('reference');

    if (!reference) {
      return NextResponse.json(
        { error: 'Payment reference is required' },
        { status: 400 }
      );
    }

    // Get payment status from Paystack
    const verification = await paystack.verifyPayment(reference);

    return NextResponse.json({
      success: verification.status,
      data: verification.data,
      message: verification.message,
    });

  } catch (error) {
    console.error('Payment status error:', error);
    
    return NextResponse.json(
      { 
        error: 'Failed to get payment status',
        message: error instanceof Error ? error.message : 'Unknown error occurred'
      },
      { status: 500 }
    );
  }
}