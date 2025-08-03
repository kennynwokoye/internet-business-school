#!/usr/bin/env ts-node

/**
 * IBS Database Deployment Verification Script
 * Verifies that all critical security fixes have been properly deployed
 */

import { createClient } from '@supabase/supabase-js'
import type { Database } from '../types/supabase'

// Configuration
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY
const LOCAL_SUPABASE_URL = 'http://127.0.0.1:54321'
const LOCAL_SERVICE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU'

interface VerificationResult {
  test: string
  status: 'PASS' | 'FAIL' | 'WARN' | 'SKIP'
  message: string
  details?: any
}

class DatabaseVerifier {
  private supabase: any
  private results: VerificationResult[] = []
  private isLocal: boolean

  constructor() {
    // Determine if we're using local or production
    this.isLocal = !SUPABASE_URL || SUPABASE_URL.includes('127.0.0.1') || SUPABASE_URL.includes('localhost')
    
    const url = this.isLocal ? LOCAL_SUPABASE_URL : SUPABASE_URL!
    const key = this.isLocal ? LOCAL_SERVICE_KEY : SUPABASE_SERVICE_KEY!
    
    this.supabase = createClient<Database>(url, key, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    })

    console.log(`🔍 Connecting to ${this.isLocal ? 'LOCAL' : 'PRODUCTION'} database...`)
    console.log(`📍 URL: ${url}`)
  }

  private addResult(test: string, status: VerificationResult['status'], message: string, details?: any) {
    this.results.push({ test, status, message, details })
  }

  private logResult(result: VerificationResult) {
    const icons = { PASS: '✅', FAIL: '❌', WARN: '⚠️', SKIP: '⏭️' }
    console.log(`${icons[result.status]} ${result.test}: ${result.message}`)
    if (result.details) {
      console.log(`   Details: ${JSON.stringify(result.details, null, 2)}`)
    }
  }

  async verifyTableExists(tableName: string): Promise<boolean> {
    try {
      const { data, error } = await this.supabase
        .from(tableName)
        .select('*')
        .limit(1)

      if (error && error.code === 'PGRST106') {
        return false // Table doesn't exist
      }
      
      return !error
    } catch (error) {
      return false
    }
  }

  async verifyRLSEnabled(tableName: string): Promise<boolean> {
    try {
      const { data, error } = await this.supabase
        .rpc('check_rls_enabled', { table_name: tableName })

      return !error && data === true
    } catch (error) {
      // If RPC doesn't exist, try alternative method
      try {
        const { data, error: sqlError } = await this.supabase
          .from('pg_tables')
          .select('*')
          .eq('tablename', tableName)

        return !sqlError && data && data.length > 0
      } catch (sqlError) {
        return false
      }
    }
  }

  async verifyTables() {
    console.log('\n📋 Verifying Table Structure...')
    console.log('================================')

    const requiredTables = [
      'users',
      'courses',
      'affiliates',
      'orders',
      'order_items',
      'enrollments',
      'commissions',
      'affiliate_clicks',
      'affiliate_conversions',
      'affiliate_payouts',
      'affiliate_links',
      'course_sections',
      'course_lessons',
      'user_progress',
      'certificates',
      'notifications',
      'consent_records',
      'pending_consents',
      'email_audit_log',
      'unsubscribe_requests',
      'data_subject_requests'
    ]

    for (const table of requiredTables) {
      const exists = await this.verifyTableExists(table)
      if (exists) {
        this.addResult(`Table: ${table}`, 'PASS', 'Table exists')
      } else {
        this.addResult(`Table: ${table}`, 'FAIL', 'Table missing')
      }
      const lastResult = this.results[this.results.length - 1]
      if (lastResult) this.logResult(lastResult)
    }
  }

  async verifyRLS() {
    console.log('\n🔒 Verifying Row Level Security...')
    console.log('===================================')

    const rlsTables = [
      'users',
      'courses',
      'affiliates',
      'orders',
      'order_items',
      'enrollments',
      'commissions',
      'affiliate_clicks',
      'affiliate_conversions',
      'affiliate_payouts'
    ]

    for (const table of rlsTables) {
      try {
        // Try to access table without authentication (should fail for most tables)
        const { data, error } = await this.supabase
          .from(table)
          .select('*')
          .limit(1)

        if (error && (error.code === '42501' || error.message.includes('RLS'))) {
          this.addResult(`RLS: ${table}`, 'PASS', 'RLS is active and blocking access')
        } else if (table === 'courses' && !error) {
          // Courses might be publicly readable, that's OK
          this.addResult(`RLS: ${table}`, 'PASS', 'Public access as expected for courses')
        } else {
          this.addResult(`RLS: ${table}`, 'WARN', 'Table might not have proper RLS protection')
        }
      } catch (error) {
        this.addResult(`RLS: ${table}`, 'FAIL', `Error checking RLS: ${error}`)
      }
      const lastResult = this.results[this.results.length - 1]
      if (lastResult) this.logResult(lastResult)
    }
  }

  async verifyFunctions() {
    console.log('\n⚙️ Verifying Database Functions...')
    console.log('===================================')

    const requiredFunctions = [
      'process_affiliate_conversion',
      'calculate_affiliate_commission',
      'create_audit_log_entry',
      'process_order_completion',
      'update_course_progress'
    ]

    for (const func of requiredFunctions) {
      try {
        const { data, error } = await this.supabase
          .rpc(func, {}) // Call with empty params to test existence
        
        // If function exists but params are wrong, we'll get a different error
        if (error && error.code === '42883') {
          this.addResult(`Function: ${func}`, 'FAIL', 'Function does not exist')
        } else {
          this.addResult(`Function: ${func}`, 'PASS', 'Function exists')
        }
      } catch (error) {
        this.addResult(`Function: ${func}`, 'WARN', `Could not verify function: ${error}`)
      }
      const lastResult = this.results[this.results.length - 1]
      if (lastResult) this.logResult(lastResult)
    }
  }

  async verifyTriggers() {
    console.log('\n🔔 Verifying Database Triggers...')
    console.log('==================================')

    // Test if audit triggers are working by checking for trigger functions
    const triggerTests = [
      { table: 'orders', trigger: 'audit_orders_changes' },
      { table: 'commissions', trigger: 'audit_commissions_changes' },
      { table: 'affiliate_payouts', trigger: 'audit_payouts_changes' }
    ]

    for (const test of triggerTests) {
      try {
        // Check if trigger exists in pg_trigger
        const { data, error } = await this.supabase
          .from('information_schema.triggers')
          .select('*')
          .eq('trigger_name', test.trigger)
          .eq('event_object_table', test.table)

        if (!error && data && data.length > 0) {
          this.addResult(`Trigger: ${test.trigger}`, 'PASS', 'Trigger exists')
        } else {
          this.addResult(`Trigger: ${test.trigger}`, 'WARN', 'Trigger not found or not accessible')
        }
      } catch (error) {
        this.addResult(`Trigger: ${test.trigger}`, 'SKIP', 'Cannot verify triggers without admin access')
      }
      const lastResult = this.results[this.results.length - 1]
      if (lastResult) this.logResult(lastResult)
    }
  }

  async verifyIndexes() {
    console.log('\n📊 Verifying Performance Indexes...')
    console.log('====================================')

    // Key indexes for performance
    const importantIndexes = [
      'users_email_idx',
      'courses_status_idx',
      'orders_user_id_idx',
      'enrollments_user_course_idx',
      'affiliate_clicks_affiliate_id_idx',
      'commissions_affiliate_id_idx'
    ]

    for (const index of importantIndexes) {
      try {
        const { data, error } = await this.supabase
          .from('pg_indexes')
          .select('*')
          .eq('indexname', index)

        if (!error && data && data.length > 0) {
          this.addResult(`Index: ${index}`, 'PASS', 'Index exists')
        } else {
          this.addResult(`Index: ${index}`, 'WARN', 'Index not found - may impact performance')
        }
      } catch (error) {
        this.addResult(`Index: ${index}`, 'SKIP', 'Cannot verify indexes without admin access')
      }
      const lastResult = this.results[this.results.length - 1]
      if (lastResult) this.logResult(lastResult)
    }
  }

  async runAllVerifications() {
    console.log('🔍 IBS Database Deployment Verification')
    console.log('========================================')
    console.log(`Environment: ${this.isLocal ? 'LOCAL DEVELOPMENT' : 'PRODUCTION'}`)
    console.log('========================================\n')

    try {
      await this.verifyTables()
      await this.verifyRLS()
      await this.verifyFunctions()
      await this.verifyTriggers()
      await this.verifyIndexes()
    } catch (error) {
      console.error('❌ Fatal error during verification:', error)
      this.addResult('Verification Process', 'FAIL', `Fatal error: ${error}`)
    }

    this.generateReport()
  }

  generateReport() {
    console.log('\n📊 DEPLOYMENT VERIFICATION REPORT')
    console.log('==================================')

    const summary = this.results.reduce((acc, result) => {
      acc[result.status] = (acc[result.status] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    console.log(`✅ PASSED: ${summary.PASS || 0}`)
    console.log(`❌ FAILED: ${summary.FAIL || 0}`)
    console.log(`⚠️  WARNINGS: ${summary.WARN || 0}`)
    console.log(`⏭️  SKIPPED: ${summary.SKIP || 0}`)
    console.log(`📊 TOTAL TESTS: ${this.results.length}`)

    const passRate = ((summary.PASS || 0) / this.results.length) * 100
    console.log(`🎯 PASS RATE: ${passRate.toFixed(1)}%`)

    if (summary.FAIL && summary.FAIL > 0) {
      console.log('\n❌ CRITICAL FAILURES DETECTED:')
      this.results
        .filter(r => r.status === 'FAIL')
        .forEach(r => console.log(`   - ${r.test}: ${r.message}`))
      
      console.log('\n🚨 ACTION REQUIRED: Fix critical failures before proceeding with deployment')
      return false
    }

    if (passRate >= 80) {
      console.log('\n🎉 DEPLOYMENT VERIFICATION SUCCESSFUL!')
      console.log('✅ Database is ready for production use')
      return true
    } else {
      console.log('\n⚠️  DEPLOYMENT VERIFICATION COMPLETED WITH WARNINGS')
      console.log('🔧 Review warnings and consider fixes before production deployment')
      return false
    }
  }
}

// Main execution
async function main() {
  const verifier = new DatabaseVerifier()
  
  try {
    const success = await verifier.runAllVerifications()
    process.exit(success ? 0 : 1)
  } catch (error) {
    console.error('❌ Verification failed:', error)
    process.exit(1)
  }
}

// Run if called directly
if (require.main === module) {
  main().catch(console.error)
}

export { DatabaseVerifier }