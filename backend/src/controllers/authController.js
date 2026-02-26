import jwt from 'jsonwebtoken'
import bcryptjs from 'bcryptjs'
import { findUserByEmail, findUserById, addUser, updateUser } from '../store.js'

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET || 'your_jwt_secret_key_change_in_production', {
    expiresIn: '30d',
  })
}

const generateUserId = () => {
  return 'user_' + Math.random().toString(36).substr(2, 9)
}

export const signup = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body

    // Validation
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields (name, email, password)',
      })
    }

    // Check if user already exists
    const existingUser = findUserByEmail(email)
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Email already registered',
      })
    }

    // Hash password
    const salt = await bcryptjs.genSalt(10)
    const hashedPassword = await bcryptjs.hash(password, salt)

    // Create new user
    const userId = generateUserId()
    const user = {
      id: userId,
      name,
      email,
      phone: phone || '',
      password: hashedPassword,
      walletBalance: 0,
      transactions: [],
      bookings: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    // Add to store
    addUser(user)

    // Generate token
    const token = generateToken(userId)

    // Return safe user data (without password)
    const { password: _, ...safeUser } = user

    res.status(201).json({
      success: true,
      message: 'Account created successfully',
      token,
      user: {
        id: safeUser.id,
        name: safeUser.name,
        email: safeUser.email,
        phone: safeUser.phone,
        walletBalance: safeUser.walletBalance,
        createdAt: safeUser.createdAt,
      },
    })
  } catch (error) {
    console.error('Signup error:', error)
    res.status(500).json({
      success: false,
      message: error.message || 'Error creating account',
    })
  }
}

export const login = async (req, res) => {
  try {
    const { email, password } = req.body

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password',
      })
    }

    // Find user
    const user = findUserByEmail(email)
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      })
    }

    // Check password
    const isPasswordValid = await bcryptjs.compare(password, user.password)
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      })
    }

    // Generate token
    const token = generateToken(user.id)

    // Return safe user data
    const { password: _, ...safeUser } = user

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: safeUser.id,
        name: safeUser.name,
        email: safeUser.email,
        phone: safeUser.phone,
        walletBalance: safeUser.walletBalance,
        createdAt: safeUser.createdAt,
      },
    })
  } catch (error) {
    console.error('Login error:', error)
    res.status(500).json({
      success: false,
      message: error.message || 'Error logging in',
    })
  }
}

export const getProfile = async (req, res) => {
  try {
    const user = findUserById(req.user.id)

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      })
    }

    const { password: _, ...safeUser } = user

    res.status(200).json({
      success: true,
      user: {
        id: safeUser.id,
        name: safeUser.name,
        email: safeUser.email,
        phone: safeUser.phone,
        walletBalance: safeUser.walletBalance,
        transactions: safeUser.transactions,
        createdAt: safeUser.createdAt,
      },
    })
  } catch (error) {
    console.error('Get profile error:', error)
    res.status(500).json({
      success: false,
      message: error.message || 'Error fetching profile',
    })
  }
}

export const updateProfile = async (req, res) => {
  try {
    const { name, phone } = req.body

    const user = updateUser(req.user.id, {
      name: name || undefined,
      phone: phone || undefined,
      updatedAt: new Date().toISOString(),
    })

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      })
    }

    const { password: _, ...safeUser } = user

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: safeUser.id,
        name: safeUser.name,
        email: safeUser.email,
        phone: safeUser.phone,
        walletBalance: safeUser.walletBalance,
      },
    })
  } catch (error) {
    console.error('Update profile error:', error)
    res.status(500).json({
      success: false,
      message: error.message || 'Error updating profile',
    })
  }
}

export const addTransaction = async (req, res) => {
  try {
    const { type, amount, description } = req.body

    if (!type || !amount) {
      return res.status(400).json({
        success: false,
        message: 'Please provide type and amount',
      })
    }

    const user = findUserById(req.user.id)

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      })
    }

    // Update wallet balance
    if (type === 'deposit') {
      user.walletBalance += amount
    } else if (type === 'withdrawal') {
      if (user.walletBalance < amount) {
        return res.status(400).json({
          success: false,
          message: 'Insufficient balance',
        })
      }
      user.walletBalance -= amount
    } else if (type === 'booking') {
      if (user.walletBalance < amount) {
        return res.status(400).json({
          success: false,
          message: 'Insufficient balance for booking',
        })
      }
      user.walletBalance -= amount
    }

    // Add transaction record
    user.transactions.push({
      type,
      amount,
      description: description || `Transaction: ${type}`,
      date: new Date().toISOString(),
    })

    user.updatedAt = new Date().toISOString()

    res.status(200).json({
      success: true,
      message: 'Transaction completed successfully',
      walletBalance: user.walletBalance,
      transaction: user.transactions[user.transactions.length - 1],
    })
  } catch (error) {
    console.error('Add transaction error:', error)
    res.status(500).json({
      success: false,
      message: error.message || 'Error processing transaction',
    })
  }
}
