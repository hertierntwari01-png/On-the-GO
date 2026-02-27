/**
 * Wallet API Service
 * Handles all HTTP requests to the wallet backend
 */

import { store } from '../store/index.js'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

/**
 * Get auth token from store
 */
const getToken = () => {
  return store.token
}

/**
 * Make authenticated API request
 */
const apiRequest = async (endpoint, options = {}) => {
  const token = getToken()
  
  if (!token) {
    throw new Error('No authentication token available')
  }
  
  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`,
    ...options.headers
  }
  
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers
  })
  
  // Handle 401 Unauthorized
  if (response.status === 401) {
    store.token = null
    store.user = null
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    throw new Error('Session expired. Please log in again.')
  }
  
  const data = await response.json()
  
  if (!response.ok) {
    throw new Error(data.message || 'API request failed')
  }
  
  return data
}

export const walletApi = {
  /**
   * Get all wallet entries
   */
  async getEntries(options = {}) {
    const params = new URLSearchParams()
    if (options.type) params.append('type', options.type)
    if (options.tag) params.append('tag', options.tag)
    if (options.before) params.append('before', options.before)
    if (options.limit) params.append('limit', options.limit.toString())
    
    const queryString = params.toString()
    const endpoint = queryString ? `/wallet?${queryString}` : '/wallet'
    
    const response = await apiRequest(endpoint)
    return response.data
  },

  /**
   * Get single entry by ID
   */
  async getEntry(id) {
    const response = await apiRequest(`/wallet/${id}`)
    return response.data
  },

  /**
   * Create new entry
   */
  async createEntry(entryData) {
    const response = await apiRequest('/wallet', {
      method: 'POST',
      body: JSON.stringify(entryData)
    })
    return response.data
  },

  /**
   * Update existing entry
   */
  async updateEntry(id, entryData) {
    const response = await apiRequest(`/wallet/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(entryData)
    })
    return response.data
  },

  /**
   * Delete entry
   */
  async deleteEntry(id) {
    const response = await apiRequest(`/wallet/${id}`, {
      method: 'DELETE'
    })
    return response.data
  },

  /**
   * Batch sync entries from offline
   */
  async syncEntries(items) {
    const response = await apiRequest('/wallet/sync', {
      method: 'POST',
      body: JSON.stringify({ items })
    })
    return response.data
  },

  /**
   * Upload media file
   */
  async uploadMedia(file) {
    const token = getToken()
    
    if (!token) {
      throw new Error('No authentication token available')
    }
    
    const formData = new FormData()
    formData.append('file', file)
    
    const response = await fetch(`${API_BASE_URL}/wallet/upload`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    })
    
    const data = await response.json()
    
    if (!response.ok) {
      throw new Error(data.message || 'Upload failed')
    }
    
    return data.data
  }
}

export default walletApi
