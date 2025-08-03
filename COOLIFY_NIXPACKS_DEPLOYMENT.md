# 🚀 Coolify Deployment Guide - Using Nixpacks (Recommended)

## ✅ What is Nixpacks?
Nixpacks is Coolify's default build system that automatically detects and builds Next.js applications without any configuration needed!

---

## 📋 DEPLOYMENT STEPS

### Step 1: Create New Resource in Coolify

1. **Go to your Coolify dashboard**
2. **Click "New Resource"**
3. **Select "Public Repository" or "Private Repository"** (based on your Git setup)

### Step 2: Configure Git Repository

**Repository Settings:**
- **Repository URL**: Your Git repository URL
- **Branch**: `main` or `master`
- **Build Pack**: `nixpacks` (should be default)

### Step 3: Configure Build Settings

**In the Build Configuration section:**
```yaml
Base Directory: /
Publish Directory: /
Port: 3000
```

### Step 4: Environment Variables

**Click "Environment Variables" and add ALL of these:**

```bash
# IMPORTANT: Nixpacks Node.js version
NIXPACKS_NODE_VERSION=18

# Node.js Configuration
NODE_ENV=production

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

### Step 5: Configure Domain & Network

**In the Network tab:**
1. **Add Domain**: `internetbusiness.school`
2. **Generate SSL Certificate**: Toggle ON
3. **Force HTTPS**: Toggle ON
4. **www redirect**: Your preference

### Step 6: Configure Health Check

**In the Health Check section:**
```yaml
Path: /api/health
Interval: 30
Timeout: 10
Retries: 3
```

### Step 7: Advanced Settings (Optional)

**Resource Limits:**
- **Memory**: 1024 MB (minimum 512 MB)
- **CPU**: 1.0
- **Storage**: 5 GB

**Other Settings:**
- **Auto Deploy**: ON (for automatic deployments on push)
- **Preview Deployments**: ON (for PR previews)
- **Debug Mode**: OFF (turn on only if needed)

### Step 8: Deploy

1. **Click "Deploy"**
2. **Watch the build logs**
3. **Wait for "Deployment successful"**

---

## 🔍 WHAT NIXPACKS DOES AUTOMATICALLY

Nixpacks will:
1. ✅ Detect Next.js application
2. ✅ Install Node.js 18 (via NIXPACKS_NODE_VERSION)
3. ✅ Run `npm install`
4. ✅ Run `npm run build`
5. ✅ Start with `npm start`
6. ✅ Expose port 3000

---

## ✅ DEPLOYMENT VERIFICATION

### 1. Check Build Logs
Look for these success indicators:
```
✓ Packages installed
✓ Next.js build completed
✓ Server started on port 3000
```

### 2. Test Health Endpoint
```bash
curl https://internetbusiness.school/api/health
```

Should return:
```json
{
  "status": "ok",
  "service": "Internet Business School",
  "timestamp": "2025-08-02T...",
  "version": "1.0.0"
}
```

### 3. Test Application
- Visit: https://internetbusiness.school
- Check courses load
- Test authentication
- Verify Paystack checkout

---

## 🔧 TROUBLESHOOTING

### "Build Failed" Error
- Check Node.js version: Ensure `NIXPACKS_NODE_VERSION=18` is set
- Check build logs for specific errors
- Verify all dependencies in package.json

### "Cannot find module" Error
- Ensure package-lock.json is committed
- Check for case-sensitive file names
- Verify all imports are correct

### "Port 3000 not exposed"
- Check Port is set to 3000 in settings
- Verify next.config.js has standalone output

### Environment Variable Issues
- Double-check all variables are set
- No quotes around values in Coolify
- Generate new random secrets

### SSL Certificate Issues
- Wait 5-10 minutes for Let's Encrypt
- Ensure domain DNS points to Coolify server
- Check domain is correctly configured

---

## 🎯 NEXT STEPS AFTER DEPLOYMENT

1. **Create Admin Account**
   - Register at https://internetbusiness.school/auth/register
   - Update role to 'admin' in Supabase

2. **Configure Paystack Webhook**
   - In Paystack Dashboard
   - Add webhook URL: `https://internetbusiness.school/api/webhooks/paystack`
   - Select all payment events

3. **Verify Email Delivery**
   - Test registration emails
   - Check Brevo dashboard
   - Ensure domain is verified

4. **Monitor Application**
   - Check Coolify metrics
   - Monitor health endpoint
   - Set up alerts

---

## 🎉 DEPLOYMENT COMPLETE!

Your Internet Business School is now:
- ✅ Live at https://internetbusiness.school
- ✅ Accepting payments via Paystack
- ✅ Tracking affiliates automatically
- ✅ Sending emails through Brevo
- ✅ Secured with SSL

**Ready to start selling courses and generating revenue!** 🚀💰🎓