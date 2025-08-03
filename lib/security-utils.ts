// Security utilities for the application
import { NextRequest, NextResponse } from 'next/server'
import { createAuthenticatedSupabase, auditLog } from './supabase'

/**
 * Rate limiting configurations
 */
export const RATE_LIMITS = {
  API_GENERAL: { requests: 100, windowMs: 60000 }, // 100 requests per minute
  API_AUTH: { requests: 5, windowMs: 60000 }, // 5 auth requests per minute
  API_PAYMENT: { requests: 10, windowMs: 60000 }, // 10 payment requests per minute
  API_AFFILIATE: { requests: 50, windowMs: 60000 }, // 50 affiliate requests per minute
  CLICK_TRACKING: { requests: 10, windowMs: 60000 }, // 10 clicks per minute per IP
} as const

/**
 * Security headers middleware
 */
export function addSecurityHeaders(response: NextResponse): NextResponse {
  // Prevent MIME type sniffing
  response.headers.set('X-Content-Type-Options', 'nosniff')
  
  // Prevent clickjacking
  response.headers.set('X-Frame-Options', 'DENY')
  
  // XSS protection
  response.headers.set('X-XSS-Protection', '1; mode=block')
  
  // Referrer policy
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  
  // Content Security Policy (basic)
  response.headers.set('Content-Security-Policy', 
    "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline';"
  )
  
  // Remove server information
  response.headers.delete('Server')
  response.headers.delete('X-Powered-By')
  
  return response
}

/**
 * Extract and sanitize client information from request
 */
export function extractClientInfo(request: NextRequest): {
  ip: string
  userAgent: string
  origin: string | null
  referer: string | null
} {
  // Get IP address (handle various proxy headers)
  const forwarded = request.headers.get('x-forwarded-for')
  const realIp = request.headers.get('x-real-ip')
  const cfConnectingIp = request.headers.get('cf-connecting-ip')
  
  let ip = '127.0.0.1'
  if (cfConnectingIp) {
    ip = cfConnectingIp
  } else if (forwarded) {
    ip = forwarded.split(',')[0]?.trim()
  } else if (realIp) {
    ip = realIp
  }
  
  // Sanitize and truncate
  ip = ip.substring(0, 45) // Max IPv6 length
  
  const userAgent = request.headers.get('user-agent')?.substring(0, 500) || 'Unknown'
  const origin = request.headers.get('origin')?.substring(0, 100) || null
  const referer = request.headers.get('referer')?.substring(0, 500) || null
  
  return { ip, userAgent, origin, referer }
}

/**
 * Simple in-memory rate limiter
 */
class MemoryRateLimiter {
  private requests: Map<string, number[]> = new Map()
  
  check(key: string, maxRequests: number, windowMs: number): boolean {
    const now = Date.now()
    const windowStart = now - windowMs
    
    if (!this.requests.has(key)) {
      this.requests.set(key, [])
    }
    
    const keyRequests = this.requests.get(key)!
    
    // Remove old requests outside the window
    const validRequests = keyRequests.filter(time => time > windowStart)
    
    if (validRequests.length >= maxRequests) {
      return false // Rate limit exceeded
    }
    
    // Add current request
    validRequests.push(now)
    this.requests.set(key, validRequests)
    
    // Clean up old entries periodically
    if (Math.random() < 0.01) { // 1% chance
      this.cleanup(windowStart)
    }
    
    return true
  }
  
  private cleanup(cutoff: number): void {
    for (const [key, requests] of this.requests.entries()) {
      const validRequests = requests.filter(time => time > cutoff)
      if (validRequests.length === 0) {
        this.requests.delete(key)
      } else {
        this.requests.set(key, validRequests)
      }
    }
  }
}

export const rateLimiter = new MemoryRateLimiter()

/**
 * Apply rate limiting to a request
 */
export function applyRateLimit(
  request: NextRequest,
  limitConfig: { requests: number; windowMs: number },
  identifier?: string
): { allowed: boolean; response?: NextResponse } {
  const clientInfo = extractClientInfo(request)
  const key = identifier || `${clientInfo.ip}:${request.nextUrl.pathname}`
  
  const allowed = rateLimiter.check(key, limitConfig.requests, limitConfig.windowMs)
  
  if (!allowed) {
    const response = NextResponse.json(
      { error: 'Rate limit exceeded', code: 'RATE_LIMIT_EXCEEDED' },
      { status: 429 }
    )
    
    response.headers.set('X-RateLimit-Limit', limitConfig.requests.toString())
    response.headers.set('X-RateLimit-Remaining', '0')
    response.headers.set('X-RateLimit-Reset', (Date.now() + limitConfig.windowMs).toString())
    
    return { allowed: false, response: addSecurityHeaders(response) }
  }
  
  return { allowed: true }
}

