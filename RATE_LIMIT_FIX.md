# Rate Limit 403 Error - Fix Guide

## Problem
Getting **403 Forbidden** error when trying to send login OTP or signup. This is caused by the rate limiter blocking too many requests from the same IP address.

## Root Cause
1. **Rate limits were too strict**: Only 10 OTP requests per 15 minutes
2. **Proxy configuration missing**: Server wasn't properly identifying client IPs behind Render/Vercel proxy
3. **All requests from same IP**: When deployed, all requests appear to come from the proxy IP

## What We Fixed

### 1. Increased Rate Limits
**Before:**
- Signup: 10 requests/hour
- Login: 20 requests/15 minutes
- OTP: 10 requests/15 minutes

**After:**
- Signup: 50 requests/hour
- Login: 50 requests/15 minutes
- OTP: 50 requests/15 minutes

### 2. Added Trust Proxy Configuration
Added to `server.js`:
```javascript
app.set('trust proxy', 1);
```

This tells Express to trust the `X-Forwarded-*` headers from Render/Vercel, allowing it to see the real client IP instead of the proxy IP.

### 3. Added Better Logging
Now logs when rate limits are hit:
```
⚠️ Rate limit exceeded for IP: 123.456.789.0
🚫 Rate limit reached for IP: 123.456.789.0
```

### 4. Skip Failed Requests
Added `skipFailedRequests: true` so only successful requests count toward the limit.

## Files Changed
- ✅ `Backend/src/middleware/rateLimiter.js` - Increased limits, added logging
- ✅ `Backend/server.js` - Added trust proxy configuration

## How to Deploy the Fix

### Option 1: Git Push (Recommended)
```bash
cd Backend
git add .
git commit -m "Fix: Increase rate limits and add trust proxy for Render"
git push origin main
```

Render will automatically redeploy when it detects the push.

### Option 2: Manual Redeploy
1. Go to your Render dashboard
2. Find your backend service
3. Click "Manual Deploy" → "Deploy latest commit"

## Testing After Deployment

### 1. Wait for Deployment
Wait for Render to finish deploying (usually 2-3 minutes).

### 2. Test Signup
Try signing up with a new email:
```
POST https://nextix-backend-ovp5.onrender.com/api/auth/signup
{
  "name": "Test User",
  "email": "test@example.com",
  "password": "Test123!"
}
```

### 3. Test Login OTP
Try sending login OTP:
```
POST https://nextix-backend-ovp5.onrender.com/api/auth/send-login-otp
{
  "email": "test@example.com"
}
```

### 4. Check Logs
In Render dashboard, check the logs for:
- ✅ "📡 Sending email via Resend..." or "📡 Sending email via SMTP..."
- ✅ "✅ Email sent successfully..."
- ❌ No "⚠️ Rate limit exceeded" messages

## If Still Getting 403

### Check 1: Clear Rate Limit Cache
The old rate limit data might still be cached. Wait 15 minutes for it to expire, or restart your Render service:
1. Go to Render dashboard
2. Click "Manual Deploy" → "Clear build cache & deploy"

### Check 2: Verify Environment Variables
Make sure these are set in Render:
- `RESEND_API_KEY` or SMTP credentials
- `EMAIL_FROM`
- `MONGO_URI`
- `JWT_SECRET`

### Check 3: Test Locally First
```bash
cd Backend
npm install
node server.js
```

Then test with Postman or curl:
```bash
curl -X POST http://localhost:5000/api/auth/send-login-otp \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com"}'
```

### Check 4: Temporarily Disable Rate Limiting
If you need to test without rate limits, comment them out in `auth.routes.js`:

```javascript
// Temporarily disable for testing
// router.post("/send-login-otp", otpLimiter, controller.sendLoginOtp);
router.post("/send-login-otp", controller.sendLoginOtp);
```

**⚠️ Remember to re-enable after testing!**

## Rate Limit Headers
After the fix, you'll see these headers in responses:
```
RateLimit-Limit: 50
RateLimit-Remaining: 49
RateLimit-Reset: 1715520000
```

This tells you:
- **Limit**: Maximum requests allowed (50)
- **Remaining**: How many requests you have left (49)
- **Reset**: When the limit resets (Unix timestamp)

## Production Recommendations

### For High Traffic
If you expect high traffic, consider:

1. **Use Redis for rate limiting** (distributed cache):
```javascript
const RedisStore = require('rate-limit-redis');
const redis = require('redis');

const client = redis.createClient({
  url: process.env.REDIS_URL
});

const limiter = rateLimit({
  store: new RedisStore({
    client: client,
  }),
  // ... other options
});
```

2. **Implement per-user rate limiting** instead of per-IP:
```javascript
const otpLimiter = rateLimit({
  keyGenerator: (req) => req.body.email || req.ip,
  // ... other options
});
```

3. **Add CAPTCHA** for sensitive endpoints (signup, login)

### For Development
Disable rate limiting in development:
```javascript
const otpLimiter = process.env.NODE_ENV === 'production' 
  ? createLimiter(15, 50, 'Too many requests')
  : (req, res, next) => next(); // No limit in dev
```

## Summary

✅ **Rate limits increased** from 10 to 50 requests per window
✅ **Trust proxy enabled** to properly identify client IPs
✅ **Better logging** to debug rate limit issues
✅ **Skip failed requests** so errors don't count toward limit

Your 403 error should be fixed after redeploying! 🎉

## Need Help?
If you're still getting 403 errors after following this guide:
1. Check Render logs for error messages
2. Verify environment variables are set
3. Wait 15 minutes for rate limit cache to clear
4. Try the "Clear build cache & deploy" option in Render
