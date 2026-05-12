# Quick Deploy to Vercel - 5 Minutes ⚡

## Step 1: Push Your Code to Git (if not already done)

```bash
cd Backend
git add .
git commit -m "Add Vercel configuration"
git push origin main
```

## Step 2: Deploy to Vercel

### Option A: Via Dashboard (Easiest) 🖱️

1. Go to https://vercel.com/new
2. Click "Import Git Repository"
3. Select your `NexTix-Backend` repository
4. Click "Import"
5. **Root Directory**: Leave as `./` (or set to `Backend` if needed)
6. Click "Environment Variables" and add:

```
MONGO_URI = mongodb+srv://nextixadmin:NextixPass123@nextix.zhmelqh.mongodb.net/?appName=NexTix
JWT_SECRET = your_super_secret_jwt_key_change_this_in_production_min_32_chars
RESEND_API_KEY = re_NgozGazw_FhP1ndFeum7GsJ2GLafTBRF3
EMAIL_FROM = NexTix <onboarding@resend.dev>
CLIENT_URL = https://nex-tix-frontend.vercel.app
OTP_EXPIRY_MINUTES = 10
ADMIN_SECRET = nextix_admin_123
JWT_EXPIRES_IN = 7d
```

7. Click "Deploy"
8. Wait 2-3 minutes ⏳
9. Done! You'll get a URL like: `https://nextix-backend.vercel.app` 🎉

### Option B: Via CLI (For Developers) 💻

```bash
# Install Vercel CLI
npm install -g vercel

# Login
vercel login

# Deploy
cd Backend
vercel

# Add environment variables
vercel env add MONGO_URI
vercel env add JWT_SECRET
vercel env add RESEND_API_KEY
vercel env add EMAIL_FROM
vercel env add CLIENT_URL
vercel env add OTP_EXPIRY_MINUTES
vercel env add ADMIN_SECRET
vercel env add JWT_EXPIRES_IN

# Deploy to production
vercel --prod
```

## Step 3: Test Your Deployment

Open your browser and visit:
```
https://your-backend-url.vercel.app/
```

You should see:
```json
{
  "message": "Welcome to NexTix API",
  "version": "1.0.0",
  "endpoints": { ... }
}
```

## Step 4: Update Frontend

Update your frontend API URL to point to Vercel:

```javascript
// In your frontend .env or config
VITE_API_URL=https://your-backend-url.vercel.app
```

## Step 5: Update CORS (Important!)

After deployment, update `Backend/server.js`:

```javascript
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:3000",
  "https://nex-tix-frontend.vercel.app",
  "https://your-backend-url.vercel.app", // Add this!
];
```

Then push the changes:
```bash
git add .
git commit -m "Update CORS for Vercel"
git push origin main
```

Vercel will automatically redeploy! 🚀

## Troubleshooting

### ❌ "Function Execution Timeout"
- Your function took >10 seconds
- Optimize database queries
- Or upgrade to Vercel Pro ($20/month for 60s timeout)

### ❌ "CORS Error"
- Add your frontend URL to `allowedOrigins` in `server.js`
- Push changes to trigger redeploy

### ❌ "Database Connection Failed"
- Check `MONGO_URI` in Vercel environment variables
- Ensure MongoDB Atlas allows connections from `0.0.0.0/0`

### ❌ "Module not found"
- Run `npm install` locally
- Commit `package.json` and `package-lock.json`
- Push to trigger redeploy

## View Logs

1. Go to https://vercel.com/dashboard
2. Click on your project
3. Click "Deployments"
4. Click on latest deployment
5. Click "View Function Logs"

## That's It! 🎉

Your backend is now live on Vercel!

**Your URLs:**
- Backend: `https://your-backend-url.vercel.app`
- Frontend: `https://nex-tix-frontend.vercel.app`

**Free Tier Includes:**
- ✅ 100 GB bandwidth/month
- ✅ Automatic HTTPS
- ✅ Automatic deployments on git push
- ✅ Preview deployments for branches
- ✅ Global CDN

**Cost: $0/month** 💰

Need help? Check `VERCEL_DEPLOYMENT_GUIDE.md` for detailed instructions!
