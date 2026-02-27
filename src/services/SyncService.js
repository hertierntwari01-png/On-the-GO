/**
 * Sync Service
 * Handles background synchronization of offline wallet entries
 */

import { walletApi } from './walletApi.js'
import * as IndexedDBService from './IndexedDBService.js'

class SyncServiceClass {
  constructor() {
    this.isSyncing = false
    this.syncInProgress = false
    this.listeners = []
    this.retryCount = 3
    this.retryDelay = 2000 // 2 seconds
    
    // Set up online/offline listeners
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => this.handleOnline())
      window.addEventListener('offline', () => this.handleOffline())
    }
  }

  /**
   * Add sync status listener
   */
  addListener(callback) {
    this.listeners.push(callback)
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback)
    }
  }

  /**
   * Notify listeners of sync status
   */
  notifyListeners(event) {
    this.listeners.forEach(callback => {
      try {
        callback(event)
      } catch (e) {
        console.error('Sync listener error:', e)
      }
    })
  }

  /**
   * Handle coming online
   */
  async handleOnline() {
    console.log('Network: Online - Starting sync...')
    this.notifyListeners({ type: 'online' })
    await this.syncPending()
  }

  /**
   * Handle going offline
   */
  handleOffline() {
    console.log('Network: Offline')
    this.notifyListeners({ type: 'offline' })
  }

  /**
   * Check if online
   */
  isOnline() {
    return typeof navigator !== 'undefined' ? navigator.onLine : true
  }

  /**
   * Sync all pending entries
   */
  async syncPending() {
    if (this.syncInProgress) {
      console.log('Sync already in progress')
      return
    }

    if (!this.isOnline()) {
      console.log('Cannot sync: Offline')
      return
    }

    this.syncInProgress = true
    this.notifyListeners({ type: 'sync_start' })

    try {
      // Get all pending entries from IndexedDB
      const pendingEntries = await IndexedDBService.getPendingEntries()
      
      if (pendingEntries.length === 0) {
        console.log('No pending entries to sync')
        this.syncInProgress = false
        this.notifyListeners({ type: 'sync_complete', synced: 0 })
        return
      }

      console.log(`Syncing ${pendingEntries.length} pending entries...`)

      // Prepare sync items
      const items = pendingEntries.map(entry => ({
        client_id: entry.clientId,
        action: entry.action || (entry.id ? 'update' : 'create'),
        data: {
          entry_type: entry.entryType,
          title: entry.title,
          body: entry.body,
          media_url: entry.mediaUrl,
          latitude: entry.latitude,
          longitude: entry.longitude,
          amount: entry.amount,
          currency: entry.currency,
          tags: entry.tags,
          updated_at: entry.updatedAt
        }
      }))

      // Batch sync to server
      const result = await this.retrySync(() => walletApi.syncEntries(items))

      console.log('Sync result:', result)

      // Update local entries based on sync result
      if (result.details) {
        for (const detail of result.details) {
          const clientId = detail.client_id
          
          if (detail.status === 'created' || detail.status === 'updated' || detail.status === 'existing') {
            // Mark as synced
            await IndexedDBService.updateSyncStatus(clientId, 'synced')
          } else if (detail.status === 'conflict') {
            // Mark as conflict
            await IndexedDBService.updateSyncStatus(clientId, 'conflict')
          } else if (detail.status === 'error') {
            // Keep as pending for retry
            console.error(`Sync error for ${clientId}:`, detail.error)
          }
        }
      }

      this.notifyListeners({ 
        type: 'sync_complete', 
        synced: result.synced || 0,
        conflicts: result.conflicts || 0,
        errors: result.errors || 0
      })

    } catch (error) {
      console.error('Sync failed:', error)
      this.notifyListeners({ 
        type: 'sync_error', 
        error: error.message 
      })
    } finally {
      this.syncInProgress = false
    }
  }

  /**
   * Retry sync with exponential backoff
   */
  async retrySync(syncFunction) {
    let lastError = null
    
    for (let i = 0; i < this.retryCount; i++) {
      try {
        return await syncFunction()
      } catch (error) {
        lastError = error
        console.log(`Sync attempt ${i + 1} failed:`, error.message)
        
        if (i < this.retryCount - 1) {
          const delay = this.retryDelay * Math.pow(2, i)
          console.log(`Retrying in ${delay}ms...`)
          await new Promise(resolve => setTimeout(resolve, delay))
        }
      }
    }
    
    throw lastError
  }

  /**
   * Force sync a single entry
   */
  async syncEntry(entry) {
    if (!this.isOnline()) {
      throw new Error('Cannot sync: Offline')
    }

    try {
      let result
      
      if (!entry.id) {
        // New entry - create on server
        result = await walletApi.createEntry({
          entry_type: entry.entryType,
          title: entry.title,
          body: entry.body,
          media_url: entry.mediaUrl,
          latitude: entry.latitude,
          longitude: entry.longitude,
          amount: entry.amount,
          currency: entry.currency,
          tags: entry.tags,
          client_id: entry.clientId
        })
      } else {
        // Existing entry - update on server
        result = await walletApi.updateEntry(entry.id, {
          title: entry.title,
          body: entry.body,
          media_url: entry.mediaUrl,
          latitude: entry.latitude,
          longitude: entry.longitude,
          amount: entry.amount,
          currency: entry.currency,
          tags: entry.tags,
          updated_at: entry.updatedAt
        })
      }

      // Mark as synced
      await IndexedDBService.updateSyncStatus(entry.clientId, 'synced')

      return result
    } catch (error) {
      console.error('Single entry sync failed:', error)
      throw error
    }
  }

  /**
   * Check for conflicts and resolve
   */
  async checkConflicts() {
    const allEntries = await IndexedDBService.getAllEntries()
    const conflicts = allEntries.filter(e => e.syncStatus === 'conflict')
    return conflicts
  }

  /**
   * Resolve conflict by keeping server version
   */
  async resolveConflictKeepServer(entry) {
    // Update local entry with server data (would need to fetch from server)
    await IndexedDBService.updateSyncStatus(entry.clientId, 'synced')
  }

  /**
   * Resolve conflict by keeping local version
   */
  async resolveConflictKeepLocal(entry) {
    // Force sync local version to server
    await this.syncEntry(entry)
  }
}

export const SyncService = new SyncServiceClass()
export default SyncService
