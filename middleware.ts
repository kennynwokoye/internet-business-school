import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabase } from '@/lib/supabase'
import { RateLimiter } from '@/middleware/input-validation'
import crypto from 'crypto'

// Rate limiting configurations
const RATE_LIMITS = {
  auth: { maxRequests: 5, windowMs: 15 * 60 * 1000 }, // 5 requests per 15 minutes
  api: { maxRequests: 100, windowMs: 60 * 1000 }, // 100 requests per minute
  payment: { maxRequests: 3, windowMs: 5 * 60 * 1000 }, // 3 requests per 5 minutes
  email: { maxRequests: 10, windowMs: 60 * 1000 } // 10 requests per minute
}

// Protected API routes that require authentication
const PROTECTED_ROUTES = [
  '/api/affiliate',
  '/api/payments/initialize',
  '/api/payments/verify',
  '/api/email/send',
  '/api/email/automation',
  '/api/email/workflows'
]

// Admin-only routes
const ADMIN_ROUTES = [
  '/admin',
  '/superadmin',
  '/api/admin'
]

// Role-based route access
const ROLE_ROUTES = {
  member: ['/member'],
  affiliate: ['/affiliate', '/api/affiliate'],
  admin: ['/admin', '/api/admin'],
  superadmin: ['/superadmin', '/api/admin', '/api/superadmin']
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const ip = getClientIP(request)
  const userAgent = request.headers.get('user-agent') || 'unknown'
  
  // Security headers for all responses
  const response = NextResponse.next()
  addSecurityHeaders(response)
  
  // CSRF protection for state-changing operations
  if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(request.method)) {
    const csrfToken = request.headers.get('x-csrf-token')
    const referer = request.headers.get('referer')
    const origin = request.headers.get('origin')
    
    // Validate CSRF token or same-origin
    if (!validateCSRFRequest(csrfToken, referer, origin, request.url)) {
      return new NextResponse(JSON.stringify({ error: 'CSRF validation failed' }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' }
      })
    }
  }
  
  // Rate limiting based on route type
  const rateLimitConfig = getRateLimitConfig(pathname)
  if (rateLimitConfig) {
    const identifier = `${ip}_${pathname.split('/')[1]}`
    const rateLimitPassed = RateLimiter.checkRate(
      identifier,
      rateLimitConfig.maxRequests,
      rateLimitConfig.windowMs
    )
    
    if (!rateLimitPassed) {
      return new NextResponse(JSON.stringify({ 
        error: 'Rate limit exceeded',
        retryAfter: Math.ceil(rateLimitConfig.windowMs / 1000)
      }), {
        status: 429,
        headers: { 
          'Content-Type': 'application/json',
          'Retry-After': Math.ceil(rateLimitConfig.windowMs / 1000).toString()
        }
      })
    }
  }
  
  // Authentication check for protected routes
  if (isProtectedRoute(pathname)) {
    const authResult = await checkAuthentication(request)
    
    if (!authResult.authenticated) {
      return new NextResponse(JSON.stringify({ error: 'Authentication required' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      })
    }
    
    // Role-based access control
    if (!hasRequiredRole(pathname, authResult.user)) {
      return new NextResponse(JSON.stringify({ error: 'Insufficient permissions' }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' }
      })
    }
    
    // Add user context to request headers for API routes
    if (pathname.startsWith('/api/')) {
      response.headers.set('x-user-id', authResult.user.id)
      response.headers.set('x-user-role', authResult.user.role)
    }
  }
  
  // Security logging for suspicious activity
  logSecurityEvent(request, ip, userAgent)
  
  return response
}

function getClientIP(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for')
  const realIP = request.headers.get('x-real-ip')
  
  if (forwarded) {
    return forwarded.split(',')[0].trim()
  }
  if (realIP) {
    return realIP
  }
  
  return 'unknown'
}

function addSecurityHeaders(response: NextResponse) {
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('X-Frame-Options', 'DENY')
  response.headers.set('X-XSS-Protection', '1; mode=block')
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
  response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains')
  // Enhanced CSP with nonce support
  const nonce = crypto.randomBytes(16).toString('base64')
  response.headers.set('Content-Security-Policy', 
    process.env.NODE_ENV === 'production' 
      ? `default-src 'self'; script-src 'self' 'nonce-${nonce}' https://js.paystack.co https://www.googletagmanager.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https: blob:; connect-src 'self' https://api.paystack.co https://api.brevo.com https://vitals.vercel-insights.com; frame-src https://js.paystack.co; object-src 'none'; base-uri 'self'; upgrade-insecure-requests; block-all-mixed-content;`
      : "default-src 'self' 'unsafe-eval' 'unsafe-inline'; script-src 'self' 'unsafe-eval' 'unsafe-inline' https://js.paystack.co; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https: blob:; connect-src 'self' https://api.paystack.co https://api.brevo.com ws://localhost:*; frame-src https://js.paystack.co;"
  )
  
  // Additional security headers
  response.headers.set('X-DNS-Prefetch-Control', 'off')
  response.headers.set('X-Download-Options', 'noopen')
  response.headers.set('X-Permitted-Cross-Domain-Policies', 'none')
  response.headers.set('Cross-Origin-Embedder-Policy', 'require-corp')
  response.headers.set('Cross-Origin-Opener-Policy', 'same-origin')
  response.headers.set('Cross-Origin-Resource-Policy', 'same-site')
}

