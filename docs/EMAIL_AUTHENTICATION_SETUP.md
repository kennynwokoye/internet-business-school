# Email Authentication Setup Guide
**Internet Business School - Email Deliverability & Security**
*Critical for avoiding spam folders and maintaining sender reputation*
*Date: August 2, 2025*

## 🚨 CRITICAL: Complete Setup Required for Email Compliance

Email authentication is **MANDATORY** for:
- ✅ **GDPR Compliance** - Secure data transmission
- ✅ **CAN-SPAM Compliance** - Sender identification
- ✅ **High Deliverability** - Avoid spam folders
- ✅ **Sender Reputation** - Build trust with ISPs
- ✅ **Security** - Prevent email spoofing

## 📋 Quick Setup Checklist

- [ ] **SPF Record** - Authorize Brevo to send emails
- [ ] **DKIM Signature** - Cryptographic email authentication
- [ ] **DMARC Policy** - Email authentication policy
- [ ] **Domain Verification** - Prove domain ownership
- [ ] **Brevo Configuration** - Link authentication to platform
- [ ] **Testing & Validation** - Verify all records work

**Time Required:** 30-45 minutes
**Technical Level:** Intermediate (DNS management required)

## 🔧 Step 1: SPF (Sender Policy Framework) Setup

### What is SPF?
SPF prevents email spoofing by specifying which mail servers are authorized to send emails on behalf of your domain.

### SPF Record Configuration

**Add this TXT record to your DNS:**

```dns
Name: @ (or your domain name)
Type: TXT
Value: v=spf1 include:spf.brevo.com ~all
TTL: 3600 (or default)
```

### Detailed Steps:

1. **Login to your DNS provider** (e.g., Cloudflare, GoDaddy, Namecheap)
2. **Navigate to DNS Management**
3. **Add new TXT record:**
   - **Host/Name:** @ (represents your root domain)
   - **Value:** `v=spf1 include:spf.brevo.com ~all`
   - **TTL:** 3600 seconds

### SPF Policy Explanation:
- `v=spf1` - SPF version 1
- `include:spf.brevo.com` - Authorize Brevo's mail servers
- `~all` - Soft fail for unauthorized servers (recommended for gradual rollout)

### Alternative SPF Values:
```dns
# Strict policy (use after testing)
v=spf1 include:spf.brevo.com -all

# Multiple email providers
v=spf1 include:spf.brevo.com include:_spf.google.com ~all

# If you have existing SPF, add Brevo to it
v=spf1 include:spf.brevo.com include:existing-provider.com ~all
```

## 🔐 Step 2: DKIM (DomainKeys Identified Mail) Setup

### What is DKIM?
DKIM adds a digital signature to your emails, proving they haven't been tampered with and are genuinely from your domain.

### DKIM Configuration Steps:

1. **Login to Brevo Dashboard**
2. **Go to Settings > Sender & IP**
3. **Select your domain**
4. **Enable DKIM authentication**
5. **Copy the DKIM record provided by Brevo**

### Example DKIM Record:
```dns
Name: mail._domainkey
Type: TXT
Value: v=DKIM1; k=rsa; p=MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQC... (long key)
TTL: 3600
```

