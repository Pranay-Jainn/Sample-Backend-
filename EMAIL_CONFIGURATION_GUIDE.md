# Email Configuration Guide - Dual System (Resend + SMTP)

## Overview
Your NexTix backend now supports **both Resend and SMTP** for email delivery, with automatic fallback for maximum reliability.

## How It Works

### Priority System
1. **Resend** (Primary) - Tries first if `RESEND_API_KEY` is set
2. **SMTP** (Fallback) - Used if Resend fails or is not configured
3. **No Email** - Logs OTP to console if neither is configured

### Automatic Fallback
If Resend fails (API error, rate limit, etc.), the system automatically falls back to SMTP if configured.

```
Resend ✅ → Email sent via Resend
Resend ❌ → Try SMTP ✅ → Email sent via SMTP
Resend ❌ → SMTP ❌ → Email failed (OTP logged to console)
```

## Configuration Options

### Option 1: Resend Only (Recommended for Production)

**Best for**: Deployed applications, production use

```env
RESEND_API_KEY=re_NgozGazw_FhP1ndFeum7GsJ2GLafTBRF3
EMAIL_FROM="NexTix <onboarding@resend.dev>"
```

**Pros:**
- ✅ Works on deployed sites (Vercel, Render, etc.)
- ✅ No SMTP port blocking issues
- ✅ Better deliverability
- ✅ Simple setup

**Cons:**
- ⚠️ Requires API key
- ⚠️ Free tier: 100 emails/day

### Option 2: SMTP Only (Good for Development)

**Best for**: Local development, testing

```env
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_16_char_app_password
EMAIL_FROM="NexTix <your_gmail@gmail.com>"
```

**Pros:**
- ✅ Free (no API key needed)
- ✅ Works locally
- ✅ Familiar setup

**Cons:**
- ⚠️ May not work on some hosting providers
- ⚠️ Gmail daily limits (500 emails/day)
- ⚠️ Requires app password setup

### Option 3: Both (Maximum Reliability) ⭐ Recommended

**Best for**: Production with fallback

```env
# Primary: Resend
RESEND_API_KEY=re_NgozGazw_FhP1ndFeum7GsJ2GLafTBRF3
EMAIL_FROM="NexTix <onboarding@resend.dev>"

# Fallback: SMTP
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_16_char_app_password
```

**Pros:**
- ✅ Maximum reliability (dual system)
- ✅ Automatic fallback if one fails
- ✅ Best of both worlds

**Cons:**
- ⚠️ Requires both setups

## Setup Instructions

### Setup Resend

1. **Sign up**: https://resend.com/signup
2. **Get API Key**: https://resend.com/api-keys
3. **Add to .env**:
   ```env
   RESEND_API_KEY=re_your_api_key_here
   EMAIL_FROM="NexTix <onboarding@resend.dev>"
   ```

### Setup SMTP (Gmail)

1. **Enable 2-Step Verification**:
   - Go to: https://myaccount.google.com/security
   - Enable "2-Step Verification"

2. **Create App Password**:
   - Go to: https://myaccount.google.com/apppasswords
   - Select "Mail" and your device
   - Copy the 16-character password

3. **Add to .env**:
   ```env
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your_gmail@gmail.com
   EMAIL_PASS=abcd efgh ijkl mnop  # Remove spaces!
   ```

## Testing

### Test Resend Only
```env
RESEND_API_KEY=re_NgozGazw_FhP1ndFeum7GsJ2GLafTBRF3
EMAIL_FROM="NexTix <onboarding@resend.dev>"
# Comment out SMTP credentials
# EMAIL_HOST=...
# EMAIL_USER=...
# EMAIL_PASS=...
```

Restart server and test signup. Check logs:
```
📡 Sending email via Resend...
✅ Email sent successfully via Resend: abc123...
```

### Test SMTP Only
```env
# Comment out Resend
# RESEND_API_KEY=...

EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_app_password
EMAIL_FROM="NexTix <your_gmail@gmail.com>"
```

Restart server and test signup. Check logs:
```
📡 Sending email via SMTP...
✅ Email sent successfully via SMTP: <message-id>
```

### Test Fallback
```env
# Set invalid Resend key to trigger fallback
RESEND_API_KEY=re_invalid_key

# Valid SMTP credentials
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_app_password
```

Restart server and test signup. Check logs:
```
📡 Sending email via Resend...
❌ Resend failed: Invalid API key
🔄 Falling back to SMTP...
📡 Sending email via SMTP...
✅ Email sent successfully via SMTP: <message-id>
```

## Logs & Debugging

