# Internet Business School - Quick Start Guide

**Get your platform running in 15 minutes!**

## 🚀 Prerequisites

Before you begin, ensure you have:

- **Node.js 18+** installed ([Download](https://nodejs.org/))
- **Git** installed
- **Supabase account** ([Sign up free](https://supabase.com/))
- **Paystack account** ([Sign up](https://paystack.com/))
- **Brevo account** ([Sign up free](https://www.brevo.com/))

## 📦 Step 1: Clone & Install (2 minutes)

```bash
# Clone the repository
git clone <your-repository-url>
cd internet-business-school

# Install dependencies
npm install
```

## 🔧 Step 2: Configure Supabase (5 minutes)

### Create Supabase Project

1. Go to [https://app.supabase.com](https://app.supabase.com/)
2. Click "New Project"
3. Fill in project details:
   - Name: "Internet Business School"
   - Database Password: (save this securely!)
   - Region: Choose closest to your users

### Run Database Migrations

```bash
# Copy all SQL files from supabase/migrations/ folder
# Run them in order in Supabase SQL Editor:

1. 20250802_initial_schema.sql
2. 20250802_affiliate_enhancements.sql
3. 20250802_payment_security_fixes.sql
4. 20250802_integration_bug_fixes.sql
5. 20250802_email_compliance_gdpr.sql
6. 20250802_critical_security_fixes.sql
7. 20250802_comprehensive_security_enhancements.sql
```

### Get API Keys

1. Go to Project Settings → API
2. Copy these values:
   - **Project URL** (NEXT_PUBLIC_SUPABASE_URL)
   - **anon public** key (NEXT_PUBLIC_SUPABASE_ANON_KEY)
   - **service_role** key (SUPABASE_SERVICE_ROLE_KEY) - Keep this secret!

## 💳 Step 3: Configure Paystack (3 minutes)

### Get API Keys

1. Go to [Paystack Dashboard](https://dashboard.paystack.com/)
2. Navigate to Settings → API Keys & Webhooks
3. Copy:
   - **Test Public Key** (starts with pk_test_)
   - **Test Secret Key** (starts with sk_test_)

### Set Up Webhook

1. In Paystack Dashboard → Settings → API Keys & Webhooks
2. Click "Add Webhook"
3. URL: `https://your-domain.com/api/webhooks/paystack`
4. Events to listen for:
   - `charge.success`
   - `charge.failed`
   - `transfer.success`
   - `transfer.failed`

## 📧 Step 4: Configure Brevo Email (3 minutes)

### Get API Key

1. Go to [Brevo](https://app.brevo.com/)
2. Navigate to Settings → SMTP & API
3. Click "Create a new API key"
4. Copy the API key

### Verify Sender Email

1. In Brevo → Settings → Senders & IP
2. Add your sender email (e.g., kenny@ibs.ng)
3. Verify via email link

## 🔐 Step 5: Environment Variables (2 minutes)

```bash
# Copy the example file
cp .env.example .env.local

# Edit .env.local with your values:
```

```bash
# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000  # Change to your domain in production
NEXT_PUBLIC_BASE_URL=http://localhost:3000

# Supabase (from Step 2)
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Paystack (from Step 3)
NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY=pk_test_xxxxxxxxxxxxx
PAYSTACK_SECRET_KEY=sk_test_xxxxxxxxxxxxx

# Brevo Email (from Step 4)
BREVO_API_KEY=xkeysib-xxxxxxxxxxxxx
BREVO_SENDER_EMAIL=kenny@ibs.ng
BREVO_SENDER_NAME=Kenny Nwokoye
```

## 🏃 Step 6: Run Development Server

```bash
# Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

**You should see the homepage!** 🎉

## 👤 Step 7: Create Your First Admin Account

1. Go to http://localhost:3000
2. Click "Sign Up" or go to registration page
3. Register with your email
4. Check your email for verification link
5. In Supabase Dashboard:
   - Go to Authentication → Users
   - Find your user
   - Click "Edit"
   - Change role to "superadmin"
6. Log in with your account

You now have full admin access!

## 🎯 Step 8: Test Core Features

### Test Email System

```bash
# Send a test email
curl -X POST http://localhost:3000/api/email/send \
  -H "Content-Type: application/json" \
  -d '{
    "type": "template",
    "templateId": "welcome-1",
    "to": [{"email": "your-email@example.com", "name": "Test User"}],
    "data": {"firstName": "Test"}
  }'
```

### Test Payment Flow

1. Create a test course in admin dashboard
2. Go to course page
3. Click "Enroll Now"
4. Use Paystack test card:
   - Card: 4084084084084081
   - Expiry: Any future date
   - CVV: 408
   - PIN: 0000
   - OTP: 123456

### Test Affiliate System

1. Go to /affiliate/apply
2. Fill in application form
3. In Superadmin dashboard, approve the application
4. Generate affiliate links
5. Test click tracking

## 🚀 Next Steps

### Add Your First Course

1. Log in as superadmin
2. Go to Admin Dashboard
3. Click "Course Management"
4. Click "Create New Course"
5. Fill in course details:
   - Title
   - Description
   - Price (in Naira)
   - Status: Published
6. Click "Save"

### Customize Branding

Edit these files:
- `brand-guide.md` - Your brand colors and guidelines
- `tailwind.config.js` - Update theme colors
- `components/layout/Header.tsx` - Update logo
- `components/layout/Footer.tsx` - Update footer content

### Set Up Email Workflows

1. Log in to Brevo dashboard
2. Go to Automation
3. Create workflows based on `/lib/email-automation.ts` triggers
4. Test each workflow

## 📊 Monitoring & Analytics

### Check System Health

```bash
# Health check endpoint
curl http://localhost:3000/api/health
```

Expected response:
```json
{
  "status": "OK",
  "timestamp": "2025-10-20T..."
}
```

### View Logs

```bash
# Development logs appear in terminal
# Production logs via your hosting provider (Coolify, Vercel, etc.)
```

## 🐛 Troubleshooting

### Database Connection Issues

**Problem:** "Could not connect to database"

**Solution:**
1. Check Supabase project is active
2. Verify `NEXT_PUBLIC_SUPABASE_URL` is correct
3. Check `SUPABASE_SERVICE_ROLE_KEY` has no extra spaces
4. Ensure database migrations ran successfully

### Email Not Sending

**Problem:** Emails not arriving

**Solution:**
1. Verify Brevo API key is correct
2. Check sender email is verified in Brevo
3. Check Brevo account is not suspended
4. Look for errors in API logs
5. Verify email address format

### Payment Issues

**Problem:** Payments not processing

**Solution:**
1. Check Paystack keys are correct
2. Verify using TEST keys in development
3. Check webhook URL is accessible
4. Verify NGN currency is set
5. Check amount is positive number

### Build Errors

**Problem:** `npm run build` fails

**Solution:**
```bash
# Clear cache and rebuild
rm -rf .next node_modules
npm install
npm run build
```

### Port Already in Use

**Problem:** "Port 3000 already in use"

**Solution:**
```bash
# Option 1: Kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Option 2: Use different port
PORT=3001 npm run dev
```

## 📝 Common Tasks

### Add a New User Role

1. Update Supabase enum in database
2. Update TypeScript types in `types/supabase.ts`
3. Add RLS policies for new role
4. Update middleware for route protection
5. Create dashboard page for role

### Add a New Payment Method

1. Update Paystack configuration
2. Add payment method in checkout component
3. Update webhook handler
4. Test payment flow

### Change Email Templates

1. Edit files in `lib/email-templates.ts`
2. Update Brevo templates if using external templates
3. Test email rendering
4. Update automation workflows

## 🔐 Security Checklist

Before going to production:

- [ ] Change all API keys from TEST to LIVE
- [ ] Set strong `SUPABASE_SERVICE_ROLE_KEY`
- [ ] Enable HTTPS (SSL certificate)
- [ ] Configure CORS properly
- [ ] Set up database backups
- [ ] Enable rate limiting
- [ ] Configure Paystack webhook IP whitelist
- [ ] Review and test RLS policies
- [ ] Set up monitoring and alerts
- [ ] Configure email SPF/DKIM records
- [ ] Test GDPR compliance features
- [ ] Review all environment variables
- [ ] Enable audit logging

## 🎓 Learning Resources

### Documentation
- [Next.js Docs](https://nextjs.org/docs)
- [Supabase Docs](https://supabase.com/docs)
- [Paystack API Docs](https://paystack.com/docs/api/)
- [Brevo API Docs](https://developers.brevo.com/)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)

### Project Documentation
- `PLATFORM_OVERVIEW.md` - Complete technical documentation
- `README.md` - Project introduction
- `requirements.md` - Feature specifications
- `design.md` - Design system guidelines
- `DEPLOYMENT_*.md` - Deployment guides
- `SECURITY_*.md` - Security documentation

## 💬 Getting Help

### Common Questions

**Q: How do I change the platform name?**
A: Update the name in:
- `package.json` → name field
- `app/layout.tsx` → metadata
- `components/layout/Header.tsx` → logo text
- All email templates

**Q: How do I add custom domains?**
A:
1. Configure DNS records
2. Update `NEXT_PUBLIC_APP_URL`
3. Update Paystack webhook URL
4. Update Brevo sender domain
5. Configure SSL certificate

**Q: How do I change the currency?**
A:
1. Update Paystack integration to use different currency
2. Change formatting in all price displays
3. Update database currency fields
4. Test payment flows

**Q: How do I backup my data?**
A:
1. Supabase auto-backups (enable in project settings)
2. Manual exports via Supabase dashboard
3. Automated backup scripts (can be added)

### Support Channels

- **Email:** kenny@ibs.ng
- **Documentation:** See all `.md` files in project root
- **GitHub Issues:** (if using GitHub)
- **Supabase Support:** [https://supabase.com/support](https://supabase.com/support)
- **Paystack Support:** support@paystack.com

## 🎯 Success Metrics

Track these KPIs:

- **User Growth:** New registrations per week
- **Course Enrollment:** Courses purchased per week
- **Revenue:** Total sales and affiliate commissions
- **Email Performance:** Open rates and click-through rates
- **Affiliate Performance:** Conversions and earnings
- **System Health:** Uptime and response times
- **Customer Satisfaction:** Course completion rates

## 🚀 Going to Production

When you're ready to launch:

1. **Complete Testing**
   - Test all user flows
   - Test payment processing
   - Test email delivery
   - Test affiliate tracking

2. **Configure Production Environment**
   - Set up production hosting (Coolify, Vercel, etc.)
   - Configure production database
   - Set LIVE API keys
   - Configure custom domain

3. **Security Hardening**
   - Review all RLS policies
   - Enable rate limiting
   - Configure CORS
   - Set up SSL/TLS

4. **Marketing Preparation**
   - Prepare launch email campaigns
   - Set up social media accounts
   - Create promotional materials
   - Configure analytics tracking

5. **Launch Checklist**
   - [ ] All tests passing
   - [ ] Production environment configured
   - [ ] Domain and SSL configured
   - [ ] Payment processing tested
   - [ ] Email delivery tested
   - [ ] Backup system configured
   - [ ] Monitoring set up
   - [ ] Support channels ready
   - [ ] Legal pages complete (Privacy, Terms)
   - [ ] Marketing materials ready

## 🎉 Congratulations!

You now have a fully functional Internet Business School platform!

**What's working:**
- ✅ User authentication
- ✅ Course management
- ✅ Payment processing
- ✅ Email automation
- ✅ Affiliate system
- ✅ Admin dashboards
- ✅ GDPR compliance
- ✅ Security features

**Next Steps:**
1. Add your first courses
2. Invite instructors
3. Set up email campaigns
4. Launch affiliate program
5. Start marketing!

---

🤖 Generated with [Claude Code](https://claude.com/claude-code)

Co-Authored-By: Claude <noreply@anthropic.com>