### Add DKIM to Your DNS:
1. **Use the exact name provided by Brevo** (usually `mail._domainkey`)
2. **Copy the TXT value exactly** (don't modify the long key)
3. **Set TTL to 3600 seconds**

### Verification:
- Brevo will automatically verify the DKIM record
- Check status in Brevo dashboard (may take up to 24 hours)

## 🛡️ Step 3: DMARC (Domain-based Message Authentication) Setup

### What is DMARC?
DMARC builds on SPF and DKIM to provide clear policies for handling emails that fail authentication.

### Basic DMARC Record:
```dns
Name: _dmarc
Type: TXT
Value: v=DMARC1; p=quarantine; rua=mailto:kenny@ibs.ng; ruf=mailto:kenny@ibs.ng; pct=100
TTL: 3600
```

### DMARC Policy Options:

#### **Stage 1: Monitoring Only (Start Here)**
```dns
v=DMARC1; p=none; rua=mailto:kenny@ibs.ng; ruf=mailto:kenny@ibs.ng; pct=100
```
- `p=none` - Monitor only, don't block emails
- Use this for 2-4 weeks to gather data

#### **Stage 2: Soft Protection (Recommended)**
```dns
v=DMARC1; p=quarantine; rua=mailto:kenny@ibs.ng; ruf=mailto:kenny@ibs.ng; pct=100
```
- `p=quarantine` - Send failing emails to spam folder
- Recommended for most businesses

#### **Stage 3: Strict Protection (Advanced)**
```dns
v=DMARC1; p=reject; rua=mailto:kenny@ibs.ng; ruf=mailto:kenny@ibs.ng; pct=100
```
- `p=reject` - Block all failing emails
- Only use after thorough testing

### DMARC Parameters Explained:
- `v=DMARC1` - DMARC version
- `p=policy` - What to do with failing emails
- `rua=email` - Where to send aggregate reports
- `ruf=email` - Where to send forensic reports
- `pct=100` - Apply policy to 100% of emails

## 🏷️ Step 4: Domain Verification in Brevo

### Process:
1. **Login to Brevo Dashboard**
2. **Go to Settings > Sender & IP**
3. **Add your domain (ibs.ng)**
4. **Follow verification steps:**
   - Add provided TXT record to DNS
   - Wait for verification (up to 24 hours)
   - Confirm domain ownership

### Verification TXT Record Example:
```dns
Name: @ (or root domain)
Type: TXT
Value: brevo-code=1234567890abcdef
TTL: 3600
```

## 📊 Step 5: Testing and Validation

### 1. SPF Testing:
```bash
# Command line test
nslookup -type=txt ibs.ng

# Or use online tools:
# - MXToolbox SPF Checker
# - DMARCIAN SPF Checker
```

### 2. DKIM Testing:
```bash
# Check DKIM record
nslookup -type=txt mail._domainkey.ibs.ng

# Verify in Brevo dashboard
# Status should show "Verified" with green checkmark
```

### 3. DMARC Testing:
```bash
# Check DMARC record
nslookup -type=txt _dmarc.ibs.ng

# Use DMARC analyzers:
# - DMARCIAN Analyzer
# - MXToolbox DMARC Checker
```

### 4. Overall Email Authentication Test:
**Recommended Tools:**
- **Mail-Tester.com** - Overall email score
- **MXToolbox** - Comprehensive DNS checks
- **DMARCIAN** - DMARC-specific analysis
- **Google Admin Toolbox** - Email header analysis

## 🔄 Complete DNS Configuration Summary

Here's what your final DNS records should look like:

```dns
# SPF Record
@ TXT "v=spf1 include:spf.brevo.com ~all" 3600

# DKIM Record (get exact value from Brevo)
mail._domainkey TXT "v=DKIM1; k=rsa; p=MIGfMA0GCSqGSIb..." 3600

# DMARC Record
_dmarc TXT "v=DMARC1; p=quarantine; rua=mailto:kenny@ibs.ng; ruf=mailto:kenny@ibs.ng; pct=100" 3600

# Domain Verification (get exact value from Brevo)
@ TXT "brevo-code=1234567890abcdef" 3600
```

## 🚀 Step 6: Brevo Platform Configuration

### 1. Dedicated Sending Domain:
- **Set ibs.ng as your authenticated domain**
- **Use kenny@ibs.ng as sender address**
- **Verify domain shows "Authenticated" status**

### 2. IP Reputation Management:
- **Consider dedicated IP for high volume** (1000+ emails/day)
- **Monitor sender reputation scores**
- **Set up IP warming if using dedicated IP**

### 3. Brevo Deliverability Settings:
```json
{
  "sender": {
    "name": "Kenny Nwokoye",
    "email": "kenny@ibs.ng"
  },
  "replyTo": "kenny@ibs.ng",
  "trackingSettings": {
    "opens": true,
    "clicks": true,
    "unsubscribes": true
  },
  "authenticatedDomain": "ibs.ng"
}
```

## 📈 Step 7: Monitoring and Maintenance

### Weekly Monitoring:
- [ ] **Check Brevo deliverability dashboard**
- [ ] **Review bounce and complaint rates**
- [ ] **Monitor DMARC reports**
- [ ] **Verify DNS records are still active**

### Monthly Tasks:
- [ ] **Analyze DMARC aggregate reports**
- [ ] **Review sender reputation scores**
- [ ] **Check for new authentication standards**
- [ ] **Update DNS TTLs if needed**

### Key Metrics to Watch:
- **Delivery Rate:** Should be >98%
- **Open Rate:** Should be >20%
- **Bounce Rate:** Should be <5%
- **Complaint Rate:** Should be <0.1%
- **Unsubscribe Rate:** Should be <2%

## ⚠️ Common Issues and Solutions

### 1. SPF Record Problems:
**Issue:** Emails still going to spam
**Solutions:**
- Check for multiple SPF records (only one allowed)
- Verify include:spf.brevo.com is correct
- Use SPF checker tools to validate syntax

### 2. DKIM Verification Failures:
**Issue:** DKIM shows as "Not Verified" in Brevo
**Solutions:**
- Double-check the exact DKIM record from Brevo
- Ensure no extra spaces or characters
- Wait up to 48 hours for DNS propagation
- Contact Brevo support if issues persist

### 3. DMARC Policy Too Strict:
**Issue:** Legitimate emails being blocked
**Solutions:**
- Start with `p=none` for monitoring
- Gradually move to `p=quarantine`
- Analyze DMARC reports before tightening policy
- Check SPF and DKIM alignment

### 4. DNS Propagation Delays:
**Issue:** Records not appearing immediately
**Solutions:**
- Wait 24-48 hours for full propagation
- Check DNS with multiple tools
- Clear local DNS cache
- Contact DNS provider if delays exceed 48 hours

## 🛠️ Provider-Specific Instructions

### Cloudflare DNS:
1. **Login to Cloudflare dashboard**
2. **Select your domain**
3. **Go to DNS tab**
4. **Add TXT records as specified above**
5. **Ensure proxy status is "DNS Only" for email records**

### GoDaddy DNS:
1. **Login to GoDaddy account**
2. **Go to My Products > DNS**
3. **Add TXT records in DNS Management**
4. **Use @ for root domain records**

### Namecheap DNS:
1. **Login to Namecheap account**
2. **Go to Domain List > Manage**
3. **Advanced DNS tab**
4. **Add TXT records as specified**

## 🎯 Expected Results After Setup

### Immediate Improvements:
- ✅ **Reduced spam folder placement**
- ✅ **Improved sender reputation**
- ✅ **Better email deliverability**
- ✅ **Enhanced security against spoofing**

### Long-term Benefits:
- ✅ **Higher open rates** (emails reach inbox)
- ✅ **Better engagement** (recipients trust your emails)
- ✅ **Compliance readiness** (meet legal requirements)
- ✅ **Brand protection** (prevent email spoofing)

### Success Metrics:
- **Inbox Placement Rate:** >90%
- **Email Authentication Pass Rate:** 100%
- **Sender Reputation Score:** >90
- **DMARC Compliance:** 100%

## 📞 Support and Assistance

### If You Need Help:
1. **Technical Support:** kenny@ibs.ng
2. **Brevo Support:** Via their dashboard help section
3. **DNS Provider Support:** Contact your domain registrar
4. **Emergency Issues:** Follow manual unsubscribe procedures

### Documentation Links:
- **Brevo Authentication Guide:** https://help.brevo.com/hc/en-us/articles/209462022
- **SPF Specification:** RFC 7208
- **DKIM Specification:** RFC 6376
- **DMARC Specification:** RFC 7489

## 🏁 Completion Checklist

Mark each item as complete:

### DNS Records Added:
- [ ] SPF record: `v=spf1 include:spf.brevo.com ~all`
- [ ] DKIM record: (value from Brevo dashboard)
- [ ] DMARC record: `v=DMARC1; p=quarantine; rua=mailto:kenny@ibs.ng`
- [ ] Domain verification record: (value from Brevo)

### Brevo Configuration:
- [ ] Domain verified in Brevo dashboard
- [ ] DKIM authentication enabled
- [ ] Sender address set to kenny@ibs.ng
- [ ] All authentication status shows "Verified"

### Testing Completed:
- [ ] SPF record validated
- [ ] DKIM signature working
- [ ] DMARC policy active
- [ ] Test email sent and delivered to inbox
- [ ] Mail-tester.com score >8/10

### Monitoring Setup:
- [ ] DMARC reports configured
- [ ] Brevo deliverability dashboard reviewed
- [ ] Weekly monitoring schedule established
- [ ] Bounce and complaint tracking active

## 🎉 Congratulations!

Once all items are checked, your email authentication is complete and you've significantly improved:

- **Legal Compliance** (GDPR, CAN-SPAM)
- **Email Deliverability** (inbox placement)
- **Security** (spoofing protection)
- **Brand Trust** (verified sender identity)

Your Internet Business School emails will now have the highest deliverability and compliance standards!

---
*Email Authentication Setup Guide Complete*
*Status: CRITICAL - Must Complete Before Email Campaigns*
*Next Review: 30 days after implementation*