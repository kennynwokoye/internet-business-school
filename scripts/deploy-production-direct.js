#!/usr/bin/env node

/**
 * IBS Production Database Migration - Direct PostgreSQL Connection
 * Deploys migrations using direct database connection to Coolify Supabase
 */

const fs = require('fs')
const path = require('path')

// Since we need PostgreSQL client but may not have it installed,
// let's create a simple file-based deployment approach

class DirectDeployer {
  constructor() {
    console.log('🚀 IBS Production Database Migration (File-Based)')
    console.log('=================================================')
    console.log('📦 Creating SQL deployment package...')
    console.log('=================================================\n')
  }

  async createDeploymentPackage() {
    const migrationFiles = [
      'supabase/migrations/20250802_initial_schema.sql',
      'supabase/migrations/20250802_critical_security_fixes.sql', 
      'supabase/migrations/20250802_affiliate_enhancements.sql',
      'supabase/migrations/20250802_payment_security_fixes.sql',
      'supabase/migrations/20250802_email_compliance_gdpr.sql',
      'supabase/migrations/20250802_integration_bug_fixes.sql',
      'supabase/migrations/20250802_comprehensive_security_enhancements.sql'
    ]

    console.log('📋 Combining Migration Files:')
    console.log('==============================')
    
    let combinedSQL = `-- IBS Platform Complete Database Migration
-- Generated: ${new Date().toISOString()}
-- Target: Production Supabase on Coolify
-- 
-- DEPLOYMENT INSTRUCTIONS:
-- 1. Copy this entire SQL content
-- 2. Open your Supabase Studio at: ${process.env.SUPABASE_URL || 'your-supabase-url'}
-- 3. Go to SQL Editor
-- 4. Paste and execute this SQL
-- 
-- Database Connection Details:
-- Host: supabase-db (internal Coolify network)
-- Port: 5432
-- Database: postgres
-- User: postgres
-- Password: cGF7Q3nYYgOPCEhJbo4R63aNG4YUa9ec

-- ============================================================
-- ENABLE REQUIRED EXTENSIONS
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enable Row Level Security
-- (Will be enabled per table in migration files)

-- ============================================================
-- MIGRATION FILES
-- ============================================================

`

    for (const filePath of migrationFiles) {
      const fullPath = path.resolve(filePath)
      
      if (fs.existsSync(fullPath)) {
        const fileName = path.basename(filePath)
        console.log(`✅ Including: ${fileName}`)
        
        const fileContent = fs.readFileSync(fullPath, 'utf8')
        
        combinedSQL += `
-- ============================================================
-- ${fileName.toUpperCase()}
-- ============================================================

${fileContent}

-- End of ${fileName}

`
      } else {
        console.log(`❌ Missing: ${filePath}`)
      }
    }

    // Add final verification queries
    combinedSQL += `
-- ============================================================
-- DEPLOYMENT VERIFICATION QUERIES
-- ============================================================

-- Check that all tables exist
SELECT 
    schemaname,
    tablename,
    tableowner,
    hasindexes,
    hasrules,
    hastriggers,
    rowsecurity
FROM pg_tables 
WHERE schemaname = 'public' 
ORDER BY tablename;

-- Check Row Level Security status
SELECT 
    schemaname,
    tablename,
    rowsecurity as rls_enabled
FROM pg_tables 
WHERE schemaname = 'public' 
    AND rowsecurity = true
ORDER BY tablename;

-- Count records in key tables
SELECT 'courses' as table_name, COUNT(*) as record_count FROM courses
UNION ALL
SELECT 'users', COUNT(*) FROM users  
UNION ALL
SELECT 'affiliates', COUNT(*) FROM affiliates
UNION ALL
SELECT 'orders', COUNT(*) FROM orders
ORDER BY table_name;

-- Check functions exist
SELECT routine_name, routine_type
FROM information_schema.routines
WHERE routine_schema = 'public'
    AND routine_name LIKE '%affiliate%'
    OR routine_name LIKE '%audit%'
ORDER BY routine_name;

-- Deployment complete!
SELECT 'IBS Database Migration Deployment Complete!' as status,
       NOW() as completed_at;
`

    return combinedSQL
  }

