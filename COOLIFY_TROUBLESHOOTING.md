# 🔧 Coolify Deployment Troubleshooting Guide

## 🚨 Common Deployment Issues & Solutions

---

## 1. Build Failures

### ❌ "Build failed with exit code 1"
**Symptoms:**
- Build stops during npm install or npm build
- Error in deployment logs

**Solutions:**
```bash
# 1. Check Node.js version (Nixpacks)
NIXPACKS_NODE_VERSION=18

# 2. Check memory limits
Increase to 1GB or more in resource settings

# 3. Add to package.json if needed:
"engines": {
  "node": ">=18.0.0"
}
```

### ❌ "Cannot find module 'next'"
**Solutions:**
1. Ensure `package-lock.json` is committed
2. If using Nixpacks, add to environment:
   ```
   NIXPACKS_INSTALL_CMD=npm ci --legacy-peer-deps
   ```
3. Check `.gitignore` isn't excluding needed files

### ❌ "ENOSPC: System limit for number of file watchers reached"
**Solutions:**
1. This is a build environment issue
2. Try Dockerfile deployment instead
3. Or add to nixpacks.toml:
   ```toml
   [phases.setup]
   cmds = ["echo fs.inotify.max_user_watches=524288 | sudo tee -a /etc/sysctl.conf"]
   ```

---

## 2. Runtime Errors

### ❌ "Application failed to start"
**Check these in order:**
1. **Port Configuration**
   ```
   Port: 3000 (in Coolify settings)
   PORT=3000 (in environment variables)
   ```

2. **Environment Variables**
   - All variables are set correctly
   - No quotes around values
   - No trailing spaces

3. **Build Output**
   - Check if `.next/standalone` exists
   - Verify `server.js` is created

### ❌ "502 Bad Gateway"
**Common causes:**
1. App hasn't started yet (wait 2-3 minutes)
2. Health check failing
3. Wrong port configuration

**Solutions:**
```bash
# Check application logs in Coolify
# Look for "Ready on port 3000" or similar

# Verify health check:
Health Check Path: /api/health
```

### ❌ "Cannot connect to Supabase"
**Solutions:**
1. Verify Supabase URL is accessible:
   ```bash
   curl http://supabasekong-e80kg080cggoo488kggo844s.31.97.193.90.sslip.io
   ```
2. Check all three Supabase env vars are set
3. Ensure no firewall blocking outbound connections

---

## 3. Environment Variable Issues

### ❌ "Missing required environment variable"
**Common mistakes:**
1. Quotes around values (don't use them in Coolify)
2. Spaces in values
3. Missing NEXT_PUBLIC_ prefix for client vars

**Correct format in Coolify:**
```
NEXT_PUBLIC_APP_URL=https://internetbusiness.school
NOT: NEXT_PUBLIC_APP_URL="https://internetbusiness.school"
```

### ❌ "Invalid NEXTAUTH_SECRET"
**Generate a proper secret:**
```bash
openssl rand -base64 32
# Copy the output as NEXTAUTH_SECRET
```

---

## 4. SSL/Domain Issues

### ❌ "SSL Certificate generation failed"
**Solutions:**
1. Ensure domain DNS is pointing to Coolify server
2. Wait 5-10 minutes and try again
3. Check DNS propagation:
   ```bash
   nslookup internetbusiness.school
   ```
4. Disable proxy/CDN temporarily during cert generation

### ❌ "Too many redirects"
**Solutions:**
1. Check Force HTTPS is only enabled once
2. Ensure NEXTAUTH_URL uses https://
3. Check no duplicate redirect rules

---

## 5. Performance Issues

### ❌ "Application is slow"
**Optimizations:**
1. **Increase resources:**
   - Memory: 1GB minimum
   - CPU: 1.0 minimum

2. **Enable caching:**
   - Static assets are cached by default
   - Check CDN integration in Coolify

3. **Check database connection:**
   - Ensure Supabase is in same region
   - Monitor query performance

### ❌ "Out of memory errors"
**Solutions:**
1. Increase memory limit to 1GB+
2. Add to environment:
   ```
   NODE_OPTIONS=--max-old-space-size=1024
   ```
3. Consider using Dockerfile with memory optimizations

---

## 6. Deployment-Specific Issues

### ❌ "Nixpacks detection failed"
**Switch to Dockerfile:**
1. Change Build Pack to "dockerfile"
2. Ensure Dockerfile exists in repo root
3. Deploy again

### ❌ "Docker build timeout"
**Solutions:**
1. Increase build timeout in settings
2. Use smaller base images
3. Optimize Dockerfile layers

---

## 7. Debugging Steps

### 📋 Check These First:
1. **Deployment Logs**
   - Full error messages
   - Build output
   - Start command output

2. **Application Logs**
   - Runtime errors
   - Connection issues
   - Missing dependencies

3. **Environment Variables**
   - All required vars set
   - Correct format (no quotes)
   - Secrets are valid

4. **Network Tab**
   - Domain configured
   - SSL enabled
   - Port exposed (3000)

### 🔍 Useful Commands:
```bash
# Test health endpoint
curl https://yourdomain.com/api/health

# Check DNS
dig yourdomain.com

# Test SSL
openssl s_client -connect yourdomain.com:443

# Check if app is running (from Coolify server)
docker ps | grep your-app-name
```

---

## 8. Quick Fixes

### 🚀 Try These First:
1. **Restart the application** in Coolify
2. **Redeploy** (triggers fresh build)
3. **Clear build cache** and redeploy
4. **Check Coolify status page** for issues
5. **Switch between Nixpacks and Dockerfile**

---

## 9. Getting Help

### 📞 Where to Get Support:
1. **Coolify Discord**: Active community
2. **Coolify Docs**: https://coolify.io/docs
3. **Application Logs**: Most issues visible here
4. **GitHub Issues**: For bug reports

### 📝 Information to Provide:
- Deployment method (Nixpacks/Dockerfile)
- Error messages from logs
- Environment configuration
- Build/runtime logs

---

## ✅ Deployment Success Checklist

Your deployment is successful when:
- [ ] Build completes without errors
- [ ] Health check returns 200 OK
- [ ] Domain loads with SSL
- [ ] Can create user account
- [ ] Courses display correctly
- [ ] Payment flow works
- [ ] Emails are delivered

If all checks pass, your Internet Business School is live! 🎉