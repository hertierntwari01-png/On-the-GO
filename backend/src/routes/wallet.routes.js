/**
 * Wallet Routes
 * API endpoints for wallet operations
 */

import express from 'express'
import multer from 'multer'
import { walletController } from '../controllers/wallet.controller.js'
import { authMiddleware } from '../middleware/auth.js'

const router = express.Router()

// Configure multer for file uploads
const storage = multer.memoryStorage()
const upload = multer({ 
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
})

// All wallet routes require authentication
router.use(authMiddleware)

// Route to check if entry belongs to user (ownership guard)
const ownershipGuard = async (req, res, next) => {
  // This middleware is applied to routes with :id parameter
  // The controller will handle the actual ownership check
  next()
}

// GET /api/wallet - Fetch all entries
router.get('/', walletController.getEntries)

// GET /api/wallet/:id - Fetch single entry
router.get('/:id', ownershipGuard, walletController.getEntryById)

// POST /api/wallet - Create new entry
router.post('/', walletController.createEntry)

// PATCH /api/wallet/:id - Update entry
router.patch('/:id', ownershipGuard, walletController.updateEntry)

// DELETE /api/wallet/:id - Soft-delete entry
router.delete('/:id', ownershipGuard, walletController.deleteEntry)

// POST /api/wallet/sync - Batch sync
router.post('/sync', walletController.batchSync)

// POST /api/wallet/upload - Upload media
router.post('/upload', upload.single('file'), walletController.uploadMedia)

export default router
