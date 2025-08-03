// Enhanced input validation middleware for API routes
import { NextRequest } from 'next/server'
import { validateInput } from '@/lib/supabase'
import { SecurityUtils, RequestValidator } from '@/lib/security-enhanced'
import crypto from 'crypto'

export interface ValidationError {
  field: string
  message: string
}

export class InputValidator {
  private errors: ValidationError[] = []

  validateEmail(email: string, fieldName = 'email'): this {
    if (!email) {
      this.errors.push({ field: fieldName, message: `${fieldName} is required` })
    } else if (!validateInput.email(email)) {
      this.errors.push({ field: fieldName, message: `Invalid ${fieldName} format` })
    }
    return this
  }

  validateUUID(id: string, fieldName = 'id'): this {
    if (!id) {
      this.errors.push({ field: fieldName, message: `${fieldName} is required` })
    } else if (!validateInput.uuid(id)) {
      this.errors.push({ field: fieldName, message: `Invalid ${fieldName} format` })
    }
    return this
  }

  validateAmount(amount: number, fieldName = 'amount'): this {
    if (amount === undefined || amount === null) {
      this.errors.push({ field: fieldName, message: `${fieldName} is required` })
    } else if (!validateInput.amount(amount)) {
      this.errors.push({ field: fieldName, message: `Invalid ${fieldName} - must be positive and reasonable` })
    }
    return this
  }

  validatePercentage(percentage: number, fieldName = 'percentage'): this {
    if (percentage === undefined || percentage === null) {
      this.errors.push({ field: fieldName, message: `${fieldName} is required` })
    } else if (!validateInput.percentage(percentage)) {
      this.errors.push({ field: fieldName, message: `Invalid ${fieldName} - must be between 0 and 100` })
    }
    return this
  }

  validateTrackingCode(code: string, fieldName = 'trackingCode'): this {
    if (!code) {
      this.errors.push({ field: fieldName, message: `${fieldName} is required` })
    } else if (!validateInput.trackingCode(code)) {
      this.errors.push({ field: fieldName, message: `Invalid ${fieldName} - only alphanumeric, dash, and underscore allowed` })
    }
    return this
  }