### Successful Resend
```
=========================================
🔑 DEV MODE: OTP for user@example.com is: 123456
=========================================
📡 Sending email via Resend...
✅ Email sent successfully via Resend: abc123def456
```

### Successful SMTP
```
=========================================
🔑 DEV MODE: OTP for user@example.com is: 123456
=========================================
📡 Sending email via SMTP...
✅ Email sent successfully via SMTP: <20240511123456.abc@gmail.com>
```

### Fallback Scenario
```
=========================================
🔑 DEV MODE: OTP for user@example.com is: 123456
=========================================
📡 Sending email via Resend...
❌ Resend failed: Rate limit exceeded
🔄 Falling back to SMTP...
📡 Sending email via SMTP...
✅ Email sent successfully via SMTP: <20240511123456.abc@gmail.com>
```

### No Email Service
```
=========================================
🔑 DEV MODE: OTP for user@example.com is: 123456
=========================================
⚠️ Email not sent - No email service configured.
⚠️ Please set either RESEND_API_KEY or SMTP credentials.
```

## Deployment

### Vercel / Render / Other Platforms

Add these environment variables:

**For Resend + SMTP (Recommended):**
```
RESEND_API_KEY=re_NgozGazw_FhP1ndFeum7GsJ2GLafTBRF3
EMAIL_FROM=NexTix <onboarding@resend.dev>
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_app_password
```

**For Resend Only:**
```
RESEND_API_KEY=re_NgozGazw_FhP1ndFeum7GsJ2GLafTBRF3
EMAIL_FROM=NexTix <onboarding@resend.dev>
```

**For SMTP Only:**
```
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_app_password
EMAIL_FROM=NexTix <your_gmail@gmail.com>
```

## Troubleshooting

### Issue: "No email service configured"
**Cause**: Neither Resend nor SMTP is configured

**Solution**: Add at least one:
- Resend: Set `RESEND_API_KEY`
- SMTP: Set `EMAIL_HOST`, `EMAIL_USER`, `EMAIL_PASS`

### Issue: "Resend failed" but no fallback
**Cause**: SMTP not configured

**Solution**: Add SMTP credentials for fallback:
```env
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_app_password
```

### Issue: "SMTP authentication failed"
**Cause**: Invalid app password or 2-step verification not enabled

**Solution**:
1. Enable 2-Step Verification on Google Account
2. Generate new App Password
3. Use the 16-character password (remove spaces)

### Issue: "Testing domain restriction" (Resend)
**Cause**: Using `resend.dev` domain, can only send to your email

**Solution**:
- Test with your Resend account email only
- OR verify your custom domain in Resend dashboard

### Issue: Emails going to spam
**Solution**:
- **Resend**: Verify your custom domain
- **SMTP**: Use Gmail's "From" address
- Add SPF, DKIM, DMARC records

## Best Practices

### Development
```env
# Use SMTP for local development (free, no API key needed)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_app_password
EMAIL_FROM="NexTix <your_gmail@gmail.com>"
```

### Staging
```env
# Use Resend with fallback
RESEND_API_KEY=re_your_api_key
EMAIL_FROM="NexTix <onboarding@resend.dev>"
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_app_password
```

### Production
```env
# Use Resend with verified domain + SMTP fallback
RESEND_API_KEY=re_your_api_key
EMAIL_FROM="NexTix <noreply@yourdomain.com>"
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_app_password
```

## Monitoring

Check your email service dashboards:

- **Resend**: https://resend.com/emails
- **Gmail**: Check "Sent" folder

Monitor server logs for:
- Which service is being used
- Fallback triggers
- Error messages

## Cost Comparison

| Service | Free Tier | Paid Plans |
|---------|-----------|------------|
| **Resend** | 100/day, 3,000/month | $20/month for 50,000 |
| **Gmail SMTP** | 500/day | N/A (not for commercial use) |
| **SendGrid** | 100/day | $15/month for 40,000 |
| **Mailgun** | 5,000/month | $35/month for 50,000 |

## Recommendation

**For Production**: Use **Resend + SMTP fallback**
- Primary: Resend (reliable, works everywhere)
- Fallback: SMTP (backup if Resend fails)
- Cost: $0/month for small projects

**For Development**: Use **SMTP only**
- Simple setup
- No API key needed
- Free

## Support

- Resend Docs: https://resend.com/docs
- Nodemailer Docs: https://nodemailer.com/
- Gmail App Passwords: https://support.google.com/accounts/answer/185833

## Summary

✅ **Dual email system** for maximum reliability
✅ **Automatic fallback** from Resend to SMTP
✅ **Flexible configuration** - use one or both
✅ **Production-ready** with proper error handling
✅ **Development-friendly** with console logging

Your emails will always be delivered! 📧
