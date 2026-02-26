# On The Go - Bus Booking Application

A modern, full-stack bus booking platform built with Vue 3 frontend and Node.js/Express backend with MongoDB database.

## 🚀 Project Overview

**On The Go** is a comprehensive bus booking application that allows users to:
- Create accounts and manage wallets
- Search and book bus tickets
- Track real-time bus locations
- Plan trips with routing information
- Manage booking history and transactions
- Deposit and withdraw money from their wallet

## 📁 Project Structure

```
Che-push/
├── projecty-master/
│   ├── src/                         (Frontend - Vue 3)
│   │   ├── pages/
│   │   │   ├── AuthGatePage.vue     ← Login/Signup (main authentication)
│   │   │   ├── AccountPage.vue      ← User profile & wallet management
│   │   │   ├── LandingPage.vue      ← Home page
│   │   │   ├── TrackPage.vue        ← Location tracking
│   │   │   └── ...
│   │   ├── components/
│   │   │   ├── ProfileMenu.vue      ← User menu & profile dropdown
│   │   │   ├── BottomNav.vue        ← Mobile/desktop navigation
│   │   │   └── ...
│   │   ├── store/
│   │   │   └── index.js             ← Global reactive state
│   │   └── translations/
│   │       └── index.js             ← EN, RW, FR translations
│   │
│   ├── backend/                     (Node.js/Express API)
│   │   ├── src/
│   │   │   ├── models/
│   │   │   │   └── User.js          ← MongoDB user schema
│   │   │   ├── controllers/
│   │   │   │   └── authController.js ← Auth logic (signup/login)
│   │   │   ├── routes/
│   │   │   │   └── authRoutes.js    ← API endpoints
│   │   │   ├── middleware/
│   │   │   │   └── auth.js          ← JWT verification
│   │   │   └── server.js            ← Express server
│   │   ├── package.json
│   │   ├── .env                     ← Configuration (create this)
│   │   └── BACKEND_SETUP.md
│   │
│   ├── package.json
│   ├── vite.config.js
│   ├── FRONTEND_SETUP.md
│   └── README.md
```

## 🔧 Quick Start

### Prerequisites

- **Node.js** (v16 or higher)
- **MongoDB** (local or Atlas cloud)
- **npm** or **yarn**

### 1. Setup Backend

```bash
cd backend

# Install dependencies
npm install

# Create .env file with MongoDB URI
# Edit backend/.env

# Start backend
npm run dev
```

Backend runs on `http://localhost:5000`

### 2. Setup Frontend

```bash
cd ..

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend runs on `http://localhost:5173`

### 3. Access the Application

Open browser: **http://localhost:5173**

You'll see the **AuthGatePage** with login/signup options.

## 🔐 Authentication System

### User Authentication Flow

```
First Visit
     ↓
AuthGatePage (Login/Signup)
     ↓
Create Account or Sign In
     ↓
JWT Token Generated & Stored
     ↓
Full App Unlocked
     ↓
Can Access: Home, Bookings, Account, etc.
```

### AuthGatePage Features

✅ **Sign Up**
- Full name, email, phone, password
- Password validation (8+ chars, mixed case, numbers)
- Terms & conditions checkbox
- Account created with 0 RWF wallet

✅ **Sign In**
- Email & password authentication
- Show/hide password toggle
- Remember me option
- Secure JWT token generation

✅ **After Authentication**
- AuthGatePage hidden automatically
- Full app becomes accessible
- ProfileMenu shows user info
- Logout option in profile menu

## 💾 Database (MongoDB)

### User Schema

```javascript
{
  _id: ObjectId,
  name: String,
  email: String (unique),
  phone: String,
  password: String (hashed with bcryptjs - 10 salt rounds),
  
  // Wallet System
  walletBalance: Number (default: 0 RWF),
  transactions: [
    {
      type: "deposit" | "withdrawal" | "booking",
      amount: Number,
      description: String,
      date: Date
    }
  ],
  
  // Booking History
  bookings: Array,
  
  createdAt: Date,
  updatedAt: Date
}
```

**Password Security**: Never stored as plain text, hashed with 10 salt rounds

## 🔌 API Endpoints

| Endpoint | Method | Auth | Purpose |
|----------|--------|------|---------|
| `/api/auth/signup` | POST | ❌ | Create new account |
| `/api/auth/login` | POST | ❌ | Login to account |
| `/api/auth/profile` | GET | ✅ | Get user profile |
| `/api/auth/profile` | PUT | ✅ | Update profile |
| `/api/auth/transaction` | POST | ✅ | Deposit/Withdraw |

**Protected Routes** require: `Authorization: Bearer {token}`

## 🎨 Responsive Design