  validateString(value: string, fieldName: string, minLength = 1, maxLength = 255): this {
    if (!value) {
      this.errors.push({ field: fieldName, message: `${fieldName} is required` })
    } else if (value.length < minLength) {
      this.errors.push({ field: fieldName, message: `${fieldName} must be at least ${minLength} characters` })
    } else if (value.length > maxLength) {
      this.errors.push({ field: fieldName, message: `${fieldName} must be no more than ${maxLength} characters` })
    } else {
      // Check for suspicious patterns
      const suspiciousPatterns = [
        /<script/i,           // XSS
        /javascript:/i,       // JavaScript injection
        /on\w+\s*=/i,        // Event handlers
        /expression\s*\(/i,   // CSS expression
        /vbscript:/i,        // VBScript
        /data:.*script/i     // Data URLs with script
      ]
      
      for (const pattern of suspiciousPatterns) {
        if (pattern.test(value)) {
          this.errors.push({ field: fieldName, message: `${fieldName} contains suspicious content` })
          break
        }
      }
    }
    return this
  }

  // Enhanced HTML content validation
  validateHTMLContent(value: string, fieldName: string): this {
    if (!value) {
      this.errors.push({ field: fieldName, message: `${fieldName} is required` })
    } else {
      // Sanitize and validate HTML content
      const sanitized = SecurityUtils.sanitizeHTML(value)
      if (sanitized !== value) {
        this.errors.push({ field: fieldName, message: `${fieldName} contains unsafe HTML content` })
      }
    }
    return this
  }

  // URL validation with security checks
  validateURL(value: string, fieldName: string): this {
    if (!value) {
      this.errors.push({ field: fieldName, message: `${fieldName} is required` })
    } else {
      const sanitized = SecurityUtils.sanitizeURL(value)
      if (!sanitized) {
        this.errors.push({ field: fieldName, message: `${fieldName} is not a valid URL` })
      }
    }
    return this
  }

  // Phone number validation
  validatePhoneNumber(value: string, fieldName = 'phone'): this {
    if (!value) {
      this.errors.push({ field: fieldName, message: `${fieldName} is required` })
    } else {
      // Nigerian phone number format
      const phoneRegex = /^(\+234|234|0)?[7-9][0-1]\d{8}$/
      if (!phoneRegex.test(value.replace(/\s/g, ''))) {
        this.errors.push({ field: fieldName, message: `Invalid ${fieldName} format` })
      }
    }
    return this
  }

  // Enhanced password validation
  validatePassword(value: string, fieldName = 'password'): this {
    if (!value) {
      this.errors.push({ field: fieldName, message: `${fieldName} is required` })
    } else {
      const minLength = 8
      const errors: string[] = []

      if (value.length < minLength) {
        errors.push(`at least ${minLength} characters`)
      }
      if (!/[A-Z]/.test(value)) {
        errors.push('at least one uppercase letter')
      }
      if (!/[a-z]/.test(value)) {
        errors.push('at least one lowercase letter')
      }
      if (!/\d/.test(value)) {
        errors.push('at least one number')
      }
      if (!/[!@#$%^&*(),.?":{}|<>]/.test(value)) {
        errors.push('at least one special character')
      }

      if (errors.length > 0) {
        this.errors.push({ 
          field: fieldName, 
          message: `${fieldName} must contain ${errors.join(', ')}` 
        })
      }
    }
    return this
  }

  validateNumber(value: number, fieldName: string, min?: number, max?: number): this {
    if (value === undefined || value === null) {
      this.errors.push({ field: fieldName, message: `${fieldName} is required` })
    } else if (typeof value !== 'number' || !Number.isFinite(value)) {
      this.errors.push({ field: fieldName, message: `${fieldName} must be a valid number` })
    } else {
      if (min !== undefined && value < min) {
        this.errors.push({ field: fieldName, message: `${fieldName} must be at least ${min}` })
      }
      if (max !== undefined && value > max) {
        this.errors.push({ field: fieldName, message: `${fieldName} must be no more than ${max}` })
      }
    }
    return this
  }

  getErrors(): ValidationError[] {
    return this.errors
  }

  hasErrors(): boolean {
    return this.errors.length > 0
  }

  getFirstError(): string | null {
    return this.errors.length > 0 ? this.errors[0].message : null
  }

  clear(): this {
    this.errors = []
    return this
  }
}

// Rate limiting helper
export class RateLimiter {
  private static requests: Map<string, number[]> = new Map()

  static checkRate(identifier: string, maxRequests: number, windowMs: number): boolean {
    const now = Date.now()
    const windowStart = now - windowMs
    
    if (!this.requests.has(identifier)) {
      this.requests.set(identifier, [])
    }
    
    const requests = this.requests.get(identifier)!
    
    // Remove old requests outside the window
    const validRequests = requests.filter(time => time > windowStart)
    
    if (validRequests.length >= maxRequests) {
      return false // Rate limit exceeded
    }
    
    // Add current request
    validRequests.push(now)
    this.requests.set(identifier, validRequests)
    
    return true
  }
}

// Security headers helper
export function addSecurityHeaders(response: Response): Response {
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('X-Frame-Options', 'DENY')
  response.headers.set('X-XSS-Protection', '1; mode=block')
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  response.headers.set('Content-Security-Policy', "default-src 'self'")
  
  return response
}

// Request sanitizer
export function sanitizeRequest(request: NextRequest): {
  ip: string | null
  userAgent: string | null
  origin: string | null
} {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 
           request.headers.get('x-real-ip') || 
           null
  
  const userAgent = request.headers.get('user-agent')?.substring(0, 500) || null
  const origin = request.headers.get('origin')?.substring(0, 100) || null
  
  return { ip, userAgent, origin }
}