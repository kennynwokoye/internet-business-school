# Email Automation Setup Guide - Internet Business School

## Overview

This guide covers the complete setup of the email marketing automation system for IBS, including Brevo integration, email sequences, and workflow triggers.

## 🚀 Quick Start

### 1. Environment Setup

Copy the `.env.example` file to `.env.local` and configure:

```bash
# Required for email automation
BREVO_API_KEY=your_brevo_api_key_here
BREVO_SENDER_NAME="Kenny Nwokoye"
BREVO_SENDER_EMAIL=kenny@ibs.ng
NEXT_PUBLIC_APP_URL=https://ibs.ng
```

### 2. Brevo Account Setup

1. **Create Account**: Visit [app.brevo.com](https://app.brevo.com) and sign up
2. **Verify Domain**: Add and verify your sending domain
3. **Get API Key**: Settings → API Keys → Create new key
4. **Setup Lists**: Create the following contact lists:
   - All Contacts (ID: 1)
   - Students (ID: 2)
   - Affiliates (ID: 3)
   - Prospects (ID: 4)
   - Cart Abandoners (ID: 5)
   - Course Completers (ID: 6)
   - Newsletter Subscribers (ID: 7)

### 3. Test the Integration

```bash
# Test API connection
curl -X GET "http://localhost:3000/api/email/automation?action=status"

# Test welcome sequence
curl -X POST "http://localhost:3000/api/email/automation" \
  -H "Content-Type: application/json" \
  -d '{
    "trigger": "user_registration",
    "data": {
      "email": "test@example.com",
      "firstName": "Test User",
      "userType": "prospect"
    }
  }'
```

## 📧 Email Sequences

### Welcome Sequence (3 emails)
- **Email 1**: Immediate welcome + dashboard access
- **Email 2**: Success strategy (24 hours later)
- **Email 3**: Business validation framework (48 hours later)

### Cart Abandonment (4 emails)
- **Email 1**: Gentle reminder (1 hour after abandonment)
- **Email 2**: Social proof (24 hours later)
- **Email 3**: Urgency + bonus (48 hours later)
- **Email 4**: Final notice (24 hours later)

### Affiliate Onboarding (5 emails)
- **Email 1**: Approval notification + dashboard access
- **Email 2**: Getting started guide
- **Email 3**: Marketing materials
- **Email 4**: Success strategies
- **Email 5**: Community access

### Course Completion (2 emails)
- **Email 1**: Congratulations + certificate
- **Email 2**: Next course recommendations

## 🔧 API Endpoints

### Send Email
```bash
POST /api/email/send
{
  "type": "template",
  "templateId": "welcome-1",
  "to": [{"email": "user@example.com", "name": "User Name"}],
  "data": {"firstName": "User", "courseName": "Course Name"}
}
```

### Trigger Workflow
```bash
POST /api/email/workflows
{
  "type": "welcome_sequence",
  "user": {"email": "user@example.com", "firstName": "User"},
  "delay": 0
}
```

### Automation Triggers
```bash
POST /api/email/automation
{
  "trigger": "cart_abandonment",
  "data": {
    "email": "user@example.com",
    "cart": {"value": 25000, "items": [...]}
  }
}
```

## 🎯 Integration Points

### User Registration
```javascript
import { EmailAutomationService } from '@/lib/email-automation';

// Trigger welcome sequence on user signup
await EmailAutomationService.onUserRegistration({
  email: user.email,
  firstName: user.firstName,
  userType: 'prospect'
});
```

### Cart Abandonment
```javascript
import { CartAbandonmentServiceV2 } from '@/lib/cart-abandonment';

// Track cart abandonment with email automation
await CartAbandonmentServiceV2.trackAbandonmentWithAutomation(
  user.email,
  {
    courseId: 'course-123',
    courseName: 'Course Name',
    price: 25000
  },
  { firstName: user.firstName }
);
```

### Purchase Completion
```javascript
// Trigger purchase confirmation and onboarding
await EmailAutomationService.onPurchaseCompletion(
  user.email,
  {
    courseId: 'course-123',
    courseName: 'Course Name',
    amount: 25000,
    transactionId: 'txn_123'
  },
  { firstName: user.firstName }
);
```

### Course Completion
```javascript
// Celebrate course completion
await EmailAutomationService.onCourseCompletion(
  user.email,
  {
    id: 'course-123',
    name: 'Course Name',
    completionPercentage: 100
  },
  { firstName: user.firstName }
);
```

### Affiliate Applications
```javascript
// Handle affiliate approval
await EmailAutomationService.onAffiliateApplication(
  user.email,
  {
    firstName: user.firstName,
    status: 'approved',
    affiliateCode: 'AFF123',
    commissionRate: 30
  }
);
```

## 📊 Email Templates

### Built-in Templates

All templates follow Kenny Nwokoye's brand guidelines:

- **Colors**: Dark Jungle Green (#182228), Café Au Lait (#AA7B58), Bright Gray (#E8E9ED)
- **Fonts**: Playfair Display (headers), Montserrat (subheadings), Helvetica Neue (body)
- **Voice**: Authoritative yet approachable, results-focused, inspirational

### Template Categories

1. **Welcome Emails** (`welcome-1`, `welcome-2`, `welcome-3`)
2. **Cart Abandonment** (`cart-1`, `cart-2`, `cart-3`, `cart-4`)
3. **Course Completion** (`course-completion`, `course-reminder`)
4. **Affiliate** (`affiliate-approval`, `affiliate-onboarding-1` to `5`)
5. **Marketing** (`weekly-newsletter`, `product-promotion`)

### Custom Template Creation

```javascript
import { EmailTemplate } from '@/components/email/EmailTemplate';

function CustomEmail({ data }) {
  return (
    <EmailTemplate title="Custom Email" data={data}>
      <h2>Hello {{params.firstName}}!</h2>
      <p>Your custom email content here.</p>
      <EmailButton href="{{params.dashboardUrl}}">
        Take Action
      </EmailButton>
    </EmailTemplate>
  );
}
```

## 🔄 Automation Workflows

### Welcome Sequence Workflow
1. User registers → Trigger welcome sequence
2. Day 0: Welcome email with dashboard access
3. Day 1: Success strategy and first assignment
4. Day 2: Business validation framework

### Cart Abandonment Workflow
1. User adds to cart → Start tracking
2. 15 minutes inactive → Mark as abandoned
3. 1 hour: First recovery email
4. 24 hours: Social proof email
5. 48 hours: Urgency email with bonus
6. 72 hours: Final notice

### Affiliate Workflow
1. Application submitted → Pending status
2. Application approved → Approval email
3. Day 0: Welcome + dashboard access
4. Day 1: Getting started guide
5. Day 3: Marketing materials
6. Day 7: Success strategies
7. Day 14: Community access

## 📈 Analytics & Monitoring

### Email Analytics
```bash
GET /api/email/automation?action=analytics&email=user@example.com
```

Response:
```json
{
  "contact": {...},
  "activity": {...},
  "engagement": {
    "totalEmailsSent": 15,
    "totalOpens": 12,
    "totalClicks": 8,
    "subscriptionStatus": "subscribed"
  }
}
```

### Cart Abandonment Analytics
```javascript
import { CartAbandonmentManager } from '@/lib/cart-abandonment';

const analytics = CartAbandonmentManager.getAbandonmentAnalytics();
// Returns: recovery rates, revenue impact, email effectiveness
```

### Campaign Performance
```bash
GET /api/email/send?category=cart_abandonment
```

## 🛡️ Best Practices

### Email Deliverability
1. **Authentication**: Setup SPF, DKIM, DMARC records
2. **Warm-up**: Gradually increase sending volume
3. **List Hygiene**: Remove bounces and unsubscribes
4. **Content Quality**: Avoid spam trigger words

### User Experience
1. **Personalization**: Use first names and relevant content
2. **Mobile-First**: All emails are responsive
3. **Clear CTAs**: Every email has a clear action
4. **Unsubscribe**: Easy opt-out in every email

### Data Privacy
1. **Consent**: Only email users who opted in
2. **Segmentation**: Relevant content based on user type
3. **Retention**: Follow data retention policies
4. **Compliance**: GDPR, CAN-SPAM compliance

## 🚨 Troubleshooting

### Common Issues

1. **Emails not sending**
   - Check API key configuration
   - Verify sender email is authenticated
   - Check Brevo account limits

2. **Low open rates**
   - Test different subject lines
   - Check sending reputation
   - Verify list quality

3. **High unsubscribe rates**
   - Review email frequency
   - Improve content relevance
   - Check list segmentation

### Debug Mode
```bash
# Enable debug logging
NODE_ENV=development npm run dev

# Check email logs
tail -f logs/email-automation.log
```

### Support Resources
- Brevo Documentation: [help.brevo.com](https://help.brevo.com)
- Email Templates: `/components/email/`
- Integration Examples: `/docs/api/`

## 📋 Checklist

### Pre-Launch
- [ ] Environment variables configured
- [ ] Brevo account setup and verified
- [ ] Contact lists created
- [ ] Email templates tested
- [ ] Automation workflows configured
- [ ] Integration points connected
- [ ] Analytics tracking setup

### Post-Launch
- [ ] Monitor email delivery rates
- [ ] Track engagement metrics
- [ ] Optimize based on performance
- [ ] Regular list cleanup
- [ ] Update templates seasonally
- [ ] Scale sending gradually

## 🎯 Success Metrics

### Key Performance Indicators
- **Delivery Rate**: >95%
- **Open Rate**: >25%
- **Click Rate**: >5%
- **Unsubscribe Rate**: <2%
- **Cart Recovery Rate**: >15%
- **Welcome Sequence Completion**: >60%

### Revenue Impact
- **Cart Abandonment Recovery**: Target 15-20% recovery rate
- **Affiliate Conversion**: Track affiliate activation rate
- **Course Upsells**: Monitor cross-sell effectiveness
- **Customer Lifetime Value**: Measure email impact on LTV

This email automation system is designed to scale with your business while maintaining the personal touch that Kenny Nwokoye's brand is known for. Regular monitoring and optimization will ensure maximum effectiveness and ROI.