function validateCSRFRequest(csrfToken: string | null, referer: string | null, origin: string | null, requestUrl: string): boolean {
  const url = new URL(requestUrl)
  const expectedOrigin = `${url.protocol}//${url.host}`
  
  // Check if origin matches expected origin (same-origin request)
  if (origin === expectedOrigin) {
    return true
  }
  
  // Check if referer is from same origin
  if (referer && referer.startsWith(expectedOrigin)) {
    return true
  }
  
  // For API routes, require CSRF token
  if (requestUrl.includes('/api/') && csrfToken) {
    // In production, validate against stored CSRF token
    return csrfToken.length >= 32 // Basic validation
  }
  
  return false
}

function getRateLimitConfig(pathname: string) {
  if (pathname.includes('/auth/')) return RATE_LIMITS.auth
  if (pathname.includes('/api/payments/')) return RATE_LIMITS.payment
  if (pathname.includes('/api/email/')) return RATE_LIMITS.email
  if (pathname.startsWith('/api/')) return RATE_LIMITS.api
  
  return null
}

function isProtectedRoute(pathname: string): boolean {
  return PROTECTED_ROUTES.some(route => pathname.startsWith(route)) ||
         ADMIN_ROUTES.some(route => pathname.startsWith(route)) ||
         Object.values(ROLE_ROUTES).flat().some(route => pathname.startsWith(route))
}

async function checkAuthentication(request: NextRequest): Promise<{
  authenticated: boolean
  user?: any
}> {
  try {
    const supabase = createServerSupabase()
    const { data: { user }, error } = await supabase.auth.getUser()
    
    if (error || !user) {
      return { authenticated: false }
    }
    
    // Get user profile with role information
    const { data: profile } = await supabase
      .from('users')
      .select('*')
      .eq('id', user.id)
      .single()
    
    if (!profile) {
      return { authenticated: false }
    }
    
    // Check if account is verified and active
    if (!profile.is_verified && !profile.email_verified) {
      return { authenticated: false }
    }
    
    return { 
      authenticated: true, 
      user: { 
        ...user, 
        role: profile.role,
        verified: profile.is_verified 
      } 
    }
  } catch (error) {
    console.error('Authentication check failed:', error)
    return { authenticated: false }
  }
}

function hasRequiredRole(pathname: string, user: any): boolean {
  // Check admin routes
  if (ADMIN_ROUTES.some(route => pathname.startsWith(route))) {
    return user.role === 'admin' || user.role === 'superadmin'
  }
  
  // Check role-specific routes
  for (const [role, routes] of Object.entries(ROLE_ROUTES)) {
    if (routes.some(route => pathname.startsWith(route))) {
      // Admin and superadmin have access to all routes
      if (user.role === 'admin' || user.role === 'superadmin') {
        return true
      }
      return user.role === role
    }
  }
  
  return true // Default allow for unspecified routes
}

function logSecurityEvent(request: NextRequest, ip: string, userAgent: string) {
  const { pathname, search } = request.nextUrl
  const method = request.method
  
  // Log suspicious patterns
  const suspiciousPatterns = [
    /\/\.\./,  // Path traversal
    /union.*select/i,  // SQL injection
    /<script/i,  // XSS
    /javascript:/i,  // Javascript injection
    /eval\(/i,  // Code injection
  ]
  
  const fullUrl = pathname + search
  const isSuspicious = suspiciousPatterns.some(pattern => pattern.test(fullUrl))
  
  if (isSuspicious) {
    console.warn('SECURITY ALERT:', {
      timestamp: new Date().toISOString(),
      ip,
      userAgent,
      method,
      url: fullUrl,
      threat: 'Suspicious pattern detected'
    })
  }
  
  // Log failed authentication attempts
  if (pathname.includes('/auth/') && method === 'POST') {
    console.log('Auth attempt:', {
      timestamp: new Date().toISOString(),
      ip,
      userAgent: userAgent.substring(0, 100), // Truncate user agent
      path: pathname
    })
  }
}

export const config = {
  matcher: [
    '/api/:path*',
    '/admin/:path*',
    '/superadmin/:path*',
    '/member/:path*',
    '/affiliate/:path*',
    '/auth/:path*'
  ]
}