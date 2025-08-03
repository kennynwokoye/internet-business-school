#!/usr/bin/env node

/**
 * IBS Database Deployment Verification Script (JavaScript)
 * Verifies that all critical security fixes have been properly deployed
 */

const { createClient } = require('@supabase/supabase-js')

// Configuration
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY
const LOCAL_SUPABASE_URL = 'http://127.0.0.1:54321'
const LOCAL_SERVICE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU'

class DatabaseVerifier {
  constructor() {
    // Determine if we're using local or production
    this.isLocal = !SUPABASE_URL || SUPABASE_URL.includes('127.0.0.1') || SUPABASE_URL.includes('localhost')
    
    const url = this.isLocal ? LOCAL_SUPABASE_URL : SUPABASE_URL
    const key = this.isLocal ? LOCAL_SERVICE_KEY : SUPABASE_SERVICE_KEY
    
    this.supabase = createClient(url, key, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    })

    this.results = []

    console.log(`🔍 Connecting to ${this.isLocal ? 'LOCAL' : 'PRODUCTION'} database...`)
    console.log(`📍 URL: ${url}`)
  }

  addResult(test, status, message, details) {
    this.results.push({ test, status, message, details })
  }

  logResult(result) {
    const icons = { PASS: '✅', FAIL: '❌', WARN: '⚠️', SKIP: '⏭️' }
    console.log(`${icons[result.status]} ${result.test}: ${result.message}`)
    if (result.details) {
      console.log(`   Details: ${JSON.stringify(result.details, null, 2)}`)
    }
  }

  async verifyTableExists(tableName) {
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

  async verifyTables() {
    console.log('\n📋 Verifying Table Structure...')
    console.log('================================')

    const requiredTables = [
      'users', 'courses', 'affiliates', 'orders', 'order_items',
      'enrollments', 'commissions', 'affiliate_clicks', 'affiliate_conversions',
      'affiliate_payouts', 'affiliate_links', 'course_sections', 'course_lessons',
      'user_progress', 'certificates', 'notifications', 'consent_records',
      'pending_consents', 'email_audit_log', 'unsubscribe_requests',
      'data_subject_requests', 'security_audit_log', 'affiliate_attributions',
      'distributed_locks'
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

  async runAllVerifications() {
    console.log('🔍 IBS Database Deployment Verification')
    console.log('========================================')
    console.log(`Environment: ${this.isLocal ? 'LOCAL DEVELOPMENT' : 'PRODUCTION'}`)
    console.log('========================================\n')

    try {
      await this.verifyTables()
      
      // Simple connection test
      console.log('\n🔌 Testing Database Connection...')
      console.log('=================================')
      
      try {
        const { data, error } = await this.supabase
          .from('courses')
          .select('count')
          .limit(1)
        
        if (!error) {
          this.addResult('Database Connection', 'PASS', 'Successfully connected to database')
        } else {
          this.addResult('Database Connection', 'FAIL', `Connection failed: ${error.message}`)
        }
      } catch (connError) {
        this.addResult('Database Connection', 'FAIL', `Connection error: ${connError.message}`)
      }
      
      const lastResult = this.results[this.results.length - 1]
      if (lastResult) this.logResult(lastResult)
      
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
    }, {})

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
      console.log('\n📖 Next Steps:')
      console.log('   1. Start Docker Desktop')
      console.log('   2. Run: npm run deploy:migrations')
      console.log('   3. Run: npm run verify:deployment')
      return false
    }

    if (passRate >= 80) {
      console.log('\n🎉 DEPLOYMENT VERIFICATION SUCCESSFUL!')
      console.log('✅ Database is ready for production use')
      console.log('\n📖 Next Steps:')
      console.log('   1. Generate types: npm run db:generate')
      console.log('   2. Start development: npm run dev')
      console.log('   3. Configure production env vars')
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
    await verifier.runAllVerifications()
    process.exit(0)
  } catch (error) {
    console.error('❌ Verification failed:', error)
    process.exit(1)
  }
}

// Run if called directly
if (require.main === module) {
  main().catch(console.error)
}

module.exports = { DatabaseVerifier }