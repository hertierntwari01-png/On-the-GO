/**
 * Wallet Pinia Store
 * Manages wallet entries state with offline-first capability
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { walletApi } from '../services/walletApi.js'
import * as IndexedDBService from '../services/IndexedDBService.js'
import { SyncService } from '../services/SyncService.js'
import { store } from '../store/index.js'

// Generate UUID v4
const generateUUID = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0
    const v = c === 'x' ? r : (r & 0x3 | 0x8)
    return v.toString(16)
  })
}

export const useWalletStore = defineStore('wallet', () => {
  // State
  const entries = ref([])
  const loading = ref(false)
  const error = ref(null)
  const isOnline = ref(true)
  const isSyncing = ref(false)
  const lastSyncTime = ref(null)
  const syncStatus = ref('idle') // idle, syncing, success, error

  // Computed
  const pendingEntries = computed(() => {
    return entries.value.filter(e => e.syncStatus === 'pending')
  })

  const syncedEntries = computed(() => {
    return entries.value.filter(e => e.syncStatus === 'synced')
  })

  const entryCount = computed(() => entries.value.length)

  const entriesByType = computed(() => {
    const grouped = {
      note: [],
      media: [],
      location: [],
      transaction: []
    }
    entries.value.forEach(entry => {
      if (grouped[entry.entryType]) {
        grouped[entry.entryType].push(entry)
      }
    })
    return grouped
  })

  // Actions
  /**
   * Initialize the wallet store
   */
  const init = async () => {
    try {
      // Initialize IndexedDB
      await IndexedDBService.initDB()
      
      // Set up sync listener
      SyncService.addListener((event) => {
        if (event.type === 'sync_start') {
          syncStatus.value = 'syncing'
          isSyncing.value = true
        } else if (event.type === 'sync_complete') {
          syncStatus.value = 'success'
          isSyncing.value = false
          lastSyncTime.value = new Date().toISOString()
          loadFromIndexedDB()
        } else if (event.type === 'sync_error') {
          syncStatus.value = 'error'
          isSyncing.value = false
        } else if (event.type === 'online') {
          isOnline.value = true
        } else if (event.type === 'offline') {
          isOnline.value = false
        }
      })

      // Set initial online status
      isOnline.value = SyncService.isOnline()

      // Load from IndexedDB first (offline-first)
      await loadFromIndexedDB()

      // Then try to fetch from server if online
      if (isOnline.value && store.token) {
        await fetchFromServer()
      }
    } catch (err) {
      console.error('Failed to initialize wallet store:', err)
      error.value = err.message
    }
  }

  /**
   * Load entries from IndexedDB
   */
  const loadFromIndexedDB = async () => {
    try {
      const localEntries = await IndexedDBService.getAllEntries()
      entries.value = localEntries.sort((a, b) => 
        new Date(b.createdAt) - new Date(a.createdAt)
      )
    } catch (err) {
      console.error('Failed to load from IndexedDB:', err)
    }
  }

  /**
   * Fetch entries from server
   */
  const fetchFromServer = async () => {
    if (!store.token) return
    
    loading.value = true
    error.value = null

    try {
      const serverEntries = await walletApi.getEntries()
      
      // Merge with local entries (server wins for synced entries)
      const merged = [...entries.value]
      
      for (const serverEntry of serverEntries) {
        const localIndex = merged.findIndex(e => e.clientId === serverEntry.clientId)
        
        if (localIndex === -1) {
          // New entry from server
          merged.push({
            ...serverEntry,
            syncStatus: 'synced'
          })
        } else if (merged[localIndex].syncStatus !== 'pending') {
          // Update local with server data
          merged[localIndex] = {
            ...serverEntry,
            syncStatus: 'synced'
          }
        }
      }

      entries.value = merged.sort((a, b) => 
        new Date(b.createdAt) - new Date(a.createdAt)
      )

      // Update IndexedDB
      for (const entry of entries.value) {
        await IndexedDBService.saveEntry(entry)
      }
    } catch (err) {
      console.error('Failed to fetch from server:', err)
      // Don't update error - we have local data
    } finally {
      loading.value = false
    }
  }

  /**
   * Refresh entries (pull from server)
   */
  const refresh = async () => {
    if (isOnline.value && store.token) {
      await fetchFromServer()
    }
    await loadFromIndexedDB()
  }

  /**
   * Add new entry (offline-first)
   */
  const addEntry = async (entryData) => {
    const clientId = generateUUID()
    const now = new Date().toISOString()

    const newEntry = {
      id: null, // Will be set after server sync
      clientId,
      userId: store.user?.id,
      entryType: entryData.entry_type,
      title: entryData.title || null,
      body: entryData.body || null,
      mediaUrl: entryData.media_url || null,
      latitude: entryData.latitude || null,
      longitude: entryData.longitude || null,
      amount: entryData.amount || null,
      currency: entryData.currency || null,
      tags: entryData.tags || [],
      syncStatus: isOnline.value && store.token ? 'pending' : 'pending',
      createdAt: now,
      updatedAt: now,
      action: 'create'
    }

    // Add to local state immediately
    entries.value.unshift(newEntry)

    // Save to IndexedDB
    await IndexedDBService.saveEntry(newEntry)

    // Try to sync if online
    if (isOnline.value && store.token) {
      try {
        const result = await walletApi.createEntry({
          ...entryData,
          client_id: clientId
        })

        // Update with server response
        const index = entries.value.findIndex(e => e.clientId === clientId)
        if (index !== -1) {
          entries.value[index] = {
            ...result,
            clientId,
            syncStatus: 'synced'
          }
          await IndexedDBService.saveEntry(entries.value[index])
        }
      } catch (err) {
        console.error('Failed to sync new entry:', err)
        // Entry remains as pending - will sync later
      }
    }

    return newEntry
  }

  /**
   * Update existing entry
   */
  const updateEntry = async (clientId, updates) => {
    const index = entries.value.findIndex(e => e.clientId === clientId)
    if (index === -1) {
      throw new Error('Entry not found')
    }

    const now = new Date().toISOString()
    const updatedEntry = {
      ...entries.value[index],
      ...updates,
      updatedAt: now,
      action: 'update',
      syncStatus: 'pending'
    }

    // Update local state
    entries.value[index] = updatedEntry

    // Save to IndexedDB
    await IndexedDBService.saveEntry(updatedEntry)

    // Try to sync if online and has server ID
    if (isOnline.value && store.token && updatedEntry.id) {
      try {
        await walletApi.updateEntry(updatedEntry.id, {
          ...updates,
          updated_at: entries.value[index].updatedAt
        })

        // Mark as synced
        updatedEntry.syncStatus = 'synced'
        entries.value[index] = updatedEntry
        await IndexedDBService.saveEntry(updatedEntry)
      } catch (err) {
        console.error('Failed to sync update:', err)
      }
    }

    return updatedEntry
  }

  /**
   * Delete entry
   */
  const deleteEntry = async (clientId) => {
    const index = entries.value.findIndex(e => e.clientId === clientId)
    if (index === -1) {
      throw new Error('Entry not found')
    }

    const entry = entries.value[index]

    // Mark for deletion
    const deleteEntry = {
      ...entry,
      action: 'delete',
      syncStatus: 'pending',
      updatedAt: new Date().toISOString()
    }

    entries.value[index] = deleteEntry
    await IndexedDBService.saveEntry(deleteEntry)

    // Try to sync if online and has server ID
    if (isOnline.value && store.token && entry.id) {
      try {
        await walletApi.deleteEntry(entry.id)
        
        // Remove from local state
        entries.value = entries.value.filter(e => e.clientId !== clientId)
        await IndexedDBService.deleteEntry(clientId)
      } catch (err) {
        console.error('Failed to sync delete:', err)
      }
    } else if (!entry.id) {
      // If never synced, just remove
      entries.value = entries.value.filter(e => e.clientId !== clientId)
      await IndexedDBService.deleteEntry(clientId)
    }

    return true
  }

  /**
   * Get entry by ID
   */
  const getEntry = (clientId) => {
    return entries.value.find(e => e.clientId === clientId)
  }

  /**
   * Get entry by server ID
   */
  const getEntryByServerId = (id) => {
    return entries.value.find(e => e.id === id)
  }

  /**
   * Sync pending entries
   */
  const syncPending = async () => {
    if (!isOnline.value || isSyncing.value) return
    
    isSyncing.value = true
    syncStatus.value = 'syncing'

    try {
      await SyncService.syncPending()
    } catch (err) {
      console.error('Sync failed:', err)
      error.value = err.message
      syncStatus.value = 'error'
    } finally {
      isSyncing.value = false
    }
  }

  /**
   * Get all tags from entries
   */
  const getAllTags = computed(() => {
    const tags = new Set()
    entries.value.forEach(entry => {
      if (entry.tags && Array.isArray(entry.tags)) {
        entry.tags.forEach(tag => tags.add(tag))
      }
    })
    return Array.from(tags).sort()
  })

  return {
    // State
    entries,
    loading,
    error,
    isOnline,
    isSyncing,
    lastSyncTime,
    syncStatus,
    
    // Computed
    pendingEntries,
    syncedEntries,
    entryCount,
    entriesByType,
    getAllTags,
    
    // Actions
    init,
    refresh,
    addEntry,
    updateEntry,
    deleteEntry,
    getEntry,
    getEntryByServerId,
    syncPending
  }
})
