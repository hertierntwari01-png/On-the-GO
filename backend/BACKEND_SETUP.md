# Backend Setup Guide

The backend uses **in-memory storage** for user credentials and **Express.js** for the API server. This is perfect for development and testing - no database setup required!

## Installation

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the `backend` directory with:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# JWT Configuration
JWT_SECRET=your_secret_jwt_key_please_change_in_production_environment

# CORS Configuration
FRONTEND_URL=http://localhost:5173
```

### 3. Run the Backend

```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

The server will run on `http://localhost:5000`

## API Endpoints

### Authentication

**POST `/api/auth/signup`**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+250788123456",
  "password": "SecurePass123"
}
```

**POST `/api/auth/login`**
```json
{
  "email": "john@example.com",
  "password": "SecurePass123"
}
```

**POST `/api/auth/transaction`** (Requires Bearer Token)
```json
{
  "type": "deposit|withdrawal|booking",
  "amount": 5000,
  "description": "Optional description"
}
```

**GET `/api/auth/profile`** (Requires Bearer Token)
- Returns user profile with transactions

## Storage Format

### In-Memory User Storage

Users are stored in a simple JavaScript array (`store.js`). Each user object has this structure:

```javascript
{
  id: "user_abc123def",
  name: "John Doe",
  email: "john@example.com",
  phone: "+250788123456",
  password: "$2a$10$hashed_password_bcryptjs",
  walletBalance: 5000,
  transactions: [
    {
      type: "deposit",
      amount: 5000,
      description: "Initial deposit",
      date: "2024-01-15T10:30:00.000Z"
    }
  ],
  bookings: [],
  createdAt: "2024-01-15T10:30:00.000Z",
  updatedAt: "2024-01-15T10:30:00.000Z"
}
```

**Important**: Data is stored only during the active server session. When you restart the backend, all data is cleared. This is ideal for development and testing. For production, consider implementing a real database.

## Store Functions

The `backend/src/store.js` file provides these functions:

```javascript
// Find user by email
findUserByEmail(email) → user object or undefined

// Find user by ID
findUserById(id) → user object or undefined

// Add new user
addUser(user) → added user object

// Update user properties
updateUser(id, updates) → updated user object or undefined

// Get all users (debugging)
getAllUsers() → array of all users
```

## Security Features

- **Password Hashing**: Passwords are hashed using bcryptjs (10 salt rounds)
- **JWT Authentication**: All protected routes use JWT tokens
- **Token Expiry**: Tokens expire after 30 days
- **CORS**: Enabled for frontend communication
- **Input Validation**: All inputs are validated server-side

## Troubleshooting

**Port Already in Use**
- Change PORT in .env file
- Or kill the process on Windows: `netstat -ano | findstr :5000` then `taskkill /PID <PID> /F`
- Or on Mac/Linux: `lsof -ti:5000 | xargs kill -9`

**CORS Errors**
- Ensure frontend URL is correct in .env
- Frontend should be running on http://localhost:5173

**Data Not Persisting After Restart**
- This is expected behavior! In-memory storage clears when the server restarts
- For production, you'll need to implement a real database

## Production Considerations

For a production deployment:

1. **Implement a Real Database**
   - MongoDB, PostgreSQL, or MySQL
   - Update `store.js` functions to use database queries instead

2. **Environment Variables**
   - Change JWT_SECRET to a strong random string
   - Set NODE_ENV=production
   - Use proper database credentials

3. **Security**
   - Enable HTTPS
   - Implement rate limiting
   - Add email verification for signups
   - Use secure password reset flow

4. **Data Backup**
   - Implement database backup strategy
   - Monitor user transactions

## Notes

- The JWT_SECRET should be changed in production
- Use HTTPS in production
- Implement rate limiting for production
- Add email verification for production
- Current in-memory storage is development-only
