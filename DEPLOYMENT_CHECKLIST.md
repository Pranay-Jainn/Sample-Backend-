# RBAC System Deployment Checklist

## 📋 Pre-Deployment Checklist

### Environment Setup
- [ ] Set `ADMIN_SECRET` in `.env` file (development)
- [ ] Set `ADMIN_SECRET` in production environment variables
- [ ] Verify `JWT_SECRET` is set
- [ ] Verify `MONGO_URI` is configured
- [ ] Verify email configuration (for OTP)

### Code Review
- [ ] Review `Backend/src/middleware/permissions.js`
- [ ] Review `Backend/src/models/User.js` changes
- [ ] Review `Backend/src/modules/admin/admin.routes.js` changes
- [ ] Review `Backend/src/modules/admin/admin.controller.js` changes
- [ ] Review `Backend/src/modules/auth/auth.service.js` changes
- [ ] Review `Backend/src/modules/auth/auth.controller.js` changes

### Testing
- [ ] Run `node testRBAC.js` to create test accounts
- [ ] Verify OTP emails are sent
- [ ] Test super admin can access all resources
- [ ] Test movie admin can only access movies
- [ ] Test event admin can only access events
- [ ] Test dining admin can only access dining
- [ ] Test play admin can only access plays
- [ ] Test sport admin can only access sports
- [ ] Test activity admin can only access activities
- [ ] Verify 403 errors for unauthorized access
- [ ] Test dashboard stats filtering
- [ ] Test `/api/admin/permissions` endpoint

### Database
- [ ] Backup production database
- [ ] Test migration script on development database
- [ ] Verify migration script works correctly
- [ ] Plan migration timing for production

## 🚀 Deployment Steps

### Step 1: Backend Deployment

#### Development Environment
```bash
# 1. Pull latest code
git pull origin main

# 2. Install dependencies (if needed)
npm install

# 3. Set environment variables
echo "ADMIN_SECRET=your-dev-secret" >> .env

# 4. Run migration (if existing admins)
node migrateAdmins.js

# 5. Restart server
npm run dev
```

#### Production Environment
```bash
# 1. Backup database
mongodump --uri="$MONGO_URI" --out=/backup/$(date +%Y%m%d)

# 2. Set environment variable
# Add to your hosting platform (Heroku, AWS, etc.)
ADMIN_SECRET=your-production-secret-key

# 3. Deploy code
git push production main

# 4. Run migration
node migrateAdmins.js

# 5. Verify deployment
curl https://your-api.com/api/admin/permissions \
  -H "Authorization: Bearer $TOKEN"
```

### Step 2: Verify Deployment

- [ ] Check server logs for errors
- [ ] Test admin login
- [ ] Test permission checks
- [ ] Verify dashboard loads
- [ ] Test CRUD operations
- [ ] Monitor error rates

### Step 3: Frontend Deployment

- [ ] Update admin signup form
- [ ] Implement permission-based navigation
- [ ] Add permission checks to UI
- [ ] Implement route protection
- [ ] Handle 403 errors
- [ ] Test all admin types
- [ ] Deploy frontend

## 🔄 Migration Process

### For Existing Admins

#### Option 1: Automatic Migration (Recommended)
```bash
# Sets all existing admins to super_admin
node migrateAdmins.js
```

#### Option 2: Manual Migration
```javascript
// Edit migrateAdmins.js customMigration function
const updates = [
  { email: 'admin1@example.com', adminType: 'super_admin' },
  { email: 'admin2@example.com', adminType: 'movie_admin' },
  { email: 'admin3@example.com', adminType: 'event_admin' },
];
```

Then run:
```bash
node migrateAdmins.js
```

### Verification
```bash
# Check admin stats
mongo $MONGO_URI --eval "
  db.users.aggregate([
    { \$match: { role: 'admin' } },
    { \$group: { _id: '\$adminType', count: { \$sum: 1 } } }
  ])
"
```

## 📊 Post-Deployment Monitoring

### Metrics to Monitor

#### API Metrics
- [ ] Monitor 403 error rates
- [ ] Track permission check performance
- [ ] Monitor admin login success rates
- [ ] Track admin API usage by type

#### Database Metrics
- [ ] Verify all admins have adminType
- [ ] Check for null adminType values
- [ ] Monitor query performance

#### User Metrics
- [ ] Track admin signups by type
- [ ] Monitor admin activity
- [ ] Track permission denials

### Monitoring Commands

```bash
# Check for admins without adminType
mongo $MONGO_URI --eval "
  db.users.find({ 
    role: 'admin', 
    \$or: [
      { adminType: { \$exists: false } },
      { adminType: null }
    ]
  }).count()
"

# List all admins by type
mongo $MONGO_URI --eval "
  db.users.find({ role: 'admin' }, { name: 1, email: 1, adminType: 1 })
"

# Check recent 403 errors (from logs)
grep "403" /var/log/app.log | tail -20
```

