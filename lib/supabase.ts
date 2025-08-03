import { createClientComponentClient, createServerComponentClient } from '@supabase/auth-helpers-nextjs'
import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import type { Database } from '../types/supabase'

// Client-side Supabase client
export const createClientSupabase = () => {
  return createClientComponentClient<Database>()
}

// Server-side Supabase client
export const createServerSupabase = () => {
  const cookieStore = cookies()
  return createServerComponentClient<Database>({
    cookies: () => cookieStore
  })
}

// Admin client for server-side operations that bypass RLS
// SECURITY WARNING: Only use for admin operations that require bypassing RLS
export const createAdminSupabase = () => {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!
  
  if (!supabaseServiceKey) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY is required for admin operations')
  }
  
  return createClient<Database>(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  })
}

// Secure client for authenticated server operations (respects RLS)
export const createAuthenticatedSupabase = () => {
  const cookieStore = cookies()
  const supabase = createServerComponentClient<Database>({
    cookies: () => cookieStore
  })
  
  return supabase
}

// Input validation helper
export const validateInput = {
  email: (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email) && email.length <= 255
  },
  
  uuid: (id: string): boolean => {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
    return uuidRegex.test(id)
  },
  
  amount: (amount: number): boolean => {
    return typeof amount === 'number' && amount > 0 && amount <= 10000000 && Number.isFinite(amount)
  },
  
  percentage: (percentage: number): boolean => {
    return typeof percentage === 'number' && percentage >= 0 && percentage <= 100
  },
  
  trackingCode: (code: string): boolean => {
    return typeof code === 'string' && code.length > 0 && code.length <= 50 && /^[a-zA-Z0-9_-]+$/.test(code)
  }
}

// Audit logging helper
export const auditLog = {
  logFinancialOperation: async (operation: string, recordId: string, oldData?: any, newData?: any) => {
    try {
      const adminSupabase = createAdminSupabase()
      await adminSupabase.from('audit_log').insert({
        table_name: 'financial_operation',
        operation,
        record_id: recordId,
        old_data: oldData,
        new_data: newData,
        ip_address: null, // Will be filled by trigger
        user_agent: null  // Will be filled by trigger
      })
    } catch (error) {
      console.error('Failed to log audit:', error)
    }
  }
}

// Utility function to handle Supabase errors
export const handleSupabaseError = (error: any) => {
  console.error('Supabase error:', error)
  
  if (error?.code === 'PGRST301') {
    return 'Resource not found'
  }
  
  if (error?.code === '23505') {
    return 'This item already exists'
  }
  
  if (error?.code === '42501') {
    return 'Access denied'
  }
  
  if (error?.code === '23514') {
    return 'Invalid data format or constraint violation'
  }
  
  return error?.message || 'An unexpected error occurred'
}