import express from 'express'
import {
  signup,
  login,
  getProfile,
  updateProfile,
  addTransaction,
} from '../controllers/authController.js'
import { auth } from '../middleware/auth.js'

const router = express.Router()

// Public routes
router.post('/signup', signup)
router.post('/login', login)

// Protected routes
router.get('/profile', auth, getProfile)
router.put('/profile', auth, updateProfile)
router.post('/transaction', auth, addTransaction)

export default router
