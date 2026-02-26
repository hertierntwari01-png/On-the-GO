# Verification Checklist

Use this checklist to verify everything is working correctly.

## ✅ Setup Verification

### Backend Setup
- [ ] MongoDB installed and running
  ```bash
  # Check MongoDB
  mongo --version
  # Windows: MongoDB service running in Services
  ```

- [ ] Backend dependencies installed
  ```bash
  cd backend
  npm list  # Should show all dependencies
  ```

- [ ] .env file created in backend/
  ```bash
  # backend/.env should have:
  MONGODB_URI=
  JWT_SECRET=
  PORT=5000
  ```

- [ ] Backend running
  ```bash
  npm run dev
  # Should see: "Server is running on port 5000"
  # Should see: "MongoDB connected successfully"
  ```

### Frontend Setup
- [ ] Frontend dependencies installed
  ```bash
  npm list  # Should show all dependencies
  ```

- [ ] Frontend running
  ```bash
  npm run dev
  # Should see: "Local: http://localhost:5173"
  ```

## ✅ Authentication Testing

### Sign Up Test
- [ ] Open http://localhost:5173 in browser
- [ ] Click "Sign Up" tab
- [ ] Enter:
  - Full Name: `John Doe`
  - Email: `john@example.com`
  - Phone: `+250788123456`
  - Password: `SecurePass123`
- [ ] Check "I agree to the Terms"
- [ ] Click "Sign Up" button
- [ ] Should see: Loading spinner
- [ ] Should see: Account created message
- [ ] AuthGatePage should DISAPPEAR
- [ ] Should see: Home page with sidebar

### Login Test (New Browser/Incognito)
- [ ] Open http://localhost:5173 in new incognito window
- [ ] Click "Sign In" tab
- [ ] Enter:
  - Email: `john@example.com`
  - Password: `SecurePass123`
- [ ] Click "Sign In" button
- [ ] AuthGatePage should DISAPPEAR
- [ ] Should be logged in

### Auto-Login Test
- [ ] Refresh the page (F5)
- [ ] AuthGatePage should NOT appear
- [ ] You should stay logged in
- [ ] User profile shows in top-right

### Logout Test
- [ ] Click profile avatar (top-right)
- [ ] Select "Logout"
- [ ] Page should redirect to AuthGatePage
- [ ] AuthGatePage should be VISIBLE

## ✅ Account Page Testing

### Navigate to Account
- [ ] Click profile avatar (top-right)
- [ ] Select "My Profile" or "My Wallet"
- [ ] Should see Account page with:
  - [ ] User profile card
  - [ ] Wallet balance
  - [ ] Centered content layout
  - [ ] Deposit and Withdraw buttons

### Profile Section
- [ ] See user name, email, phone
- [ ] See "Member since" date
- [ ] Edit Profile button present

### Wallet Balance
- [ ] Shows 0 RWF initially (new account)
- [ ] Formatted with commas (e.g., "0 RWF")

### Deposit Test
- [ ] Click "Deposit Money"
- [ ] Modal appears with:
  - [ ] Quick amount buttons (5K, 10K, 20K, 50K)
  - [ ] Custom amount input
  - [ ] Payment methods (MTN, Airtel, Card)
- [ ] Select amount: 10000
- [ ] Select method: MTN MoMo
- [ ] Click "Proceed to Payment"
- [ ] Should see: Processing spinner
- [ ] Modal should close
- [ ] Wallet balance should increase to 10000 RWF
- [ ] Transaction should appear in history

### Withdraw Test
- [ ] Click "Withdraw Money"
- [ ] Shows available balance
- [ ] Enter amount: 5000
- [ ] Select bank account
- [ ] Click "Withdraw"
- [ ] Should process
- [ ] Balance should decrease to 5000 RWF
- [ ] Transaction should appear in history

### Transaction History
- [ ] Recent Transactions section visible
- [ ] Shows:
  - [ ] Transaction icon (green +/red -)
  - [ ] Description
  - [ ] Amount
  - [ ] Date
- [ ] Multiple transactions visible
- [ ] Transactions are in correct order (newest first)

## ✅ Navigation Testing

### Mobile View (< 500px)
- [ ] Resize browser to < 500px wide
- [ ] Bottom navigation appears with 4 icons
- [ ] Top header with profile avatar
- [ ] Main content full width
- [ ] Click each nav item works

### Desktop View (≥ 500px)
- [ ] Resize browser to ≥ 500px wide
- [ ] Left sidebar appears (220px wide)
- [ ] Sidebar has collapsible toggle
- [ ] Main content centered (max 1200px)
- [ ] Profile menu in sidebar

### Sidebar Navigation (Desktop)
- [ ] Home button works
- [ ] Bus button works
- [ ] Track button works
- [ ] Logout button works

## ✅ Multi-Language Testing

### Language Switching
- [ ] Click language button (or profile menu)
- [ ] Select English
  - All text should be in English
- [ ] Select Kinyarwanda (Ikinyarwanda)
  - All text should be in Kinyarwanda
- [ ] Select French (Français)
  - All text should be in French

### Language Persistence
- [ ] Change to Kinyarwanda
- [ ] Refresh page (F5)
- [ ] Should still be in Kinyarwanda
- [ ] Change to French
- [ ] Refresh page
- [ ] Should still be in French

## ✅ Database Verification

### MongoDB Check
```bash
# Open MongoDB shell
mongo

# Select database
use on-the-go

# Check users collection
db.users.find().pretty()

# Should show:
# {
#   "_id": ObjectId("..."),
#   "name": "John Doe",
#   "email": "john@example.com",
#   "walletBalance": 5000,
#   "transactions": [
#     {
#       "type": "deposit",
#       "amount": 10000,
#       ...
#     }
#   ]
# }
```

