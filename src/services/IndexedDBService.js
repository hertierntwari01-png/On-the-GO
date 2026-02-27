/**
 * IndexedDB Service
 * Provides offline storage for wallet entries
 */

const DB_NAME = 'OnTheGoWallet'
const DB_VERSION = 1
const STORE_NAME = 'walletEntries'

let db = null

/**
 * Initialize the IndexedDB database
 */
export const initDB = () => {
  return new Promise((resolve, reject) => {
    if (db) {
      resolve(db)
      return
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION)

    request.onerror = () => {
      reject(new Error('Failed to open IndexedDB'))
    }

    request.onsuccess = (event) => {
      db = event.target.result
      resolve(db)
    }

    request.onupgradeneeded = (event) => {
      const database = event.target.result

      // Create wallet entries store if it doesn't exist
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        const store = database.createObjectStore(STORE_NAME, { keyPath: 'clientId' })
        
        // Create indexes
        store.createIndex('userId', 'userId', { unique: false })
        store.createIndex('syncStatus', 'syncStatus', { unique: false })
        store.createIndex('createdAt', 'createdAt', { unique: false })
        store.createIndex('entryType', 'entryType', { unique: false })
      }
    }
  })
}

/**
 * Get all entries from IndexedDB
 */
export const getAllEntries = async () => {
  const database = await initDB()
  
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORE_NAME], 'readonly')
    const store = transaction.objectStore(STORE_NAME)
    const request = store.getAll()

    request.onsuccess = () => {
      resolve(request.result || [])
    }

    request.onerror = () => {
      reject(new Error('Failed to get entries from IndexedDB'))
    }
  })
}

/**
 * Get entry by client ID
 */
export const getEntryByClientId = async (clientId) => {
  const database = await initDB()
  
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORE_NAME], 'readonly')
    const store = transaction.objectStore(STORE_NAME)
    const request = store.get(clientId)

    request.onsuccess = () => {
      resolve(request.result || null)
    }

    request.onerror = () => {
      reject(new Error('Failed to get entry from IndexedDB'))
    }
  })
}

/**
 * Get entry by ID (local)
 */
export const getEntryById = async (id) => {
  const database = await initDB()
  
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORE_NAME], 'readonly')
    const store = transaction.objectStore(STORE_NAME)
    const index = store.index('id')
    const request = index.get(id)

    request.onsuccess = () => {
      resolve(request.result || null)
    }

    request.onerror = () => {
      reject(new Error('Failed to get entry from IndexedDB'))
    }
  })
}

/**
 * Save entry to IndexedDB
 */
export const saveEntry = async (entry) => {
  const database = await initDB()
  
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORE_NAME], 'readwrite')
    const store = transaction.objectStore(STORE_NAME)
    
    // Add metadata
    const entryWithMeta = {
      ...entry,
      syncStatus: entry.syncStatus || 'pending',
      createdAt: entry.createdAt || new Date().toISOString(),
      updatedAt: entry.updatedAt || new Date().toISOString()
    }
    
    const request = store.put(entryWithMeta)

    request.onsuccess = () => {
      resolve(entryWithMeta)
    }

    request.onerror = () => {
      reject(new Error('Failed to save entry to IndexedDB'))
    }
  })
}

/**
 * Delete entry from IndexedDB
 */
export const deleteEntry = async (clientId) => {
  const database = await initDB()
  
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORE_NAME], 'readwrite')
    const store = transaction.objectStore(STORE_NAME)
    const request = store.delete(clientId)

    request.onsuccess = () => {
      resolve(true)
    }

    request.onerror = () => {
      reject(new Error('Failed to delete entry from IndexedDB'))
    }
  })
}

/**
 * Get all pending sync entries
 */
export const getPendingEntries = async () => {
  const database = await initDB()
  
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORE_NAME], 'readonly')
    const store = transaction.objectStore(STORE_NAME)
    const index = store.index('syncStatus')
    const request = index.getAll('pending')

    request.onsuccess = () => {
      resolve(request.result || [])
    }

    request.onerror = () => {
      reject(new Error('Failed to get pending entries from IndexedDB'))
    }
  })
}

/**
 * Update entry sync status
 */
export const updateSyncStatus = async (clientId, status) => {
  const database = await initDB()
  
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORE_NAME], 'readwrite')
    const store = transaction.objectStore(STORE_NAME)
    const getRequest = store.get(clientId)

    getRequest.onsuccess = () => {
      const entry = getRequest.result
      if (entry) {
        entry.syncStatus = status
        entry.updatedAt = new Date().toISOString()
        const putRequest = store.put(entry)
        putRequest.onsuccess = () => resolve(entry)
        putRequest.onerror = () => reject(new Error('Failed to update sync status'))
      } else {
        resolve(null)
      }
    }

    getRequest.onerror = () => {
      reject(new Error('Failed to get entry for sync status update'))
    }
  })
}

/**
 * Clear all entries from IndexedDB
 */
export const clearAllEntries = async () => {
  const database = await initDB()
  
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORE_NAME], 'readwrite')
    const store = transaction.objectStore(STORE_NAME)
    const request = store.clear()

    request.onsuccess = () => {
      resolve(true)
    }

    request.onerror = () => {
      reject(new Error('Failed to clear entries from IndexedDB'))
    }
  })
}

/**
 * Get storage usage estimate
 */
export const getStorageUsage = async () => {
  if (navigator.storage && navigator.storage.estimate) {
    const estimate = await navigator.storage.estimate()
    return {
      usage: estimate.usage,
      quota: estimate.quota,
      percentUsed: (estimate.usage / estimate.quota) * 100
    }
  }
  return null
}

export default {
  initDB,
  getAllEntries,
  getEntryByClientId,
  getEntryById,
  saveEntry,
  deleteEntry,
  getPendingEntries,
  updateSyncStatus,
  clearAllEntries,
  getStorageUsage
}
