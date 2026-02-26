# Authentication & Database Architecture

Complete documentation of how user authentication and database work in On The Go.

## 🔐 Authentication Flow

### 1. User Not Authenticated

```
App.vue checks: store.user && store.token
          ↓
         FALSE
          ↓
   AuthGatePage renders
(Login/Signup form shown)
```

### 2. Signup Process

```
User enters credentials
         ↓
Frontend validates locally
  (password strength, email format)
         ↓
POST /api/auth/signup
(name, email, phone, password)
         ↓
Backend validates again
         ↓
Check if email already exists
         ↓
Hash password with bcryptjs
         ↓
Create User in MongoDB
         ↓
Generate JWT token
         ↓
Return token + user object
         ↓
Frontend stores in:
- localStorage (persistent)
- store (reactive)
         ↓
AuthGatePage hides
App unlocked
```

### 3. Login Process

```
User enters email + password
         ↓
POST /api/auth/login
         ↓
Backend finds user by email
         ↓
Compare password with bcrypt
         ↓
If match:
  Generate JWT token
  Return token + user object
         ↓
Frontend stores token + user
         ↓
Redirect to home page
```

### 4. Session Persistence (Auto-Login)

```
User refreshes page
         ↓
App.vue mounts
         ↓
store initializes from localStorage
  (Reads stored user & token)
         ↓
If store.token && store.user exist:
  isAuthenticated = true
  App shown
         ↓
If missing:
  AuthGatePage shown
```

### 5. Logout

```
User clicks Logout
         ↓
Frontend clears:
- store.user = null
- store.token = null
- localStorage
         ↓
Router redirects to "/"
         ↓
AuthGatePage shows
```

## 💾 MongoDB Database Schema

### User Collection Structure

```javascript
{
  // ID (auto-generated)
  _id: ObjectId("507f1f77bcf86cd799439011"),

  // Basic Info
  name: "John Doe",
  email: "john@example.com" (unique index),
  phone: "+250788123456",

  // Authentication
  password: "$2a$10$...hashed...", // Never plain text
  
  // Wallet
  walletBalance: 150000,  // RWF amount
  
  // Transactions Log
  transactions: [
    {
      type: "deposit",
      amount: 10000,
      description: "Deposit via MTN MoMo",
      date: ISODate("2024-02-25T10:30:00Z")
    },
    {
      type: "deposit",
      amount: 5000,
      description: "Deposit via Airtel",
      date: ISODate("2024-02-20T14:15:00Z")
    },
    {
      type: "withdrawal",
      amount: 15000,
      description: "Withdrawal to Equity Bank",
      date: ISODate("2024-02-15T09:00:00Z")
    }
  ],

  // Booking History
  bookings: [
    {
      bookingId: "BK001",
      from: "Kigali",
      to: "Butare",
      date: ISODate("2024-03-01T08:00:00Z"),
      busName: "Volcano Express",
      status: "completed"
    }
  ],

  // Timestamps
  createdAt: ISODate("2024-02-01T12:00:00Z"),
  updatedAt: ISODate("2024-02-25T10:30:00Z")
}
```

## 🔓 Password Security

### Hashing Process (Bcryptjs)

```
Plain Password: "SecurePass123"
              ↓
Multiple rounds of hashing (10 salt rounds)
              ↓
Encrypted Hash: "$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeKeUxWdeS86AGR..."
              ↓
Stored in MongoDB
              ↓
Plain password never stored

Authentication:
User enters: "SecurePass123"
              ↓
bcryptjs.compare() function
              ↓
Compares with hashed value
              ↓
Match? Yes → Login successful
```

### Password Validation Requirements

```
✓ Minimum 8 characters
✓ At least 1 uppercase letter (A-Z)
✓ At least 1 lowercase letter (a-z)
✓ At least 1 number (0-9)
✓ No special characters required (but allowed)

Examples:
✗ "password" - no uppercase, no number
✗ "Pass" - too short
✗ "PASSWORD123" - no lowercase
✓ "SecurePass123" - valid
✓ "MyBusApp2024" - valid
```

## 🎫 JWT Token System

### Token Structure

```
Header.Payload.Signature

Example:
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.
eyJpZCI6IjEyMzQ1Njc4OTAiLCJpYXQiOjE2NzcwMzc4MDAsImV4cCI6MTY3OTYyOTcwMH0.
sxhd8eFb-9H3nJ2jKl9mZ-qqR5vZ-tX7-wY8-uP9-oQ
```

### Token Payload

```javascript
{
  id: "507f1f77bcf86cd799439011",  // User ID
  iat: 1677037800,                  // Issued at (timestamp)
  exp: 1679629700                   // Expiration (30 days later)
}
```

### Token Lifecycle

```
User signs up/in
         ↓
Server generates JWT token
Token expires in 30 days
         ↓
Sent to frontend
         ↓
Frontend stores in localStorage
         ↓
Sent with every API request
Authorization: Bearer {token}
         ↓
Backend verifies token
         ↓
Within 30 days?
  ✓ Yes → Process request
  ✗ No → Return 401 Unauthorized
         ↓
User must login again
```

## 📡 API Authentication Flow

### Request with Token

```
Frontend → Send Request
  Headers: {
    Authorization: "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
    Content-Type: "application/json"
  }
  Body: { transaction data }
         ↓
Backend middleware checks token
         ↓
jwt.verify(token, JWT_SECRET)
         ↓
Token valid?
  ✓ Yes → Request processed
  ✗ No → 401 Unauthorized
  ✗ No token → 401 Unauthorized
  ✗ Expired → 401 Unauthorized
```