### Data Verification
- [ ] User name saved correctly
- [ ] Email is unique (try signup with same email - should fail)
- [ ] Password is hashed (long random string, not plain text)
- [ ] Wallet balance updated after transactions
- [ ] Transactions logged with timestamps

## ✅ Security Testing

### Password Hashing
- [ ] Check MongoDB user document
- [ ] Password field should be long hash (e.g., $2a$10$...)
- [ ] NOT plain text "SecurePass123"

### JWT Token
- [ ] Open Developer Tools → Application Tab
- [ ] LocalStorage should have:
  - [ ] `token` (JWT string)
  - [ ] `user` (JSON object)
- [ ] Token should have 3 parts (Header.Payload.Signature)

### Protected Routes
- [ ] Try accessing `/account` without logging in
- [ ] Should redirect to AuthGatePage
- [ ] Try accessing with valid token
- [ ] Should show Account page

## ✅ API Testing

### Verify Backend Endpoints
```bash
# Test signup
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@example.com","password":"TestPass123"}'

# Should return: { "success": true, "token": "...", "user": {...} }

# Test login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"SecurePass123"}'

# Should return: { "success": true, "token": "...", "user": {...} }

# Test protected route (need token)
curl -X GET http://localhost:5000/api/auth/profile \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

# Should return user profile
```

## ✅ Error Handling

### Test Invalid Credentials
- [ ] Try login with wrong password
- [ ] Should show error: "Invalid email or password"
- [ ] Authpage should still show

### Test Duplicate Email
- [ ] Try signup with existing email
- [ ] Should show error: "Email already registered"
- [ ] Form should not submit

### Test Weak Password
- [ ] Try password: "short"
- [ ] Frontend validation should prevent submission
- [ ] Or show error about password requirements

### Test Insufficient Balance
- [ ] Withdraw more than available
- [ ] Should show error: "Insufficient balance"
- [ ] Transaction should not process

## ✅ Performance

### Load Time
- [ ] Open http://localhost:5173
- [ ] AuthGatePage should load < 2 seconds
- [ ] Account page should load < 1 second

### Browser Console
- [ ] No JavaScript errors
- [ ] No CORS errors
- [ ] No console warnings (other than deprecation)

### Network Tab
- [ ] API calls show 200 OK status (success)
- [ ] POST /api/auth/signup → 201 Created
- [ ] POST /api/auth/login → 200 OK
- [ ] No failed requests (404, 500 errors)

## ✅ Responsive Design

### Mobile (< 500px)
- [ ] Bottom navigation visible
- [ ] Full-width content
- [ ] Buttons readable and touchable (> 44px)
- [ ] Text readable without zooming
- [ ] Forms not cut off

### Tablet (500-900px)
- [ ] Sidebar visible (220px)
- [ ] Centered content
- [ ] Layout balanced

### Desktop (> 900px)
- [ ] Sidebar (220px width)
- [ ] Content max 1200px centered
- [ ] Plenty of whitespace
- [ ] Professional appearance

## 🐛 Troubleshooting

### If AuthGatePage doesn't show after signup
```javascript
// Open DevTools Console and check:
localStorage.getItem('token')    // Should have value
localStorage.getItem('user')     // Should have JSON
store.user                        // Should have user object
store.token                       // Should have token string
```

### If backend connection fails
```bash
# Check backend is running:
netstat -ano | findstr :5000  # Windows
lsof -i :5000                 # Mac/Linux

# Check MongoDB:
mongosh  # or mongo
db.adminCommand("ping")
```

### If transactions don't save
```bash
# Check MongoDB connection
# In backend console:
# Should see: "MongoDB connected successfully"

# Check database:
use on-the-go
db.users.findOne()
```

### If language doesn't change
```javascript
// Clear storage and try
localStorage.clear()
// Refresh and set language again
```

## ✅ Final Verification

Run this final test:

1. **Fresh Start**
   - [ ] Clear all browser storage (localStorage)
   - [ ] Close all browser windows
   - [ ] Restart backend (`npm run dev`)
   - [ ] Restart frontend (`npm run dev`)

2. **Complete Flow**
   - [ ] Open http://localhost:5173
   - [ ] See AuthGatePage
   - [ ] Sign up with new account
   - [ ] AuthGatePage disappears
   - [ ] Can navigate to home/other pages
   - [ ] Click profile → Account
   - [ ] Deposit 15000 RWF
   - [ ] Wallet shows 15000 RWF
   - [ ] Withdraw 5000 RWF
   - [ ] Wallet shows 10000 RWF
   - [ ] Transaction history shows both transactions
   - [ ] Click logout
   - [ ] AuthGatePage shows again
   - [ ] Close browser
   - [ ] Reopen http://localhost:5173
   - [ ] Still logged in (auto-login)
   - [ ] Same transactions visible
   - [ ] Wallet balance persists

3. **If All Checks Pass** ✅
   - Application is fully functional!
   - Ready for development/deployment
   - Database is working correctly
   - Authentication is secure
   - Multi-language working
   - Responsive design working

## 📊 Success Indicators

You'll know everything is working when:

✅ AuthGatePage shows on first load
✅ Can create account successfully
✅ AuthGatePage disappears after signup
✅ Can access Account page
✅ Can deposit and withdraw money
✅ Wallet balance updates
✅ Transactions logged and visible
✅ Language switching works
✅ Responsive on mobile and desktop
✅ Data persists after page refresh
✅ No console errors

---

**Estimated Time to Complete Verification**: 10-15 minutes

**If all checks pass**: System is production-ready ✅
