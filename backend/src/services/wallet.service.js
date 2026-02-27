/**
 * Wallet Service Layer
 * Handles business logic for wallet operations
 */

import { WalletEntry } from '../models/walletEntry.model.js'

// In-memory storage for development (would be PostgreSQL in production)
const walletEntries = new Map()
const walletMedia = new Map()
const walletSyncLogs = []

// Generate UUID
const generateId = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0
    const v = c === 'x' ? r : (r & 0x3 | 0x8)
    return v.toString(16)
  })
}

export const walletService = {
  /**
   * Get all entries for a user
   */
  async getEntries(userId, options = {}) {
    const { type, tag, before, limit = 20 } = options
    
    let entries = Array.from(walletEntries.values())
      .filter(e => e.user_id === userId && !e.is_deleted)
    
    // Filter by type
    if (type) {
      entries = entries.filter(e => e.entry_type === type)
    }
    
    // Filter by tag
    if (tag) {
      entries = entries.filter(e => e.tags && e.tags.includes(tag))
    }
    
    // Filter by cursor (before)
    if (before) {
      const beforeDate = new Date(before)
      entries = entries.filter(e => new Date(e.created_at) < beforeDate)
    }
    
    // Sort by created_at descending
    entries.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    
    // Apply limit
    entries = entries.slice(0, limit)
    
    return entries.map(e => WalletEntry.formatForResponse(e))
  },

  /**
   * Get single entry by ID
   */
  async getEntryById(userId, entryId) {
    const entry = walletEntries.get(entryId)
    
    if (!entry) {
      return null
    }
    
    if (entry.user_id !== userId) {
      throw new Error('Unauthorized access to wallet entry')
    }
    
    return WalletEntry.formatForResponse(entry)
  },

  /**
   * Get entry by client ID (for idempotency check)
   */
  async getEntryByClientId(userId, clientId) {
    const entry = Array.from(walletEntries.values())
      .find(e => e.client_id === clientId && e.user_id === userId)
    
    if (entry) {
      return WalletEntry.formatForResponse(entry)
    }
    return null
  },

  /**
   * Create new entry
   * Uses client_id for idempotent sync
   */
  async createEntry(userId, data) {
    const { client_id, entry_type, title, body, media_url, latitude, longitude, amount, currency, tags } = data
    
    // Check for existing entry with same client_id (idempotent)
    if (client_id) {
      const existing = await this.getEntryByClientId(userId, client_id)
      if (existing) {
        // Log sync event
        this.logSyncEvent(userId, client_id, 'create', 'success', { existing: true })
        return { ...existing, isExisting: true }
      }
    }
    
    const entry = {
      id: generateId(),
      user_id: userId,
      entry_type,
      title: title || null,
      body: body || null,
      media_url: media_url || null,
      latitude: latitude || null,
      longitude: longitude || null,
      amount: amount || null,
      currency: currency || null,
      tags: tags || [],
      is_deleted: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      client_id: client_id || generateId()
    }
    
    walletEntries.set(entry.id, entry)
    
    // Log sync event
    this.logSyncEvent(userId, entry.client_id, 'create', 'success')
    
    return WalletEntry.formatForResponse(entry)
  },

  /**
   * Update existing entry
   */
  async updateEntry(userId, entryId, data) {
    const entry = walletEntries.get(entryId)
    
    if (!entry) {
      throw new Error('Wallet entry not found')
    }
    
    if (entry.user_id !== userId) {
      throw new Error('Unauthorized access to wallet entry')
    }
    
    // Check for conflict (if client has older version)
    if (data.client_updated_at) {
      const clientTime = new Date(data.client_updated_at)
      const serverTime = new Date(entry.updated_at)
      
      if (clientTime < serverTime) {
        // Conflict detected
        this.logSyncEvent(userId, entry.client_id, 'update', 'conflict', {
          serverVersion: entry,
          clientVersion: data
        })
        
        return {
          conflict: true,
          serverVersion: WalletEntry.formatForResponse(entry),
          clientVersion: data
        }
      }
    }
    
    // Apply updates
    const allowedFields = ['title', 'body', 'media_url', 'latitude', 'longitude', 'amount', 'currency', 'tags']
    
    allowedFields.forEach(field => {
      if (data[field] !== undefined) {
        entry[field] = data[field]
      }
    })
    
    entry.updated_at = new Date().toISOString()
    walletEntries.set(entryId, entry)
    
    // Log sync event
    this.logSyncEvent(userId, entry.client_id, 'update', 'success')
    
    return WalletEntry.formatForResponse(entry)
  },

  /**
   * Soft delete entry
   */
  async deleteEntry(userId, entryId) {
    const entry = walletEntries.get(entryId)
    
    if (!entry) {
      throw new Error('Wallet entry not found')
    }
    
    if (entry.user_id !== userId) {
      throw new Error('Unauthorized access to wallet entry')
    }
    
    // Soft delete
    entry.is_deleted = true
    entry.updated_at = new Date().toISOString()
    walletEntries.set(entryId, entry)
    
    // Log sync event
    this.logSyncEvent(userId, entry.client_id, 'delete', 'success')
    
    return WalletEntry.formatForResponse(entry)
  },

  /**
   * Batch sync from offline client
   */
  async batchSync(userId, items) {
    const results = {
      synced: 0,
      conflicts: 0,
      errors: 0,
      details: []
    }
    
    for (const item of items) {
      try {
        const { client_id, action, data } = item
        
        // Check if entry exists
        let existingEntry = null
        if (client_id) {
          existingEntry = Array.from(walletEntries.values())
            .find(e => e.client_id === client_id && e.user_id === userId)
        }
        
        switch (action) {
          case 'create':
            if (existingEntry) {
              // Idempotent - return existing
              results.synced++
              results.details.push({ client_id, status: 'existing', action })
            } else {
              const created = await this.createEntry(userId, { ...data, client_id })
              results.synced++
              results.details.push({ client_id, status: 'created', action, id: created.id })
            }
            break
            
          case 'update':
            if (!existingEntry) {
              results.errors++
              results.details.push({ client_id, status: 'error', action, error: 'Entry not found' })
            } else {
              const updated = await this.updateEntry(userId, existingEntry.id, { ...data, client_updated_at: data.updated_at })
              if (updated.conflict) {
                results.conflicts++
                results.details.push({ client_id, status: 'conflict', action, conflict: true })
              } else {
                results.synced++
                results.details.push({ client_id, status: 'updated', action })
              }
            }
            break
            
          case 'delete':
            if (!existingEntry) {
              results.synced++ // Already deleted is success
              results.details.push({ client_id, status: 'already_deleted', action })
            } else {
              await this.deleteEntry(userId, existingEntry.id)
              results.synced++
              results.details.push({ client_id, status: 'deleted', action })
            }
            break
            
          default:
            results.errors++
            results.details.push({ client_id, status: 'error', error: 'Unknown action' })
        }
      } catch (error) {
        results.errors++
        results.details.push({ client_id: item.client_id, status: 'error', error: error.message })
      }
    }
    
    return results
  },

  /**
   * Upload media file
   */
  async uploadMedia(userId, file) {
    const media = {
      id: generateId(),
      user_id: userId,
      storage_key: `wallet/${userId}/${generateId()}-${file.originalname}`,
      mime_type: file.mimetype,
      file_size_bytes: file.size,
      uploaded_at: new Date().toISOString()
    }
    
    // In production, this would upload to S3
    // For now, we'll just store the metadata and return a mock URL
    const mockUrl = `/uploads/${media.storage_key}`
    
    walletMedia.set(media.id, { ...media, url: mockUrl })
    
    return {
      id: media.id,
      url: mockUrl,
      storageKey: media.storage_key,
      mimeType: media.mime_type,
      fileSize: media.file_size_bytes
    }
  },

  /**
   * Log sync event
   */
  logSyncEvent(userId, clientId, action, status, conflictDetail = null) {
    walletSyncLogs.push({
      id: generateId(),
      user_id: userId,
      client_id: clientId,
      action,
      status,
      synced_at: new Date().toISOString(),
      conflict_detail: conflictDetail
    })
  },

  /**
   * Get sync logs for user
   */
  getSyncLogs(userId, limit = 50) {
    return walletSyncLogs
      .filter(log => log.user_id === userId)
      .slice(-limit)
      .reverse()
  }
}

export default walletService
