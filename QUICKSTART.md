# Quick Start Guide - On The Go

Get the app running in 5 minutes!

## Step 1: Install MongoDB

Choose one:

### Option A: Local MongoDB
```bash
# Windows
# Download: https://www.mongodb.com/try/download/community
# Install and run MongoDB service
```

### Option B: MongoDB Atlas (Cloud)
```
1. Go to: https://www.mongodb.com/cloud/atlas
2. Create free account
3. Create free cluster
4. Get connection string
```

## Step 2: Setup Backend

```bash
cd backend

# Install dependencies
npm install

# Copy and configure .env
cp .env.example .env

# Edit .env and add:
# - Your MongoDB URI
# - JWT secret (keep it random)

# Start backend
npm run dev
```

✅ Backend running on `http://localhost:5000`

## Step 3: Setup Frontend

```bash
cd ..  # Go back to root

# Install dependencies
npm install

# Start frontend
npm run dev
```

✅ Frontend running on `http://localhost:5173`

## Step 4: Test the Application

Open in browser: **http://localhost:5173**

### Test Signup
1. Click "Sign Up"
2. Enter:
   - Name: `John Doe`
   - Email: `john@example.com`
   - Phone: `+250788123456`
   - Password: `SecurePass123`
3. Check terms checkbox
4. Click "Sign Up"
5. ✅ Should be logged in!

### Test Account Page
1. Click profile avatar (top right)
2. Select "My Profile" or "My Wallet"
3. ✅ See account page with wallet

### Test Deposit
1. On account page, click "Deposit Money"
2. Select amount (e.g., 10000 RWF)
3. Choose payment method (MTN MoMo)
4. Click "Proceed to Payment"
5. ✅ Wallet balance should increase

## 🎯 What's Working

✅ **Authentication**
- Sign up with validation
- Sign in with credentials
- Auto-login on refresh

✅ **Account Management**
- View user profile
- Edit profile info
- See membership date

✅ **Wallet**
- Check balance
- Deposit money (with methods: MTN, Airtel, Card)
- Withdraw to bank
- View transaction history

✅ **Multi-Language**
- English, Kinyarwanda, French
- Change from menu

✅ **Responsive**
- Mobile bottom nav (< 500px)
- Desktop sidebar (≥ 500px)

## 🔐 Security

- Passwords hashed with bcryptjs
- JWT authentication tokens
- Protected API routes
- Input validation

## 📱 Navigation

**Mobile** (< 500px):
- Bottom navigation with 4 main links
- ProfileMenu in top-right

**Desktop** (≥ 500px):
- Left sidebar (collapsible)
- Main content centered (max 1200px)
- ProfileMenu in sidebar

## 🆘 Troubleshooting

### Backend won't start
```
Error: MongoDB connection failed
✗ Solution: Check MongoDB is running and MONGODB_URI is correct
```

### Frontend won't load
```
Error: Cannot connect to backend
✗ Solution: Ensure backend is running on port 5000
```

### Login fails
```
Error: Invalid email or password
✗ Solution: Use same credentials as signup
```

### AuthGatePage keeps showing
```
Error: Can't access app after login
✗ Solution: Clear localStorage and try again
localStorage.clear()
```

## 📊 Project Structure

```
projecty-master/
├── src/                    ← Frontend files
│   ├── pages/             ← Page components
│   ├── components/        ← Reusable components
│   ├── store/            ← Global state
│   └── main.js           ← Router setup
├── backend/               ← Backend API
│   ├── src/
│   │   ├── models/       ← Database schemas
│   │   ├── controllers/  ← Business logic
│   │   ├── routes/       ← API endpoints
│   │   └── server.js     ← Express server
│   └── package.json
├── package.json
└── README.md
```

## 📚 Full Documentation

- [README.md](./README.md) - Complete project overview
- [FRONTEND_SETUP.md](./FRONTEND_SETUP.md) - Frontend details
- [backend/BACKEND_SETUP.md](./backend/BACKEND_SETUP.md) - Backend details

## 🚀 Next Steps

After getting it running:

1. **Explore the code**
   - Check `src/pages/AuthGatePage.vue` - authentication UI
   - Check `src/pages/AccountPage.vue` - wallet management
   - Check `backend/src/controllers/authController.js` - API logic

2. **Customize**
   - Change colors in CSS variables
   - Add more features
   - Integrate real payment APIs

3. **Deploy**
   - Build frontend: `npm run build`
   - Deploy to Vercel/Netlify
   - Deploy backend to Heroku/Railway

## 💡 Tips

- Use browser DevTools to debug
- Check backend console logs
- Inspect Network tab for API calls
- Use MongoDB Compass to view database

## ❓ Common Questions

**Q: Do I need both frontend and backend?**
A: Yes, frontend (Vue 3) calls backend (Express) APIs

**Q: Is my password stored safely?**
A: Yes, hashed with bcryptjs (10 salt rounds)

**Q: How long is token valid?**
A: 30 days. After that, login again.

**Q: Can I use Atlas instead of local Mongo?**
A: Yes, just use your Atlas connection string in .env

**Q: Is this ready for production?**
A: For deployment, you need to:
- Change JWT_SECRET to long random string
- Use HTTPS
- Setup email service for password reset
- Add rate limiting
- Add logging

---

**Enjoy building!** 🚀

For detailed questions, see the full documentation in README.md
