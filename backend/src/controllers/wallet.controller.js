/**
 * Wallet Controller
 * Handles HTTP requests for wallet operations
 */

import { walletService } from '../services/wallet.service.js'
import { WalletEntry } from '../models/walletEntry.model.js'

export const walletController = {
  /**
   * GET /api/wallet
   * Fetch all entries for authenticated user
   */
  async getEntries(req, res, next) {
    try {
      const userId = req.user.id
      const { type, tag, before, limit } = req.query
      
      const entries = await walletService.getEntries(userId, {
        type,
        tag,
        before,
        limit: limit ? parseInt(limit) : 20
      })
      
      res.json({
        success: true,
        data: entries
      })
    } catch (error) {
      next(error)
    }
  },

  /**
   * GET /api/wallet/:id
   * Fetch single entry
   */
  async getEntryById(req, res, next) {
    try {
      const userId = req.user.id
      const { id } = req.params
      
      const entry = await walletService.getEntryById(userId, id)
      
      if (!entry) {
        return res.status(404).json({
          success: false,
          message: 'Wallet entry not found'
        })
      }
      
      res.json({
        success: true,
        data: entry
      })
    } catch (error) {
      next(error)
    }
  },

  /**
   * POST /api/wallet
   * Create new entry
   */
  async createEntry(req, res, next) {
    try {
      const userId = req.user.id
      const { entry_type, title, body, media_url, latitude, longitude, amount, currency, tags, client_id } = req.body
      
      // Validate entry type
      if (!entry_type || !WalletEntry.isValidEntryType(entry_type)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid entry type. Must be one of: note, media, location, transaction'
        })
      }
      
      // Validate coordinates if provided
      if (latitude !== undefined && (latitude < -90 || latitude > 90)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid latitude value'
        })
      }
      
      if (longitude !== undefined && (longitude < -180 || longitude > 180)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid longitude value'
        })
      }
      
      const entry = await walletService.createEntry(userId, {
        entry_type,
        title,
        body,
        media_url,
        latitude,
        longitude,
        amount,
        currency,
        tags,
        client_id
      })
      
      res.status(201).json({
        success: true,
        data: entry
      })
    } catch (error) {
      next(error)
    }
  },

  /**
   * PATCH /api/wallet/:id
   * Update entry fields
   */
  async updateEntry(req, res, next) {
    try {
      const userId = req.user.id
      const { id } = req.params
      const { title, body, media_url, latitude, longitude, amount, currency, tags, updated_at } = req.body
      
      const result = await walletService.updateEntry(userId, id, {
        title,
        body,
        media_url,
        latitude,
        longitude,
        amount,
        currency,
        tags,
        client_updated_at: updated_at
      })
      
      if (result.conflict) {
        return res.status(409).json({
          success: false,
          message: 'Conflict detected',
          conflict: true,
          serverVersion: result.serverVersion,
          clientVersion: result.clientVersion
        })
      }
      
      res.json({
        success: true,
        data: result
      })
    } catch (error) {
      if (error.message === 'Wallet entry not found') {
        return res.status(404).json({
          success: false,
          message: 'Wallet entry not found'
        })
      }
      if (error.message === 'Unauthorized access to wallet entry') {
        return res.status(403).json({
          success: false,
          message: 'Unauthorized access to wallet entry'
        })
      }
      next(error)
    }
  },

  /**
   * DELETE /api/wallet/:id
   * Soft-delete entry
   */
  async deleteEntry(req, res, next) {
    try {
      const userId = req.user.id
      const { id } = req.params
      
      const entry = await walletService.deleteEntry(userId, id)
      
      res.json({
        success: true,
        data: entry,
        message: 'Entry deleted successfully'
      })
    } catch (error) {
      if (error.message === 'Wallet entry not found') {
        return res.status(404).json({
          success: false,
          message: 'Wallet entry not found'
        })
      }
      if (error.message === 'Unauthorized access to wallet entry') {
        return res.status(403).json({
          success: false,
          message: 'Unauthorized access to wallet entry'
        })
      }
      next(error)
    }
  },

  /**
   * POST /api/wallet/sync
   * Batch sync from offline queue
   */
  async batchSync(req, res, next) {
    try {
      const userId = req.user.id
      const { items } = req.body
      
      if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Invalid sync items. Expected non-empty array.'
        })
      }
      
      // Limit batch size
      if (items.length > 100) {
        return res.status(400).json({
          success: false,
          message: 'Batch size exceeds limit of 100 items'
        })
      }
      
      const result = await walletService.batchSync(userId, items)
      
      res.json({
        success: true,
        data: result
      })
    } catch (error) {
      next(error)
    }
  },

  /**
   * POST /api/wallet/upload
   * Upload media file
   */
  async uploadMedia(req, res, next) {
    try {
      const userId = req.user.id
      
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'No file uploaded'
        })
      }
      
      // Validate file type
      const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'video/mp4', 'video/webp']
      if (!allowedMimeTypes.includes(req.file.mimetype)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid file type. Allowed: jpeg, png, gif, webp, mp4, webm'
        })
      }
      
      // Validate file size (max 10MB)
      const maxSize = 10 * 1024 * 1024
      if (req.file.size > maxSize) {
        return res.status(400).json({
          success: false,
          message: 'File size exceeds limit of 10MB'
        })
      }
      
      const result = await walletService.uploadMedia(userId, req.file)
      
      res.status(201).json({
        success: true,
        data: result
      })
    } catch (error) {
      next(error)
    }
  }
}

export default walletController
