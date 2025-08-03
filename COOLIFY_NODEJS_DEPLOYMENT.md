# 🚀 Coolify Deployment Guide - Node.js Service Type

## ✅ Database Status: DEPLOYED
Your Supabase database is ready with all tables, RLS policies, and 9 courses loaded!

---

## 📋 DEPLOYMENT OPTIONS

Since Coolify doesn't have a specific Next.js service type, you have **TWO OPTIONS**:

### Option A: Node.js Service (Recommended - Simpler)
### Option B: Docker Service (More Control)

---

## 🎯 OPTION A: DEPLOY AS NODE.JS SERVICE (RECOMMENDED)

### Step 1: Create New Service in Coolify

1. **Go to your Coolify dashboard**
2. **Click "New Service"**
3. **Select "Node.js"** as the service type

### Step 2: Configure Git Repository

**Repository Settings:**
- **Git URL**: Use this repository URL (or your fork)
- **Branch**: `main` or `master`
- **Base Directory**: `/` (leave empty for root)

### Step 3: Configure Build Settings

**IMPORTANT Build Configuration for Node.js:**
```yaml
Build Command: npm ci && npm run build
Start Command: npm start
Install Command: echo "Dependencies installed in build command"
Port: 3000
Health Check Path: /api/health
```

### Step 4: Set Environment Variables

**Click "Environment Variables" and add ALL of these:**

```bash
# Node.js Configuration
NODE_ENV=production
PORT=3000

# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=http://supabasekong-e80kg080cggoo488kggo844s.31.97.193.90.sslip.io
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJpc3MiOiJzdXBhYmFzZSIsImlhdCI6MTc1NDEyOTIyMCwiZXhwIjo0OTA5ODAyODIwLCJyb2xlIjoiYW5vbiJ9.eUXrs8qBTD30QtjU2b5SU2ruxRAaV_oylmCphODV9Cw
SUPABASE_SERVICE_ROLE_KEY=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJpc3MiOiJzdXBhYmFzZSIsImlhdCI6MTc1NDEyOTIyMCwiZXhwIjo0OTA5ODAyODIwLCJyb2xlIjoic2VydmljZV9yb2xlIn0.BpqDOvOMjNOaf_D3iG6AxLwUd4LLagfhJSkmR5QSUvg

# Payment Configuration
PAYSTACK_SECRET_KEY=sk_live_acf29558806d040533a6faf143b433be395e78b7
PAYSTACK_PUBLIC_KEY=pk_live_bdccffa2a0c4ac7141d3f2661df6637e63884c84
NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY=pk_live_bdccffa2a0c4ac7141d3f2661df6637e63884c84

# Email Configuration
BREVO_API_KEY=your_brevo_api_key_here
SMTP_FROM_EMAIL=noreply@internetbusiness.school
SMTP_FROM_NAME=Internet Business School

# Application Configuration
NEXT_PUBLIC_APP_URL=https://internetbusiness.school
NEXT_PUBLIC_APP_NAME=Internet Business School
NEXT_PUBLIC_APP_DESCRIPTION=Complete online courses for digital entrepreneurs

# Security Configuration (GENERATE NEW RANDOM VALUES!)
NEXTAUTH_SECRET=CHANGE_THIS_TO_RANDOM_32_CHAR_STRING_1234567890
NEXTAUTH_URL=https://internetbusiness.school
AFFILIATE_SECRET=CHANGE_THIS_TO_ANOTHER_RANDOM_STRING_1234567
JWT_SECRET=CHANGE_THIS_TO_YOUR_JWT_SECRET_KEY_12345678
```

### Step 5: Configure Advanced Settings

**In Advanced Settings:**
- **Memory Limit**: 512MB minimum (1GB recommended)
- **CPU Limit**: 0.5 minimum (1.0 recommended)
- **Restart Policy**: Always
- **Health Check**: Enable
- **Auto Deploy**: Enable (optional)

### Step 6: Configure Domain

1. **Add domain**: `internetbusiness.school`
2. **Enable HTTPS/SSL**: Yes (Let's Encrypt)
3. **Force HTTPS**: Yes
4. **www redirect**: Your preference

### Step 7: Deploy

1. **Click "Deploy"**
2. **Watch the deployment logs**
3. **Wait for "Deployment successful"** (5-10 minutes)

---

## 🐳 OPTION B: DEPLOY AS DOCKER SERVICE

### If Node.js deployment has issues, use Docker:

1. **Create New Service**
2. **Select "Docker"** as service type
3. **Configure Git Repository** (same as above)
4. **Docker Settings:**
   ```yaml
   Dockerfile Path: ./Dockerfile
   Docker Context: ./
   Port: 3000
   ```
5. **Add same Environment Variables**
6. **Deploy**

---

## ✅ POST-DEPLOYMENT VERIFICATION

### Quick Health Check:
Visit: `https://internetbusiness.school/api/health`

Should return:
```json
{
  "status": "ok",
  "timestamp": "2025-08-02T..."
}
```

### Full Platform Test:

1. **Homepage** - Brand loads correctly
2. **Courses** - All 9 courses visible
3. **Sign Up** - Create test account
4. **Purchase** - Test Paystack checkout
5. **Dashboard** - Access member area

---

## 🔧 TROUBLESHOOTING

### Common Node.js Deployment Issues:

**"Build failed" Error:**
- Check Node version is 18+
- Verify all env variables are set
- Check build logs for specific error

**"Port already in use":**
- Ensure Port is set to 3000
- Check no other services use port 3000

**"Cannot find module":**
- Make sure build command includes `npm ci`
- Check package-lock.json is committed

**Memory Issues:**
- Increase memory limit to 1GB
- Enable swap if available

**SSL/HTTPS Issues:**
- Wait 5 minutes for Let's Encrypt
- Check domain DNS is correct
- Ensure domain points to Coolify server

---

## 📝 DEPLOYMENT CHECKLIST

Before going live:

- [ ] All environment variables set
- [ ] Generated new random secrets
- [ ] Domain DNS configured
- [ ] SSL certificate active
- [ ] Health check passing
- [ ] Test purchase works
- [ ] Email delivery works
- [ ] Admin account created

---

## 🎉 SUCCESS INDICATORS

You'll know deployment is successful when:

1. **Deployment logs show**: "Build successful"
2. **Health check returns**: 200 OK
3. **Domain loads**: With SSL padlock
4. **Courses display**: With Nigerian prices
5. **Login works**: Can create account

---

## 🚀 NEXT STEPS

1. **Create Admin Account**:
   - Sign up normally
   - Update user role to 'admin' in Supabase

2. **Configure Paystack Webhook**:
   - URL: `https://internetbusiness.school/api/webhooks/paystack`
   - Events: All payment events

3. **Test Everything**:
   - Complete full user journey
   - Test affiliate system
   - Verify email delivery

Your Internet Business School is ready to launch! 🎓💰