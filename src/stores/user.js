import { defineStore } from 'pinia'
import { ref } from 'vue'

/**
 * User Store - Handles Google Sign-In authentication
 * Stores only safe profile data: name, email, picture, sub
 * Never stores sensitive data like tokens or JWTs
 */
export const useUserStore = defineStore('user', () => {
  // State: user profile data
  const user = ref(null)
  const isLoading = ref(false)
  const error = ref(null)

  /**
   * Initialize user from sessionStorage (page refresh / navigation)
   */
  const initializeUser = () => {
    try {
      const stored = sessionStorage.getItem('user')
      if (stored) {
        user.value = JSON.parse(stored)
      }
    } catch (e) {
      console.error('Failed to load user from storage:', e)
      sessionStorage.removeItem('user')
    }
  }

  /**
   * Handle Google Sign-In success
   * Decodes credential JWT and extracts profile data
   * @param {string} token - JWT token from Google
   */
  const handleGoogleSignIn = (token) => {
    isLoading.value = true
    error.value = null

    try {
      // Decode JWT: split by '.' and decode payload (second part)
      const parts = token.split('.')
      if (parts.length !== 3) {
        throw new Error('Invalid token format')
      }

      // Decode payload (Base64URL decode)
      const payload = JSON.parse(
        atob(parts[1].replace(/-/g, '+').replace(/_/g, '/'))
      )

      // Extract safe profile data
      const userData = {
        name: payload.name || '',
        email: payload.email || '',
        picture: payload.picture || '',
        sub: payload.sub || '', // Google unique ID
      }

      // Store in state
      user.value = userData

      // Persist to sessionStorage
      sessionStorage.setItem('user', JSON.stringify(userData))

      return userData
    } catch (err) {
      const errorMsg = 'Failed to sign in - please try again'
      error.value = errorMsg
      console.error('Google sign-in error:', err)
      throw new Error(errorMsg)
    } finally {
      isLoading.value = false
    }
  }

  /**
   * Logout user
   * Clears state and storage, disables Google auto-select
   */
  const logout = () => {
    user.value = null
    error.value = null
    sessionStorage.removeItem('user')

    // Disable Google auto-select to show button on next visit
    if (window.google?.accounts?.id) {
      window.google.accounts.id.disableAutoSelect()
    }
  }

  /**
   * Clear error message
   */
  const clearError = () => {
    error.value = null
  }

  /**
   * Get user's first name (for display)
   */
  const getFirstName = () => {
    if (!user.value?.name) return ''
    return user.value.name.split(' ')[0]
  }

  /**
   * Check if user is authenticated
   */
  const isAuthenticated = () => {
    return user.value !== null && user.value.email
  }

  // Initialize on store creation
  initializeUser()

  return {
    // State
    user,
    isLoading,
    error,

    // Actions
    handleGoogleSignIn,
    logout,
    clearError,
    initializeUser,

    // Getters
    getFirstName,
    isAuthenticated,
  }
})