### Mobile Layout (< 500px)
```
┌────────────────────────┐
│    Main Content        │
│                        │
│                        │
├────────────────────────┤
│🏠 📱 📍 📅           │  ← Bottom Nav
└────────────────────────┘
```

### Desktop Layout (≥ 500px)
```
┌─────────┬──────────────────────┐
│ 📕Sidebar│  Centered Content   │
│ Logo     │  (max-width: 1200px)│
│ 🏠 Home  │                     │
│ 🚌 Bus   │                     │
│ 📍 Track │                     │
│ 📅 Plan  │                     │
│          │                     │
│ 👤 Logout│                     │
└─────────┴──────────────────────┘
```

## 🌐 Multi-Language Support

- 🇬🇧 **English** (en)
- 🇷🇼 **Kinyarwanda** (rw)
- 🇫🇷 **French** (fr)

Language persists in localStorage. Switch from menu.

## 🛡️ Security Features

✅ **Password Security**
- Bcryptjs hashing (10 salt rounds)
- Minimum 8 characters
- Must include uppercase, lowercase, numbers
- Never stored as plain text

✅ **Authentication**
- JWT tokens (30-day expiry)
- Bearer token on protected routes
- Tokens stored securely

✅ **Data Protection**
- CORS enabled (frontend-backend)
- Input validation
- Error messages safe

## 🎯 Account Page Features

### Profile Section
- View user info (name, email, phone)
- Member since date
- Edit profile option

### Wallet Management
- **Balance Display**: Current RWF balance
- **Deposit**: Quick amounts (5K, 10K, 20K, 50K RWF) or custom
- **Payment Methods**: MTN MoMo, Airtel Money, Card
- **Withdrawal**: Transfer to bank account with validation
- **Transaction History**: View all deposits/withdrawals with dates

### Settings
- Notifications management
- Change password
- Language selection
- Account logout

## 📊 Key Features

| Feature | Status | Details |
|---------|--------|---------|
| User Authentication | ✅ Completed | Signup/Login with JWT |
| Wallet System | ✅ Completed | Deposit/Withdraw with history |
| Profile Management | ✅ Completed | View/Edit user info |
| Multi-Language | ✅ Completed | EN, RW, FR support |
| Responsive Design | ✅ Completed | Mobile & Desktop |
| Location Tracking | ✅ Completed | Real-time tracking |
| Bus Search | ✅ Completed | Schedule search |
| Booking | ✅ Completed | Bus booking system |
| Social Login | 🔄 Planned | Google, Facebook |
| Email Reset | 🔄 Planned | Forgot password |
| Real-time Tracking | 🔄 Planned | Live bus locations |

## 🚀 Build & Deployment

### Development

```bash
# Frontend
npm run dev        # Runs on localhost:5173

# Backend (separate terminal)
cd backend
npm run dev        # Runs on localhost:5000
```

### Production Build

```bash
# Frontend
npm run build      # Creates optimized dist/

# Backend
npm start          # Production mode
```

## 🐛 Troubleshooting

**1. Backend connection error**
```
Error: Cannot connect to MongoDB
↓
Solution: 
- Ensure MongoDB is running
- Check MONGODB_URI in backend/.env
- For Atlas: verify IP whitelist
```

**2. CORS error**
```
Error: CORS policy blocked
↓
Solution:
- Backend running on port 5000?
- FRONTEND_URL correct in .env?
```

**3. "Token invalid" error**
```
Error: JWT verification failed
↓
Solution:
- Clear localStorage: localStorage.clear()
- Login again to get new token
```

**4. AuthGatePage not showing**
```
Error: Stuck in login loop
↓
Solution:
- Check store.user and store.token
- Verify backend is working
```

## 📚 Documentation

- **Backend**: See [backend/BACKEND_SETUP.md](./backend/BACKEND_SETUP.md)
- **Frontend**: See [FRONTEND_SETUP.md](./FRONTEND_SETUP.md)

## 🔗 Environment Variables

### Backend (.env)
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/on-the-go
JWT_SECRET=your_secret_key_here_change_production
FRONTEND_URL=http://localhost:5173
```

### MongoDB Atlas Connection
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/on-the-go?retryWrites=true&w=majority
```

## 💻 Tech Stack

**Frontend**
- Vue 3 (Composition API)
- Vue Router
- Vite (Build tool)
- Font Awesome 6 (Icons)
- CSS3 (Responsive)

**Backend**
- Node.js
- Express.js
- MongoDB (with Mongoose)
- JWT (Authentication)
- Bcryptjs (Password hashing)

## 📞 Support

Having issues? Check:
1. Backend console for error logs
2. Browser console for JavaScript errors
3. Network tab in DevTools
4. MongoDB connection status
5. Environment variables in .env

## 📝 License

MIT

## 👥 Team

On The Go Development Team

---

**Status**: Ready for Production ✅
**Last Updated**: February 2026

