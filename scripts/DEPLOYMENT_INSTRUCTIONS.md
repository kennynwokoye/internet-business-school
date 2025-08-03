# IBS Production Database Deployment Instructions

## 🚀 Quick Deployment (Recommended)

### Option 1: Supabase Studio (GUI)
1. Open Supabase Studio: http://supabasekong-e80kg080cggoo488kggo844s.31.97.193.90.sslip.io
2. Go to **SQL Editor**
3. Copy the entire content from: `scripts/PRODUCTION_DEPLOYMENT.sql`
4. Paste into SQL Editor and click **Run**
5. Verify deployment with the verification queries at the end

### Option 2: PostgreSQL CLI (Advanced)
```bash
# Connect to your Coolify Supabase database
psql -h supabase-db -p 5432 -U postgres -d postgres

# Execute the deployment file
\i scripts/PRODUCTION_DEPLOYMENT.sql

# Verify deployment
SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public';
```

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

```bash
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
```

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
