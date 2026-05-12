# Render Deployment Guide - Environment Variables

## Issue
Your Render deployment is failing because the `RESEND_API_KEY` environment variable is not set.

## Error Message
```
Error: Missing API key. Pass it to the constructor `new Resend("re_123")`
```

## Solution: Add Environment Variables to Render

### Step-by-Step Instructions:

1. **Go to Render Dashboard**
   - Visit: https://dashboard.render.com
   - Login to your account

2. **Select Your Service**
   - Click on your backend service: `NexTix-Backend`

3. **Go to Environment Tab**
   - In the left sidebar, click **"Environment"**

4. **Add Environment Variables**
   Click **"Add Environment Variable"** and add these:

   **Variable 1:**
   ```
   Key: RESEND_API_KEY
   Value: re_NgozGazw_FhP1ndFeum7GsJ2GLafTBRF3
   ```

   **Variable 2:**
   ```
   Key: EMAIL_FROM
   Value: NexTix <onboarding@resend.dev>
   ```

   **Variable 3 (if not already set):**
   ```
   Key: MONGO_URI
   Value: mongodb+srv://nextixadmin:NextixPass123@nextix.zhmelqh.mongodb.net/?appName=NexTix
   ```

   **Variable 4 (if not already set):**
   ```
   Key: JWT_SECRET
   Value: your_super_secret_jwt_key_change_this_in_production_min_32_chars
   ```

   **Variable 5 (if not already set):**
   ```
   Key: ADMIN_SECRET
   Value: nextix_admin_123
   ```

   **Variable 6 (if not already set):**
   ```
   Key: CLIENT_URL
   Value: https://your-frontend-url.onrender.com
   ```

   **Variable 7 (if not already set):**
   ```
   Key: OTP_EXPIRY_MINUTES
   Value: 10
   ```

5. **Save Changes**
   - Click **"Save Changes"** button
   - Render will automatically trigger a new deployment

6. **Wait for Deployment**
   - Watch the logs to ensure deployment succeeds
   - Look for: `==> Build successful 🎉`
   - Then: `Server running on port 5000`

## Verification

After deployment completes, check the logs for:

```
✅ MongoDB connected successfully
🚀 Server running on port 5000
```

When someone tries to sign up, you should see:
```
=========================================
🔑 DEV MODE: OTP for user@example.com is: 123456
=========================================
📡 Sending email via Resend...
✅ Email sent successfully via Resend: abc123...
```

## Important Notes

### Testing Mode
Currently using `onboarding@resend.dev` which only sends emails to your registered email address (`rockpranayjain2006@gmail.com`).

### Production Mode
To send emails to all users:
1. Verify your domain `nextix.com` in Resend dashboard
2. Add DNS records to your domain registrar
3. Wait for verification
4. Update `EMAIL_FROM` in Render:
   ```
   EMAIL_FROM: NexTix <noreply@nextix.com>
   ```

## Troubleshooting

### Issue: Deployment still fails
**Solution**: Check if all environment variables are set correctly. Go to Environment tab and verify each one.

### Issue: Server starts but emails don't send
**Solution**: Check the logs for error messages. Look for:
```
⚠️ Email not sent because Resend API key is not configured.
```

### Issue: "Testing domain restriction" error
**Solution**: This means you're trying to send to an email that's not your Resend account email. Either:
- Test with `rockpranayjain2006@gmail.com` only
- OR verify your domain `nextix.com` in Resend

## Environment Variables Checklist

- [ ] `RESEND_API_KEY` - Set to your Resend API key
- [ ] `EMAIL_FROM` - Set to sender email address
- [ ] `MONGO_URI` - MongoDB connection string
- [ ] `JWT_SECRET` - Secret key for JWT tokens
- [ ] `ADMIN_SECRET` - Secret key for admin registration
- [ ] `CLIENT_URL` - Frontend URL
- [ ] `OTP_EXPIRY_MINUTES` - OTP expiration time
- [ ] `PORT` - (Optional, Render sets this automatically)

## Quick Reference

### Render Dashboard URLs
- Dashboard: https://dashboard.render.com
- Your Service: https://dashboard.render.com/web/[your-service-id]
- Environment: https://dashboard.render.com/web/[your-service-id]/env
- Logs: https://dashboard.render.com/web/[your-service-id]/logs

### Resend Dashboard URLs
- Dashboard: https://resend.com/overview
- API Keys: https://resend.com/api-keys
- Domains: https://resend.com/domains
- Logs: https://resend.com/emails

## After Deployment

1. Test signup with your email: `rockpranayjain2006@gmail.com`
2. Check if OTP email arrives
3. Verify the email comes from `NexTix <onboarding@resend.dev>`
4. Check Render logs for success messages

## Next Steps

Once everything works:
1. Verify your domain in Resend
2. Update `EMAIL_FROM` to use your domain
3. Test with different email addresses
4. Monitor email delivery in Resend dashboard
