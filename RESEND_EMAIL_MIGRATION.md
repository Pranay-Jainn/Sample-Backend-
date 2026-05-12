# Resend Email Migration

## Overview
Successfully migrated from SMTP (Gmail) to Resend for email delivery. Resend is more reliable for deployed applications and doesn't have the same restrictions as Gmail SMTP.

## Changes Made

### 1. Installed Resend Package
```bash
npm install resend
```

### 2. Updated Email Utility (`Backend/src/shared/utils/sendEmail.js`)
- Replaced `nodemailer` with `resend`
- Updated `sendOTPEmail` function to use Resend API
- Added generic `sendEmail` function for other email use cases (partner requests, notifications, etc.)
- Maintained the same beautiful HTML email template
- Kept console logging for development debugging

### 3. Updated Environment Variables (`Backend/.env`)
**Added:**
- `RESEND_API_KEY=re_NgozGazw_FhP1ndFeum7GsJ2GLafTBRF3`
- Updated `EMAIL_FROM="NexTix <onboarding@resend.dev>"`

**Kept (for reference):**
- Old SMTP credentials (marked as legacy)

### 4. Updated `.env.example`
- Added Resend configuration as recommended method
- Marked SMTP as legacy/optional

## How It Works

### Resend Email Sending
```javascript
const { Resend } = require('resend');
const resend = new Resend(process.env.RESEND_API_KEY);

await resend.emails.send({
  from: 'NexTix <onboarding@resend.dev>',
  to: ['user@example.com'],
  subject: 'Your Subject',
  html: '<html>...</html>',
});
```

### Functions Available
1. **`sendOTPEmail(to, otp, type, name)`** - For OTP emails (signup, login, password reset)
2. **`sendEmail({ to, subject, html })`** - For generic emails (partner requests, notifications)

## Benefits of Resend

✅ **More Reliable**: Better deliverability than Gmail SMTP
✅ **No SMTP Restrictions**: No daily sending limits or security blocks
✅ **Works on Deployed Sites**: No issues with hosting providers blocking SMTP ports
✅ **Better for Production**: Designed for transactional emails
✅ **Simple API**: Easier to use than SMTP configuration
✅ **Better Tracking**: Email delivery status and analytics

## Testing

### Development
OTP codes are still logged to console for easy testing:
```
=========================================
🔑 DEV MODE: OTP for user@example.com is: 123456
=========================================
```

### Production
Emails will be sent via Resend to actual email addresses.

## Important Notes

### Email From Address
Currently using: `NexTix <onboarding@resend.dev>`

**For Production**, you should:
1. Add your own domain to Resend
2. Verify the domain
3. Update `EMAIL_FROM` to use your domain: `NexTix <noreply@yourdomain.com>`

### Resend Free Tier
- 100 emails/day
- 3,000 emails/month
- Perfect for development and small-scale production

### Upgrading
If you need more emails, Resend has affordable paid plans starting at $20/month for 50,000 emails.

## Deployment Checklist

When deploying to production:

1. ✅ Set `RESEND_API_KEY` environment variable
2. ✅ Set `EMAIL_FROM` environment variable
3. ⚠️ (Optional) Add and verify your custom domain in Resend
4. ⚠️ (Optional) Update `EMAIL_FROM` to use your custom domain
5. ✅ Remove or comment out old SMTP variables (not needed)

## Rollback (If Needed)

If you need to rollback to SMTP:

1. Reinstall nodemailer: `npm install nodemailer`
2. Restore the old `sendEmail.js` from git history
3. Update `.env` to use SMTP credentials
4. Restart the server

## API Key Security

⚠️ **IMPORTANT**: The Resend API key in `.env` should NEVER be committed to git or shared publicly.

For production:
- Use environment variables on your hosting platform
- Never hardcode the API key in source code
- Rotate the key if it's ever exposed

## Support

- Resend Documentation: https://resend.com/docs
- Resend Dashboard: https://resend.com/emails
- API Keys: https://resend.com/api-keys
