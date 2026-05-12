# Vercel Deployment Guide for NexTix Backend

## Overview
This guide will help you deploy your NexTix backend to Vercel as a serverless function.

## Prerequisites
- Vercel account (sign up at https://vercel.com)
- Git repository with your backend code
- All environment variables ready

## Files Created for Vercel

### 1. `vercel.json`
This file configures how Vercel builds and routes your application.

```json
{
  "version": 2,
  "builds": [
    {
      "src": "server.js",
      "use": "@vercel/node"
    }
  ],
  "routes": [
    {
      "src": "/(.*)",
      "dest": "server.js"
    }
  ],
  "env": {
    "NODE_ENV": "production"
  }
}
```

## Deployment Steps

### Option 1: Deploy via Vercel Dashboard (Recommended)

1. **Go to Vercel Dashboard**
   - Visit: https://vercel.com/dashboard
   - Click "Add New" → "Project"

2. **Import Git Repository**
   - Connect your GitHub/GitLab/Bitbucket account
   - Select your `NexTix-Backend` repository
   - Click "Import"

3. **Configure Project**
   - **Framework Preset**: Other
   - **Root Directory**: `./` (or `Backend` if your repo has both frontend and backend)
   - **Build Command**: Leave empty or use `npm install`
   - **Output Directory**: Leave empty
   - **Install Command**: `npm install`

4. **Add Environment Variables**
   Click "Environment Variables" and add these:

   ```
   MONGO_URI = mongodb+srv://nextixadmin:NextixPass123@nextix.zhmelqh.mongodb.net/?appName=NexTix
   JWT_SECRET = your_super_secret_jwt_key_change_this_in_production_min_32_chars
   JWT_EXPIRES_IN = 7d
   RESEND_API_KEY = re_NgozGazw_FhP1ndFeum7GsJ2GLafTBRF3
   EMAIL_FROM = NexTix <onboarding@resend.dev>
   CLIENT_URL = https://your-frontend-url.vercel.app
   OTP_EXPIRY_MINUTES = 10
   ADMIN_SECRET = nextix_admin_123
   ```

5. **Deploy**
   - Click "Deploy"
   - Wait for deployment to complete
   - You'll get a URL like: `https://nextix-backend.vercel.app`

### Option 2: Deploy via Vercel CLI

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Login to Vercel**
   ```bash
   vercel login
   ```

3. **Navigate to Backend Directory**
   ```bash
   cd Backend
   ```

4. **Deploy**
   ```bash
   vercel
   ```

5. **Follow the prompts:**
   - Set up and deploy? `Y`
   - Which scope? Select your account
   - Link to existing project? `N`
   - What's your project's name? `nextix-backend`
   - In which directory is your code located? `./`
   - Want to override the settings? `N`

6. **Add Environment Variables**
   ```bash
   vercel env add MONGO_URI
   vercel env add JWT_SECRET
   vercel env add RESEND_API_KEY
   vercel env add EMAIL_FROM
   vercel env add CLIENT_URL
   vercel env add OTP_EXPIRY_MINUTES
   vercel env add ADMIN_SECRET
   ```

7. **Deploy to Production**
   ```bash
   vercel --prod
   ```

## Important Configuration Changes

### 1. Update CORS Origins

After deployment, update your `server.js` to include your Vercel backend URL:

```javascript
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:3000",
  "https://nex-tix-frontend.vercel.app",
  "https://nextix-backend.vercel.app", // Add your Vercel backend URL
];
```

### 2. Update Frontend API URL

In your frontend, update the API base URL to point to your Vercel deployment:

```javascript
// Frontend/src/services/api.js or similar
const API_BASE_URL = process.env.VITE_API_URL || 'https://nextix-backend.vercel.app';
```

## Environment Variables Checklist

Make sure all these are set in Vercel:

- [ ] `MONGO_URI` - MongoDB connection string
- [ ] `JWT_SECRET` - Secret key for JWT tokens
- [ ] `JWT_EXPIRES_IN` - JWT expiration time (e.g., "7d")
- [ ] `RESEND_API_KEY` - Resend API key for emails
- [ ] `EMAIL_FROM` - Sender email address
- [ ] `CLIENT_URL` - Frontend URL (for CORS and redirects)
- [ ] `OTP_EXPIRY_MINUTES` - OTP expiration time
- [ ] `ADMIN_SECRET` - Secret key for admin operations

## Testing Your Deployment

1. **Check the Root Endpoint**
   ```bash
   curl https://your-backend-url.vercel.app/
   ```
   
   Should return:
   ```json
   {
     "message": "Welcome to NexTix API",
     "version": "1.0.0",
     "endpoints": { ... }
   }
   ```

2. **Test API Endpoints**
   ```bash
   # Test signup
   curl -X POST https://your-backend-url.vercel.app/api/auth/signup \
     -H "Content-Type: application/json" \
     -d '{"name":"Test User","email":"test@example.com","password":"Test@123"}'
   ```

3. **Check Logs**
   - Go to Vercel Dashboard
   - Click on your project
   - Go to "Deployments" → Click on latest deployment
   - Click "View Function Logs"

## Common Issues & Solutions

### Issue 1: "Function Execution Timeout"
**Cause**: Vercel has a 10-second timeout for serverless functions (60s on Pro plan)

**Solution**: 
- Optimize database queries
- Use connection pooling for MongoDB
- Consider upgrading to Vercel Pro if needed

### Issue 2: "Module not found"
**Cause**: Missing dependencies in `package.json`

**Solution**:
```bash
cd Backend
npm install
git add package.json package-lock.json
git commit -m "Update dependencies"
git push
```

### Issue 3: "CORS Error"
**Cause**: Frontend URL not in allowed origins

**Solution**: Update `allowedOrigins` in `server.js` to include your frontend URL

### Issue 4: "Database Connection Failed"
**Cause**: MongoDB connection string not set or incorrect

**Solution**: 
- Check `MONGO_URI` in Vercel environment variables
- Ensure MongoDB Atlas allows connections from anywhere (0.0.0.0/0)
- Check MongoDB Atlas network access settings

### Issue 5: "Cold Start Delays"
**Cause**: Serverless functions have cold starts

**Solution**:
- This is normal for serverless
- First request may be slow (2-5 seconds)
- Subsequent requests are fast
- Consider Vercel Pro for better performance

## Vercel Limitations

### Free Tier Limits:
- ✅ 100 GB bandwidth/month
- ✅ 100 deployments/day
- ⚠️ 10-second function timeout
- ⚠️ 250 MB function size
- ⚠️ Cold starts on inactivity

### Recommendations:
- Use Vercel for API endpoints
- Keep functions lightweight
- Use MongoDB Atlas for database (not local)
- Monitor usage in Vercel dashboard

## Continuous Deployment

Once set up, Vercel automatically deploys when you push to your repository:

1. **Push to Git**
   ```bash
   git add .
   git commit -m "Update backend"
   git push origin main
   ```

2. **Automatic Deployment**
   - Vercel detects the push
   - Builds and deploys automatically
   - You get a notification when done

3. **Preview Deployments**
   - Every branch gets a preview URL
   - Test changes before merging to main
   - Preview URL: `https://nextix-backend-git-branch-name.vercel.app`

## Custom Domain (Optional)

1. **Go to Project Settings**
   - Vercel Dashboard → Your Project → Settings → Domains

2. **Add Domain**
   - Enter your domain: `api.nextix.com`
   - Follow DNS configuration instructions

3. **Update Environment Variables**
   - Update `CLIENT_URL` if needed
   - Update CORS origins in code

## Monitoring & Logs

### View Logs:
1. Go to Vercel Dashboard
2. Click on your project
3. Go to "Deployments"
4. Click on a deployment
5. Click "View Function Logs"

### Monitor Performance:
1. Go to "Analytics" tab
2. View request counts, errors, and response times

## Rollback

If a deployment fails:

1. **Go to Deployments**
2. **Find a working deployment**
3. **Click "..." menu**
4. **Click "Promote to Production"**

## Support & Resources

- Vercel Documentation: https://vercel.com/docs
- Vercel Node.js Guide: https://vercel.com/docs/functions/serverless-functions/runtimes/node-js
- Vercel Support: https://vercel.com/support
- Community: https://github.com/vercel/vercel/discussions

## Comparison: Render vs Vercel

| Feature | Render | Vercel |
|---------|--------|--------|
| **Type** | Traditional server | Serverless functions |
| **Cold Starts** | No | Yes (2-5s) |
| **Timeout** | No limit | 10s (Free), 60s (Pro) |
| **Pricing** | $7/month | Free tier available |
| **Best For** | Long-running processes | API endpoints |
| **Database** | Can host DB | External DB only |
| **WebSockets** | ✅ Yes | ❌ No |
| **Cron Jobs** | ✅ Yes | ✅ Yes (Pro) |

## Recommendation

**Use Vercel if:**
- You want free hosting
- Your API is stateless
- Requests complete in <10 seconds
- You don't need WebSockets

**Use Render if:**
- You need long-running processes
- You want traditional server behavior
- You need WebSockets
- You want to avoid cold starts

**Best Setup:**
- Frontend: Vercel
- Backend API: Vercel (Free tier)
- Database: MongoDB Atlas (Free tier)
- Emails: Resend (Free tier)

Total cost: **$0/month** for small projects! 🎉

## Next Steps

1. ✅ Create `vercel.json` (already done)
2. ✅ Ensure `server.js` exports app (already done)
3. 🔲 Push code to Git repository
4. 🔲 Deploy to Vercel via dashboard
5. 🔲 Add environment variables
6. 🔲 Test all endpoints
7. 🔲 Update frontend API URL
8. 🔲 Update CORS origins
9. 🔲 Monitor logs and performance

Good luck with your deployment! 🚀
