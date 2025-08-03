# 🐳 Coolify Deployment Guide - Using Dockerfile

## ✅ When to Use Dockerfile Deployment
Use this method if:
- Nixpacks deployment has issues
- You need more control over the build process
- You want to use the optimized production Dockerfile

---

## 📋 DEPLOYMENT STEPS

### Step 1: Create New Resource in Coolify

1. **Go to your Coolify dashboard**
2. **Click "New Resource"**
3. **Select your Git repository type**

### Step 2: Configure Build Pack

**IMPORTANT: Change Build Pack to Dockerfile**
```yaml
Build Pack: dockerfile
Dockerfile Location: ./Dockerfile
Docker Context: ./
```

### Step 3: Configure Application Settings

```yaml
Port: 3000
Health Check Path: /api/health
```

### Step 4: Environment Variables

**Add the same environment variables as in Nixpacks guide:**

```bash
# Node Configuration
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

# Security Configuration (GENERATE NEW!)
NEXTAUTH_SECRET=CHANGE_THIS_TO_RANDOM_32_CHAR_STRING
NEXTAUTH_URL=https://internetbusiness.school
AFFILIATE_SECRET=CHANGE_THIS_TO_ANOTHER_RANDOM_STRING
JWT_SECRET=CHANGE_THIS_TO_YOUR_JWT_SECRET_KEY
```

### Step 5: Configure Domain & Network

Same as Nixpacks:
1. **Domain**: `internetbusiness.school`
2. **SSL Certificate**: ON
3. **Force HTTPS**: ON

### Step 6: Deploy

1. **Click "Deploy"**
2. **Monitor build logs**
3. **Wait for completion**

---

## 🔍 DOCKERFILE ADVANTAGES

Our production Dockerfile provides:
- ✅ Multi-stage build (smaller image)
- ✅ Non-root user (security)
- ✅ Optimized for Next.js standalone
- ✅ Alpine Linux (lightweight)
- ✅ Health check included

---

## ✅ VERIFICATION

Same as Nixpacks deployment:
1. Check health: `https://internetbusiness.school/api/health`
2. Test homepage loads
3. Verify authentication works
4. Test payment flow

---

## 🔧 DOCKERFILE-SPECIFIC TROUBLESHOOTING

### "Cannot find server.js"
- Ensure next.config.js has `output: 'standalone'`
- Check build logs for Next.js build errors

### "Permission denied"
- Dockerfile creates non-root user (nextjs)
- Check file permissions in repository

### Large Image Size
- Normal for Next.js (includes Node.js)
- Our multi-stage build minimizes size
- Typical size: 200-300MB

### Build Takes Long Time
- Docker builds can be slower than Nixpacks
- Subsequent builds use cache (faster)
- Consider increasing build timeout

---

## 📊 DOCKER BUILD LOGS TO EXPECT

```
Step 1/15 : FROM node:18-alpine AS base
Step 2/15 : FROM base AS deps
Step 3/15 : RUN apk add --no-cache libc6-compat
...
Step 13/15 : EXPOSE 3000
Step 14/15 : ENV PORT 3000
Step 15/15 : CMD ["node", "server.js"]
Successfully built [image-id]
```

---

## 🎯 WHICH METHOD TO CHOOSE?

**Use Nixpacks if:**
- You want the simplest deployment
- Default detection works fine
- You don't need custom build steps

**Use Dockerfile if:**
- You need specific Node.js configuration
- You want more control over the build
- Nixpacks has issues with your setup

Both methods work perfectly for your Internet Business School platform!