## 🐛 Rollback Plan

### If Issues Occur

#### Quick Rollback
```bash
# 1. Revert code
git revert HEAD
git push production main

# 2. Restore database (if needed)
mongorestore --uri="$MONGO_URI" /backup/YYYYMMDD

# 3. Restart services
pm2 restart all
```

#### Partial Rollback (Keep Data)
```bash
# Remove permission checks temporarily
# Comment out checkPermission middleware in routes
# Deploy hotfix
```

## ✅ Success Criteria

### Backend
- [ ] All tests pass
- [ ] No 500 errors in logs
- [ ] 403 errors only for unauthorized access
- [ ] All admins have adminType
- [ ] Dashboard stats load correctly
- [ ] Permission endpoint works

### Frontend
- [ ] Admin signup includes type selector
- [ ] Navigation shows only accessible items
- [ ] Buttons respect permissions
- [ ] Routes are protected
- [ ] 403 errors handled gracefully
- [ ] Dashboard shows filtered stats

### User Experience
- [ ] Super admins see everything
- [ ] Specialized admins see only their resources
- [ ] Clear error messages
- [ ] No broken functionality
- [ ] Fast response times

## 📞 Support Contacts

### During Deployment
- **Backend Lead**: [Name/Contact]
- **Frontend Lead**: [Name/Contact]
- **DevOps**: [Name/Contact]
- **Database Admin**: [Name/Contact]

### Emergency Contacts
- **On-Call Engineer**: [Contact]
- **CTO**: [Contact]

## 📝 Communication Plan

### Before Deployment
- [ ] Notify team of deployment schedule
- [ ] Send deployment plan to stakeholders
- [ ] Schedule deployment window
- [ ] Prepare rollback plan

### During Deployment
- [ ] Post status updates in team chat
- [ ] Monitor error logs
- [ ] Track deployment progress
- [ ] Test each step

### After Deployment
- [ ] Send deployment summary
- [ ] Document any issues
- [ ] Update team on new features
- [ ] Provide training if needed

## 🎓 Training Materials

### For Admins
- [ ] Create admin user guide
- [ ] Document admin types
- [ ] Explain permission system
- [ ] Provide FAQ

### For Developers
- [ ] Share RBAC documentation
- [ ] Provide code examples
- [ ] Explain permission checks
- [ ] Document API changes

## 📚 Documentation Links

- [Complete RBAC Guide](./RBAC_ADMIN_SYSTEM.md)
- [Frontend Integration](./FRONTEND_INTEGRATION_GUIDE.md)
- [Quick Start Guide](./QUICK_START_RBAC.md)
- [Flow Diagrams](./RBAC_FLOW_DIAGRAM.md)
- [Implementation Summary](./IMPLEMENTATION_SUMMARY.md)

## 🎉 Post-Deployment Tasks

### Immediate (Day 1)
- [ ] Monitor error logs
- [ ] Check admin feedback
- [ ] Verify all features work
- [ ] Fix any critical issues

### Short-term (Week 1)
- [ ] Gather user feedback
- [ ] Optimize performance
- [ ] Update documentation
- [ ] Plan improvements

### Long-term (Month 1)
- [ ] Analyze usage patterns
- [ ] Identify bottlenecks
- [ ] Plan new features
- [ ] Review security

## 🔒 Security Checklist

- [ ] `ADMIN_SECRET` is strong and unique
- [ ] `ADMIN_SECRET` is not in version control
- [ ] JWT tokens expire appropriately
- [ ] All admin routes are protected
- [ ] Permission checks are in place
- [ ] Error messages don't leak sensitive info
- [ ] Audit logging is enabled (if implemented)

## 📈 Success Metrics

### Week 1
- Zero critical bugs
- < 1% error rate
- All admins migrated successfully
- Positive user feedback

### Month 1
- Improved admin efficiency
- Reduced unauthorized access attempts
- Better resource management
- Scalable permission system

## ✨ Final Checklist

Before marking deployment as complete:

- [ ] All tests pass
- [ ] All admins have adminType
- [ ] Frontend integrated
- [ ] Documentation complete
- [ ] Team trained
- [ ] Monitoring in place
- [ ] Rollback plan ready
- [ ] Success metrics defined
- [ ] Stakeholders notified
- [ ] Celebration planned! 🎉

---

**Deployment Date**: _____________

**Deployed By**: _____________

**Verified By**: _____________

**Status**: ⬜ Pending | ⬜ In Progress | ⬜ Complete | ⬜ Rolled Back