### Protected Routes

```
Routes requiring authorization:

GET  /api/auth/profile
PUT  /api/auth/profile
POST /api/auth/transaction

Public routes (no token needed):

POST /api/auth/signup
POST /api/auth/login
GET  /api/health
```

## 🔄 Transaction System

### Types of Transactions

```
1. DEPOSIT (User adds money)
   Wallet Balance: +amount
   + deposit transaction record

2. WITHDRAWAL (User removes money)
   Wallet Balance: -amount
   - withdrawal transaction record
   - Check: amount ≤ balance (prevent negative)

3. BOOKING (User books a bus)
   Wallet Balance: -amount
   - booking transaction record
   - Check: amount ≤ balance
```

### Transaction History

```
Each transaction stored with:
- Type: "deposit" | "withdrawal" | "booking"
- Amount: Number (RWF)
- Description: String
- Date: ISO timestamp

Example:
{
  type: "deposit",
  amount: 10000,
  description: "Deposit via MTN MoMo",
  date: ISODate("2024-02-25T10:30:00Z")
}

Transactions persist in database forever
Used for audit trail and history
```

## 🛡️ Security Best Practices

### What's Protected

✓ Passwords
  - Never logged
  - Never returned in API
  - Hashed in database
  - Compared with bcryptjs

✓ Tokens
  - Stored in localStorage (client)
  - Sent over HTTPS (in production)
  - Expired after 30 days
  - Verified on every protected request

✓ Database
  - MongoDB connection string in .env
  - Not in source code
  - Different for production

### Security Checklist

```
☐ Passwords hashed with bcryptjs
☐ JWT tokens with expiry
☐ CORS enabled for frontend only
☐ Input validation frontend + backend
☐ Error messages don't reveal info
☐ Protected routes require token
☐ Tokens auto-expire after 30 days
☐ Password complexity required
☐ Email unique (no duplicates)
☐ Secure HTTP headers
```

### Production Security Enhancements

```
For production, add:

1. HTTPS everywhere (no HTTP)
2. Rate limiting (prevent brute force)
3. Email verification (confirm email)
4. Password recovery (forgot password)
5. 2FA (two-factor authentication)
6. Session timeout (auto-logout)
7. IP whitelisting (if applicable)
8. Database backups
9. Error logging
10. Security headers
```

## 📊 Data Flow Diagram

### Signup Flow

```
Frontend Component (SignUp.vue)
          ↓
User enters: name, email, phone, password
          ↓
Client-side validation
  (email format, password strength)
          ↓
POST /api/auth/signup
          ↓
Backend authController.signup()
          ↓
Server-side validation
  (required fields, email unique)
          ↓
Hash password with bcryptjs
          ↓
Create User document in MongoDB
          ↓
Generate JWT token
          ↓
Return: { token, user }
          ↓
Frontend stores:
  - localStorage.setItem('token', token)
  - localStorage.setItem('user', JSON.stringify(user))
  - store.token = token
  - store.user = user
          ↓
App.vue detects isAuthenticated = true
          ↓
AuthGatePage hidden
Full app shown
```

### API Request with Authentication

```
Frontend Component needs protected data
          ↓
Get token from store
  const token = store.token
          ↓
fetch('/api/auth/profile', {
  headers: {
    Authorization: `Bearer ${token}`
  }
})
          ↓
Backend receives request
          ↓
auth middleware checks
  Extract token from header
  jwt.verify(token, SECRET)
          ↓
Token valid? → Continue
Token invalid? → Return 401
          ↓
authController.getProfile()
  Fetch user from MongoDB by ID
          ↓
Return user data
          ↓
Frontend updates view
```

## 🔍 Monitoring & Debugging

### Developer Tools

Check in browser:
```
Application Tab:
  LocalStorage:
    - token (JWT)
    - user (JSON object)

Console:
  Network Tab:
    - POST /api/auth/signup → 201 Created
    - POST /api/auth/login → 200 OK
    - GET /api/auth/profile → 200 OK
    - Errors → Check message
```

### Backend Logs

Check terminal running backend:
```
MongoDB connected successfully
Server is running on port 5000

User signup:
POST /api/auth/signup
User created: john@example.com

User login:
POST /api/auth/login
Login successful

Transaction:
POST /api/auth/transaction
Wallet updated: 150000
```

### Common Issues

```
Issue: "401 Unauthorized"
Cause: Token missing, invalid, or expired
Fix: Login again to get new token

Issue: "Email already registered"
Cause: Email exists in database
Fix: Use different email or login

Issue: "Invalid email or password"
Cause: Wrong credentials
Fix: Check spelling and try again

Issue: "MongoDB connection error"
Cause: MongoDB not running or URI wrong
Fix: Start MongoDB, check .env
```

## 📝 API Response Examples

### Successful Signup

```json
{
  "success": true,
  "message": "Account created successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+250788123456",
    "walletBalance": 0,
    "createdAt": "2024-02-25T10:30:00Z"
  }
}
```

### Successful Login

```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "walletBalance": 150000
  }
}
```

### Error Response

```json
{
  "success": false,
  "message": "Email already registered"
}
```

---

**Understanding this architecture helps with:**
- Security: Why passwords are hashed
- Performance: How tokens prevent repeated DB queries
- Reliability: How data persists across sessions
- Debugging: Where to look for issues
- Development: How to extend features safely

