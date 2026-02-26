# Quick Start Guide - On The Go Bus Booking App

## System Requirements
- Node.js (v14+)
- npm or yarn
- Modern web browser (Chrome, Firefox, Safari, Edge)

## Project Structure
```
projecty-master/
├── backend/                    # Express API server
│   ├── src/
│   │   ├── server.js          # Server entry point
│   │   ├── store.js           # In-memory user storage (NEW)
│   │   ├── routes/
│   │   │   └── authRoutes.js
│   │   ├── controllers/
│   │   │   └── authController.js  (UPDATED)
│   │   └── middleware/
│   │       └── auth.js        # JWT verification
│   ├── package.json           (UPDATED - mongodb removed)
│   ├── BACKEND_SETUP.md       (UPDATED)
│   └── MIGRATION_SUMMARY.md   (NEW)
│
└── (frontend)                 # Vue 3 + Vite application
    ├── src/
    │   ├── App.vue            # Root component with auth gate
    │   ├── main.js
    │   ├── pages/
    │   │   ├── AuthGatePage.vue   (NEW - login/signup)
    │   │   ├── AccountPage.vue    (NEW - profile/wallet)
    │   │   └── [other pages]
    │   └── ...
    ├── package.json
    └── vite.config.js
```

## Installation Steps

### 1. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create .env file
echo PORT=5000
echo NODE_ENV=development
echo JWT_SECRET=your_secret_key_here_change_in_production
echo FRONTEND_URL=http://localhost:5173
> .env

# Start development server
npm run dev
```

**Expected Output**:
```
Server is running on port 5000
```

### 2. Frontend Setup

```bash
# From root directory
npm install

# Start Vite development server
npm run dev
```

**Expected Output**:
```
Local: http://localhost:5173
```

## First Time Usage

1. **Open Browser**: Navigate to `http://localhost:5173`

2. **Create Account**:
   - Click "Sign Up" tab
   - Enter: Name, Email, Phone, Password
   - Agree to terms & conditions
   - Click "Sign Up"

3. **Login** (if you signed out):
   - Click "Sign In" tab
   - Enter email and password
   - Click "Sign In"

4. **Manage Account**:
   - Click account icon (top right or bottom nav)
   - View profile information
   - Add funds via "Deposit"
   - Withdraw funds via "Withdraw"

5. **View Transactions**:
   - Open Account page
   - Scroll to "Transaction History"
   - See all deposits and withdrawals

## API Testing

### Test Signup
```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "phone": "+250788123456",
    "password": "TestPass123"
  }'
```

### Test Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "TestPass123"
  }'
```

Response (save the token):
```json
{
  "success": true,
  "token": "eyJhbGc...",
  "user": { ... }
}
```

### Test Protected Route (replace TOKEN)
```bash
curl -X GET http://localhost:5000/api/auth/profile \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Troubleshooting

### Port Already in Use
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Mac/Linux
lsof -ti:5000 | xargs kill -9
```

### Dependencies Not Installing
```bash
# Clear npm cache
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

### Can't Connect Backend from Frontend
- Verify backend is running on `http://localhost:5000`
- Check CORS setting in `.env` (should be `http://localhost:5173`)
- Check browser console for error messages

## Environment Variables

**Backend (.env)**
```env
PORT=5000                           # Server port
NODE_ENV=development|production     # Environment
JWT_SECRET=your_secret_key          # JWT signing key (change!)
FRONTEND_URL=http://localhost:5173  # Frontend address
```

**No MongoDB needed!** The app uses in-memory storage for development.

## Data Storage

### In-Memory Storage (Current)
- Users stored in JavaScript array during runtime
- Data clears when server restarts
- Perfect for development and testing

### Example User Data After Signup
```javascript
{
  id: "user_abc123",
  name: "Test User",
  email: "test@example.com",
  phone: "+250788123456",
  password: "$2a$10$hashed_password",
  walletBalance: 0,
  transactions: [],
  createdAt: "2024-01-15T10:30:00Z",
  updatedAt: "2024-01-15T10:30:00Z"
}
```

## Features

✅ User Authentication (Signup/Login)
✅ JWT-based Protected Routes
✅ Multi-language Support (English, Kinyarwanda, French)
✅ Wallet Management (Deposit/Withdraw)
✅ Transaction History
✅ Profile Management
✅ Responsive Design (Mobile & Desktop)
✅ Password Hashing (Bcryptjs)
✅ CORS Enabled

## File Changes Summary

**New Files**:
- `backend/src/store.js` - In-memory user storage
- `backend/MIGRATION_SUMMARY.md` - Migration documentation

**Modified Files**:
- `backend/src/server.js` - Removed MongoDB
- `backend/src/controllers/authController.js` - Uses store.js
- `backend/package.json` - Removed mongoose dependency
- `backend/BACKEND_SETUP.md` - Updated instructions

**Deleted Files**:
- `backend/src/models/User.js` - No longer needed

## Next Steps

1. ✅ Backend refactored to in-memory (COMPLETE)
2. ✅ Frontend UI ready (COMPLETE)
3. ⏳ Test full authentication flow
4. ⏳ Deploy to production (when ready)
5. ⏳ Add persistent database (for production)

## Support

For detailed setup information:
- Backend: [backend/BACKEND_SETUP.md](backend/BACKEND_SETUP.md)
- Migration: [backend/MIGRATION_SUMMARY.md](backend/MIGRATION_SUMMARY.md)
- Architecture: [ARCHITECTURE.md](ARCHITECTURE.md)
- General: [README.md](README.md)

## Quick Commands Reference

```bash
# Backend
npm run dev          # Start dev server with auto-reload
npm start           # Start production server

# Frontend  
npm run dev         # Start Vite dev server
npm run build       # Build for production
npm run preview      # Preview production build

# Testing
# Run API tests with curl commands above
```

---

**Last Updated**: January 2024  
**Status**: Development Ready ✅
