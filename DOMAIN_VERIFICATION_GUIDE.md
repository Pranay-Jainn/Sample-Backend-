# Domain Verification Guide for Resend

## Current Setup
- **Domain**: NexTix.com
- **Email From**: `NexTix <noreply@nextix.com>`
- **Status**: Needs DNS verification

## Step-by-Step Verification Process

### 1. Get DNS Records from Resend

1. Go to [Resend Dashboard](https://resend.com/domains)
2. Click on your domain `NexTix.com`
3. You'll see DNS records that need to be added

The records will look something like this:

```
Type: TXT
Name: resend._domainkey
Value: p=MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQC... (long string)

Type: TXT  
Name: @
Value: v=spf1 include:_spf.resend.com ~all

Type: TXT
Name: _dmarc
Value: v=DMARC1; p=none; rua=mailto:dmarc@resend.com
```

### 2. Add DNS Records to Your Domain

Go to your domain registrar where you bought `NexTix.com`:

#### If using **GoDaddy**:
1. Login to GoDaddy
2. Go to "My Products" → "Domains"
3. Click on `NexTix.com` → "DNS"
4. Click "Add" for each record
5. Select "TXT" as type
6. Copy Name and Value from Resend
7. Save each record

#### If using **Namecheap**:
1. Login to Namecheap
2. Go to "Domain List"
3. Click "Manage" next to `NexTix.com`
4. Go to "Advanced DNS" tab
5. Click "Add New Record"
6. Select "TXT Record"
7. Copy Host and Value from Resend
8. Save

#### If using **Cloudflare**:
1. Login to Cloudflare
2. Select `NexTix.com`
3. Go to "DNS" → "Records"
4. Click "Add record"
5. Select "TXT" as type
6. Copy Name and Content from Resend
7. Save

### 3. Wait for DNS Propagation

- DNS changes can take **5 minutes to 48 hours** to propagate
- Usually takes **15-30 minutes**
- You can check status at: https://dnschecker.org

### 4. Verify in Resend Dashboard

1. Go back to [Resend Dashboard](https://resend.com/domains)
2. Click "Verify" button next to your domain
3. If DNS records are correct, status will change to "Verified" ✅

### 5. Test Email Sending

Once verified, restart your backend server:

```bash
cd Backend
npm run dev
```

Then test by:
- Signing up a new user
- Requesting OTP
- Checking if email arrives from `noreply@nextix.com`

## Common Issues & Solutions

### Issue 1: "Domain not verified"
**Solution**: Wait longer for DNS propagation (up to 24 hours)

### Issue 2: "SPF record conflict"
**Solution**: If you already have an SPF record, merge them:
```
v=spf1 include:_spf.resend.com include:other-service.com ~all
```

### Issue 3: "DKIM not found"
**Solution**: Make sure you copied the EXACT value including all characters

### Issue 4: Emails going to spam
**Solution**: 
- Make sure all 3 records (SPF, DKIM, DMARC) are added
- Wait for full DNS propagation
- Send a few test emails to "warm up" the domain

## Email Addresses You Can Use

Once verified, you can send from any address at your domain:

✅ `noreply@nextix.com` (recommended for automated emails)
✅ `support@nextix.com`
✅ `hello@nextix.com`
✅ `notifications@nextix.com`

Just update `EMAIL_FROM` in `.env` file.

## Current Configuration

```env
RESEND_API_KEY=re_NgozGazw_FhP1ndFeum7GsJ2GLafTBRF3
EMAIL_FROM="NexTix <noreply@nextix.com>"
```

## Verification Checklist

- [ ] Added SPF TXT record to DNS
- [ ] Added DKIM TXT record to DNS
- [ ] Added DMARC TXT record to DNS
- [ ] Waited for DNS propagation (15-30 mins)
- [ ] Clicked "Verify" in Resend dashboard
- [ ] Domain shows as "Verified" ✅
- [ ] Updated `EMAIL_FROM` in `.env`
- [ ] Restarted backend server
- [ ] Tested email sending
- [ ] Emails arriving successfully

## Support

If you need help:
- Resend Documentation: https://resend.com/docs/dashboard/domains/introduction
- Resend Support: https://resend.com/support
- DNS Checker: https://dnschecker.org

## Notes

- Free tier: 100 emails/day, 3,000/month
- Verified domains have better deliverability
- Emails from verified domains rarely go to spam
- You can add multiple domains if needed