/**
 * Verify request authentication
 */
export async function verifyAuthentication(request: NextRequest): Promise<{
  authenticated: boolean
  user?: { id: string; email: string; role: string }
  response?: NextResponse
}> {
  try {
    const supabase = createAuthenticatedSupabase()
    const { data: { user }, error } = await supabase.auth.getUser()
    
    if (error || !user) {
      const response = NextResponse.json(
        { error: 'Authentication required', code: 'AUTH_REQUIRED' },
        { status: 401 }
      )
      
      return { 
        authenticated: false, 
        response: addSecurityHeaders(response) 
      }
    }
    
    // Get user role from database
    const { data: userData } = await supabase
      .from('users')
      .select('id, email, role')
      .eq('id', user.id)
      .single()
    
    if (!userData) {
      const response = NextResponse.json(
        { error: 'User not found', code: 'USER_NOT_FOUND' },
        { status: 404 }
      )
      
      return { 
        authenticated: false, 
        response: addSecurityHeaders(response) 
      }
    }
    
    return {
      authenticated: true,
      user: {
        id: userData.id,
        email: userData.email,
        role: userData.role
      }
    }
  } catch (error) {
    console.error('Authentication verification error:', error)
    
    const response = NextResponse.json(
      { error: 'Authentication error', code: 'AUTH_ERROR' },
      { status: 500 }
    )
    
    return { 
      authenticated: false, 
      response: addSecurityHeaders(response) 
    }
  }
}

/**
 * Verify admin role
 */
export async function verifyAdminRole(request: NextRequest): Promise<{
  authorized: boolean
  user?: { id: string; email: string; role: string }
  response?: NextResponse
}> {
  const authResult = await verifyAuthentication(request)
  
  if (!authResult.authenticated) {
    return { authorized: false, response: authResult.response }
  }
  
  const user = authResult.user!
  if (user.role !== 'admin' && user.role !== 'superadmin') {
    const response = NextResponse.json(
      { error: 'Admin access required', code: 'ADMIN_REQUIRED' },
      { status: 403 }
    )
    
    return { 
      authorized: false, 
      response: addSecurityHeaders(response) 
    }
  }
  
  return { authorized: true, user }
}

/**
 * Log security events
 */
export async function logSecurityEvent(
  event: string,
  details: any,
  request: NextRequest,
  userId?: string
): Promise<void> {
  try {
    const clientInfo = extractClientInfo(request)
    
    await auditLog.logFinancialOperation('SECURITY_EVENT', event, null, {
      event,
      details,
      user_id: userId,
      ip: clientInfo.ip,
      user_agent: clientInfo.userAgent,
      origin: clientInfo.origin,
      referer: clientInfo.referer,
      timestamp: new Date().toISOString(),
      path: request.nextUrl.pathname
    })
  } catch (error) {
    console.error('Failed to log security event:', error)
  }
}

/**
 * Sanitize input to prevent XSS
 */
export function sanitizeString(input: string, maxLength = 1000): string {
  if (typeof input !== 'string') {
    return ''
  }
  
  // Remove HTML tags and limit length
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<[^>]*>/g, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '')
    .substring(0, maxLength)
    .trim()
}

/**
 * Validate and sanitize email
 */
export function sanitizeEmail(email: string): string | null {
  if (typeof email !== 'string') {
    return null
  }
  
  email = email.toLowerCase().trim()
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email) || email.length > 255) {
    return null
  }
  
  return email
}

/**
 * Generate secure random token
 */
export function generateSecureToken(length = 32): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  let result = ''
  
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  
  return result
}

export default {
  RATE_LIMITS,
  addSecurityHeaders,
  extractClientInfo,
  applyRateLimit,
  verifyAuthentication,
  verifyAdminRole,
  logSecurityEvent,
  sanitizeString,
  sanitizeEmail,
  generateSecureToken
}