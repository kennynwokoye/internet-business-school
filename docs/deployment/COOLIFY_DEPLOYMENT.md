# Coolify Deployment Guide for IBS By VOV

## Overview
This guide walks you through deploying the IBS By VOV course platform to your Coolify server.

## Prerequisites
- Coolify v4+ installed on your server
- Domain name configured
- SSL certificate (Coolify can auto-generate with Let's Encrypt)
- Access to your Coolify dashboard

## Environment Variables

Create these environment variables in your Coolify project:

### Database
```
DB_USER=postgres
DB_PASSWORD=your_secure_password_here
```

### Application Secrets
```
JWT_SECRET=your_super_secret_jwt_key_minimum_32_characters_long
```

### Stripe (Payment Processing)
```
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
```

### Domain & URLs
```
DOMAIN=yourdomain.com
NEXT_PUBLIC_API_URL=https://yourdomain.com/api
```

### Email (Optional - for password reset)
```
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

## Deployment Steps

### 1. Create New Project in Coolify
1. Log into your Coolify dashboard
2. Click "New Project"
3. Choose "Docker Compose" 
4. Upload the `coolify.yml` file from your repository

### 2. Configure Git Repository
1. Connect your Git repository (GitHub, GitLab, etc.)
2. Set the branch to `main` or your production branch
3. Enable automatic deployments on push

### 3. Set Environment Variables
1. Navigate to the "Environment" tab
2. Add all the environment variables listed above
3. Generate secure passwords for `DB_PASSWORD` and `JWT_SECRET`

### 4. Configure Domain
1. In the "Domains" tab, add your domain
2. Enable SSL/TLS with Let's Encrypt
3. Set up CNAME/A record to point to your server

### 5. Initial Deployment
1. Click "Deploy" to start the first deployment
2. Monitor the build logs for any errors
3. Wait for all services to be healthy

### 6. Database Setup
After first deployment, run database migrations:

```bash
# SSH into your server or use Coolify's terminal
docker exec -it ibs-backend npx prisma db push
```

### 7. Create Admin User (Optional)
```bash
# Create an admin user via API or database
curl -X POST https://yourdomain.com/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@yourdomain.com",
    "password": "secure_password",
    "firstName": "Admin",
    "lastName": "User",
    "role": "ADMIN"
  }'
```

## Post-Deployment Checklist

### ✅ Verify Services
- [ ] Frontend accessible at https://yourdomain.com
- [ ] API health check: https://yourdomain.com/api/health
- [ ] Database connection working
- [ ] Redis cache working

### ✅ Test Core Functionality
- [ ] User registration works
- [ ] User login works
- [ ] Course creation (instructor account)
- [ ] Payment processing (test mode first)
- [ ] File uploads working

### ✅ Security
- [ ] SSL certificate active
- [ ] Environment variables secure
- [ ] Database password strong
- [ ] JWT secret properly configured

### ✅ Performance
- [ ] Page load times < 3 seconds
- [ ] Images loading properly
- [ ] Video streaming working
- [ ] CDN configured (if applicable)

## Monitoring & Maintenance

### Log Access
```bash
# View application logs
docker logs ibs-frontend
docker logs ibs-backend

# View database logs
docker logs ibs-postgres
```

### Backup Strategy
1. Database backups: Configure automatic PostgreSQL backups
2. File uploads: Backup the uploads volume
3. Configuration: Keep environment variables documented

### Updates
1. Push code changes to your Git repository
2. Coolify will automatically deploy (if auto-deploy enabled)
3. Monitor deployment logs
4. Test functionality after updates

## Troubleshooting

### Common Issues

**Database Connection Errors**
- Check DATABASE_URL format
- Verify PostgreSQL is running
- Check network connectivity between services

**JWT Token Issues**
- Ensure JWT_SECRET is set and consistent
- Check token expiration settings
- Verify JWT_SECRET length (minimum 32 characters)

**Stripe Payment Failures**
- Verify webhook endpoint is accessible
- Check Stripe keys are correct
- Ensure webhook secret matches

**File Upload Issues**
- Check uploads directory permissions
- Verify file size limits
- Check disk space on server

### Performance Optimization

**Database**
- Enable connection pooling
- Add database indexes for frequently queried fields
- Regular VACUUM and ANALYZE

**Caching**
- Implement Redis caching for API responses
- Use CDN for static assets
- Enable browser caching headers

**Frontend**
- Optimize images and videos
- Implement lazy loading
- Minify CSS and JavaScript

## Support

For deployment issues:
1. Check Coolify documentation
2. Review application logs
3. Verify environment variables
4. Test individual services

For application bugs:
1. Check GitHub issues
2. Review error logs
3. Test in development environment