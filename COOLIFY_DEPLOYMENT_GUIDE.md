# 🚀 Coolify Deployment Guide - Next.js Application

## ✅ Database Status: DEPLOYED
Your Supabase database is ready with all tables, RLS policies, and 9 courses loaded!

---

## 📋 NEXT.JS DEPLOYMENT TO COOLIFY

### Step 1: Create New Service in Coolify

1. **Go to your Coolify dashboard**
2. **Click "New Service"**
3. **Select "Next.js" as the service type**

### Step 2: Configure Git Repository

**Repository Settings:**
- **Git URL**: Use this repository (or your fork)
- **Branch**: `main` or `master`
- **Build Path**: `/` (root directory)

### Step 3: Configure Build Settings

**Build Configuration:**
```yaml
Build Command: npm run build
Start Command: npm start
Install Command: npm install
Port: 3000
```

### Step 4: Set Environment Variables

**Copy ALL of these to your Coolify service environment:**

```bash
# Supabase Configuration (Your deployed database)
NEXT_PUBLIC_SUPABASE_URL=http://supabasekong-e80kg080cggoo488kggo844s.31.97.193.90.sslip.io
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJpc3MiOiJzdXBhYmFzZSIsImlhdCI6MTc1NDEyOTIyMCwiZXhwIjo0OTA5ODAyODIwLCJyb2xlIjoiYW5vbiJ9.eUXrs8qBTD30QtjU2b5SU2ruxRAaV_oylmCphODV9Cw
SUPABASE_SERVICE_ROLE_KEY=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJpc3MiOiJzdXBhYmFzZSIsImlhdCI6MTc1NDEyOTIyMCwiZXhwIjo0OTA5ODAyODIwLCJyb2xlIjoic2VydmljZV9yb2xlIn0.BpqDOvOMjNOaf_D3iG6AxLwUd4LLagfhJSkmR5QSUvg

# Payment Configuration (Your Paystack keys)
PAYSTACK_SECRET_KEY=sk_live_acf29558806d040533a6faf143b433be395e78b7
PAYSTACK_PUBLIC_KEY=pk_live_bdccffa2a0c4ac7141d3f2661df6637e63884c84
NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY=pk_live_bdccffa2a0c4ac7141d3f2661df6637e63884c84

# Email Configuration (Your Brevo key)
BREVO_API_KEY=your_brevo_api_key_here
SMTP_FROM_EMAIL=noreply@internetbusiness.school
SMTP_FROM_NAME=Internet Business School

# Application Configuration
NEXT_PUBLIC_APP_URL=https://internetbusiness.school
NEXT_PUBLIC_APP_NAME=Internet Business School
NEXT_PUBLIC_APP_DESCRIPTION=Complete online courses for digital entrepreneurs
NODE_ENV=production

# Security Configuration (IMPORTANT: Generate new random values!)
NEXTAUTH_SECRET=CHANGE_THIS_TO_RANDOM_32_CHAR_STRING_1234567890
NEXTAUTH_URL=https://internetbusiness.school
AFFILIATE_SECRET=CHANGE_THIS_TO_ANOTHER_RANDOM_STRING_1234567
JWT_SECRET=CHANGE_THIS_TO_YOUR_JWT_SECRET_KEY_12345678
```

### Step 5: Configure Domain

**In Coolify:**
1. Go to your service settings
2. Add domain: `internetbusiness.school`
3. Enable SSL/HTTPS (Let's Encrypt)
4. Configure DNS:
   - Add A record pointing to your Coolify server IP
   - Or use Coolify's provided subdomain first for testing

### Step 6: Deploy

1. **Click "Deploy"** in Coolify
2. **Monitor the build logs** for any errors
3. **Wait for deployment** (usually 5-10 minutes)

---

## ✅ POST-DEPLOYMENT VERIFICATION

### Test These Features:

1. **Homepage** - https://internetbusiness.school
   - [ ] Brand colors and typography load correctly
   - [ ] Course cards display with Nigerian prices
   - [ ] Navigation works smoothly

2. **Authentication**
   - [ ] Sign up with email
   - [ ] Verify email (check Brevo)
   - [ ] Login/logout works

3. **Course Features**
   - [ ] Browse all 9 courses
   - [ ] View individual course pages
   - [ ] See course sections (if enrolled)

4. **Payment Integration**
   - [ ] Add course to cart
   - [ ] Proceed to Paystack checkout
   - [ ] Complete test payment (use Paystack test mode first)

5. **Affiliate System**
   - [ ] Apply for affiliate program
   - [ ] Generate affiliate links
   - [ ] Track clicks and conversions

6. **Member Dashboard**
   - [ ] View enrolled courses
   - [ ] Track progress
   - [ ] Download certificates

---

## 🔧 TROUBLESHOOTING

### Common Issues:

**Build Fails:**
- Check Node version (needs 18+)
- Verify all environment variables are set
- Check build logs for specific errors

**Database Connection Issues:**
- Verify Supabase URL is accessible from Coolify
- Check service role key is correct
- Ensure network allows connection

**Payment Not Working:**
- Verify Paystack keys are production keys
- Check webhook configuration in Paystack dashboard
- Add webhook URL: `https://internetbusiness.school/api/webhooks/paystack`

**Email Not Sending:**
- Verify Brevo API key
- Check sender domain is verified in Brevo
- Test with Brevo's email tester

---

## 🎯 FINAL CHECKLIST

Before going live:

- [ ] All environment variables configured
- [ ] Domain DNS configured correctly
- [ ] SSL certificate active
- [ ] Test user journey (signup → purchase → access)
- [ ] Paystack webhook configured
- [ ] Email delivery tested
- [ ] Admin account created
- [ ] Backup strategy in place

---

## 🎉 LAUNCH READY!

Once deployed, your Internet Business School will be:

- **Live at**: https://internetbusiness.school
- **Accepting payments** via Paystack
- **Tracking affiliates** automatically
- **Sending emails** through Brevo
- **Secured** with enterprise-level protection

**Need the code?** The entire codebase is in this repository, ready to deploy!

---

## 📞 Support Resources

- **Coolify Docs**: https://coolify.io/docs
- **Supabase Docs**: https://supabase.com/docs
- **Paystack Docs**: https://paystack.com/docs
- **Brevo Docs**: https://developers.brevo.com

Your platform is production-ready and waiting to generate revenue! 🚀💰