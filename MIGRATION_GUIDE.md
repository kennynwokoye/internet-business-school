# Firebase to Supabase Migration Guide

This guide provides step-by-step instructions for migrating IBS Launchpad from Firebase to Supabase on Hostinger VPS with Coolify.

## Prerequisites

- Hostinger VPS with Docker installed
- Coolify deployed and running at http://31.97.193.90:8000/
- Supabase instance deployed via Coolify
- Access to Firebase project with admin privileges
- All environment variables configured

## Phase 1: Infrastructure Setup

### 1.1 Deploy Supabase on Coolify

1. Access Coolify dashboard at http://31.97.193.90:8000/
2. Create new service: "Supabase"
3. Use Docker Compose deployment
4. Configure environment variables (see .env.supabase.example)

### 1.2 Configure Supabase Services

Access Supabase at your configured URL and:
1. Enable Auth providers (Google OAuth)
2. Create storage buckets: `course-materials`
3. Configure RLS policies
4. Set up Edge Functions

## Phase 2: Database Migration

### 2.1 Run Database Schema Migration

1. Connect to your Supabase PostgreSQL instance
2. Execute migration files:
   ```bash
   psql -h your-supabase-host -U postgres -d postgres -f migrations/001_initial_schema.sql
   psql -h your-supabase-host -U postgres -d postgres -f migrations/002_row_level_security.sql
   ```

### 2.2 Export Data from Firebase

1. Set up environment variables with Firebase credentials
2. Run Firebase export:
   ```bash
   npm run migrate:export
   ```

### 2.3 Import Data to Supabase

1. Configure Supabase environment variables
2. Run Supabase import:
   ```bash
   npm run migrate:import
   ```

## Phase 3: Storage Migration

### 3.1 Migrate Files from Firebase Storage

```bash
npm run migrate:storage
```

This will:
- Download all files from Firebase Storage
- Upload them to Supabase Storage
- Update database URLs
- Generate migration log

## Phase 4: Application Updates

### 4.1 Install Dependencies

```bash
npm install
```

### 4.2 Update Environment Variables

Create `.env.local` with Supabase configuration based on `.env.supabase.example`

## Phase 5: API Server Deployment

### 5.1 Deploy Express API Server

```bash
npm run deploy:production
```

### 5.2 Update Webhook Endpoints

Update webhook URLs in:
1. Paystack Dashboard: `https://your-domain.com/api/webhooks/paystack`
2. Stripe Dashboard: `https://your-domain.com/api/webhooks/stripe`

## Phase 6: Testing & Validation

### 6.1 Functional Testing

Test all major features:
- [ ] User authentication (login/logout)
- [ ] Course enrollment and access
- [ ] Payment processing (Paystack/Stripe)
- [ ] Affiliate tracking and commissions
- [ ] Certificate generation
- [ ] Admin dashboard functionality
- [ ] Email notifications

## Phase 7: Go Live

### 7.1 DNS Configuration

Update DNS records to point to new infrastructure:
```
A    @              31.97.193.90
A    www            31.97.193.90
```

### 7.2 SSL Certificate Setup

Configure SSL certificates in Coolify for:
- Main domain: `internetbusiness.school`

## Cost Comparison

### Before (Firebase)
- Firestore: ~$100-200/month
- Functions: ~$50-100/month
- Storage: ~$25-50/month
- **Total: ~$175-350/month**

### After (Hostinger + Supabase)
- Hostinger VPS: ~$30-50/month
- Bandwidth: ~$20-30/month
- **Total: ~$50-80/month**

**Estimated Savings: 70-80% reduction**

## Support

- Infrastructure: Hostinger Support
- Application: Development Team
- Database: Supabase Community
- Deployment: Coolify Documentation

---

**Migration completed successfully!** 🎉

Your IBS Launchpad platform is now running on a more cost-effective and scalable infrastructure.