  async saveDeploymentFiles() {
    try {
      const combinedSQL = await this.createDeploymentPackage()
      
      // Save combined SQL file
      const outputPath = 'scripts/PRODUCTION_DEPLOYMENT.sql'
      fs.writeFileSync(outputPath, combinedSQL)
      
      console.log(`\n📄 Deployment file created: ${outputPath}`)
      console.log(`📊 File size: ${(fs.statSync(outputPath).size / 1024).toFixed(1)} KB`)
      
      // Create deployment instructions
      const instructions = `# IBS Production Database Deployment Instructions

## 🚀 Quick Deployment (Recommended)

### Option 1: Supabase Studio (GUI)
1. Open Supabase Studio: http://supabasekong-e80kg080cggoo488kggo844s.31.97.193.90.sslip.io
2. Go to **SQL Editor**
3. Copy the entire content from: \`scripts/PRODUCTION_DEPLOYMENT.sql\`
4. Paste into SQL Editor and click **Run**
5. Verify deployment with the verification queries at the end

### Option 2: PostgreSQL CLI (Advanced)
\`\`\`bash
# Connect to your Coolify Supabase database
psql -h supabase-db -p 5432 -U postgres -d postgres

# Execute the deployment file
\\i scripts/PRODUCTION_DEPLOYMENT.sql

# Verify deployment
SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public';
\`\`\`

## 📋 What Gets Deployed

1. **Initial Schema** - Users, courses, orders, affiliates
2. **Security Fixes** - RLS policies, audit logging
3. **Affiliate Enhancements** - Tracking, commissions
4. **Payment Security** - Paystack integration fixes
5. **GDPR Compliance** - Email consent management
6. **Integration Fixes** - Missing tables and functions
7. **Comprehensive Security** - Final hardening

## 🔧 Production Environment Variables

After database deployment, configure these in your Coolify Next.js service:

\`\`\`bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=http://supabasekong-e80kg080cggoo488kggo844s.31.97.193.90.sslip.io
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJpc3MiOiJzdXBhYmFzZSIsImlhdCI6MTc1NDEyOTIyMCwiZXhwIjo0OTA5ODAyODIwLCJyb2xlIjoiYW5vbiJ9.eUXrs8qBTD30QtjU2b5SU2ruxRAaV_oylmCphODV9Cw
SUPABASE_SERVICE_ROLE_KEY=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJpc3MiOiJzdXBhYmFzZSIsImlhdCI6MTc1NDEyOTIyMCwiZXhwIjo0OTA5ODAyODIwLCJyb2xlIjoic2VydmljZV9yb2xlIn0.BpqDOvOMjNOaf_D3iG6AxLwUd4LLagfhJSkmR5QSUvg

# Payment Configuration
PAYSTACK_SECRET_KEY=your_paystack_secret_key
PAYSTACK_PUBLIC_KEY=your_paystack_public_key

# Email Configuration  
BREVO_API_KEY=your_brevo_api_key
SMTP_FROM_EMAIL=noreply@internetbusinessschool.ng

# Security
NEXTAUTH_SECRET=your_random_secret_key
AFFILIATE_SECRET=your_affiliate_tracking_secret

# App Configuration
NEXT_PUBLIC_APP_URL=https://internetbusinessschool.ng
\`\`\`

## ✅ Verification Checklist

After deployment, verify:

- [ ] All 24 tables exist (users, courses, affiliates, etc.)
- [ ] RLS is enabled on sensitive tables
- [ ] Initial course data is loaded (9 courses)
- [ ] Affiliate functions are available
- [ ] Audit logging is working
- [ ] Email compliance tables exist

## 🆘 Troubleshooting

**Connection Issues:**
- Ensure Supabase service is running in Coolify
- Check that Kong gateway is accessible
- Verify JWT tokens are not expired

**Migration Errors:**
- Run migrations one at a time if batch fails
- Check PostgreSQL logs in Coolify
- Ensure postgres user has sufficient permissions

**Next Steps:**
1. Deploy database ✅
2. Configure Next.js environment variables
3. Deploy Next.js application to Coolify
4. Test full platform functionality
`

      fs.writeFileSync('scripts/DEPLOYMENT_INSTRUCTIONS.md', instructions)
      
      console.log('📄 Instructions created: scripts/DEPLOYMENT_INSTRUCTIONS.md')
      
      console.log('\n🎯 NEXT STEPS:')
      console.log('==============')
      console.log('1. 📋 Open: scripts/PRODUCTION_DEPLOYMENT.sql')
      console.log('2. 🌐 Go to Supabase Studio SQL Editor')
      console.log('3. 📋 Copy & paste the SQL content')
      console.log('4. ▶️  Execute the SQL')
      console.log('5. ✅ Verify with the verification queries')
      console.log('\n📖 Full instructions: scripts/DEPLOYMENT_INSTRUCTIONS.md')
      
      return true
    } catch (error) {
      console.error('❌ Error creating deployment files:', error.message)
      return false
    }
  }
}

async function main() {
  const deployer = new DirectDeployer()
  
  try {
    const success = await deployer.saveDeploymentFiles()
    
    if (success) {
      console.log('\n🎉 DEPLOYMENT PACKAGE READY!')
      console.log('✅ Ready for manual deployment to production')
      process.exit(0)
    } else {
      console.log('\n❌ Failed to create deployment package')
      process.exit(1)
    }
    
  } catch (error) {
    console.error('\n❌ Deployment preparation failed:', error.message)
    process.exit(1)
  }
}

if (require.main === module) {
  main().catch(console.error)
}

module.exports = { DirectDeployer }