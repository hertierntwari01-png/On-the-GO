<template>
  <div class="google-signin-wrapper">
    <!-- Error: Missing Client ID -->
    <div v-if="!hasValidClientId" class="config-error">
      <i class="fas fa-exclamation-triangle"></i>
      <div>
        <p><strong>⚠️ Google Client ID Not Configured</strong></p>
        <p>Please update your Client ID in GoogleSignInButton.vue</p>
        <a href="https://console.cloud.google.com" target="_blank" class="setup-link">
          Get it from Google Cloud Console →
        </a>
      </div>
    </div>

    <!-- Google Sign-In Button Container -->
    <div
      v-else
      ref="googleButtonContainer"
      class="google-button-container"
    ></div>

    <!-- Error Toast -->
    <Transition name="fade">
      <div v-if="userStore.error && hasValidClientId" class="error-toast">
        <i class="fas fa-exclamation-circle"></i>
        {{ userStore.error }}
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, computed } from 'vue'
import { useUserStore } from '../stores/user'

const userStore = useUserStore()
const googleButtonContainer = ref(null)

// Replace 'YOUR_GOOGLE_CLIENT_ID' with your actual Google Client ID from console.cloud.google.com
// const GOOGLE_CLIENT_ID = 'YOUR_GOOGLE_CLIENT_ID'
const GOOGLE_CLIENT_ID = '1056862456902-r7v5sdp6h4re57tr3d3mafbuf63v9ec8.apps.googleusercontent.com'

// Check if client ID is configured
const hasValidClientId = computed(() => {
  return GOOGLE_CLIENT_ID && GOOGLE_CLIENT_ID !== 'YOUR_GOOGLE_CLIENT_ID'
})

/**
 * Handle Google Sign-In callback
 * Called when user successfully signs in with Google
 */
const handleCredentialResponse = (response) => {
  if (!response.credential) {
    userStore.error = 'Failed to get credentials from Google'
    return
  }

  try {
    // Pass the JWT to the store for decoding
    const userData = userStore.handleGoogleSignIn(response.credential)
    
    // Emit success event for parent component
    emit('signin-success', userData)
  } catch (err) {
    console.error('Sign-in error:', err)
  }
}

/**
 * Initialize Google Sign-In button only after Google script loads
 */
const initializeGoogleButton = () => {
  // Check if client ID is configured first
  if (!hasValidClientId.value) {
    return
  }

  // Wait for Google script to load
  if (!window.google?.accounts?.id) {
    // Google script not loaded yet, retry
    setTimeout(initializeGoogleButton, 100)
    return
  }

  // Initialize Google Sign-In
  window.google.accounts.id.initialize({
    client_id: GOOGLE_CLIENT_ID,
    callback: handleCredentialResponse,
    auto_select: false, // Don't auto-select if user was previously signed in
    cancel_on_tap_outside: true,
  })

  // Render the button in the container
  if (googleButtonContainer.value) {
    window.google.accounts.id.renderButton(
      googleButtonContainer.value,
      {
        theme: 'outline', // 'outline' or 'filled_blue' or 'filled_black'
        size: 'large',    // 'large', 'medium', 'small'
        text: 'continue_with', // 'signin_with', 'signup_with', 'continue_with'
        locale: 'en',     // or 'fr', 'es', etc.
      }
    )
  }
}

/**
 * Clear error message on interaction
 */
const clearErrorOnClick = () => {
  userStore.clearError()
}

// Mount: Initialize Google button when component loads
onMounted(() => {
  initializeGoogleButton()
})

// Define emits for parent component
const emit = defineEmits(['signin-success'])

// Re-initialize button if error is cleared
watch(
  () => userStore.error,
  (newError) => {
    if (!newError && googleButtonContainer.value) {
      // Optionally re-render button when error is cleared
    }
  }
)
</script>

<style scoped>
.google-signin-wrapper {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.google-button-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 44px;
}

/* Google Button Container Styling */
:deep(.g_id_signin div[data-text="continue_with"]) {
  width: 100%;
}

:deep(.g_id_signin iframe) {
  margin: 0 auto;
}

/* Configuration Error Message */
.config-error {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  padding: 16px;
  background-color: #fffbf0;
  border-left: 4px solid #ff9c6e;
  border-radius: 6px;
  color: #ad6800;
  font-size: 13px;
  line-height: 1.5;
}

.config-error i {
  font-size: 18px;
  margin-top: 2px;
  flex-shrink: 0;
}

.config-error p {
  margin: 0;
  padding: 0;
}

.config-error p:first-child {
  font-weight: 600;
  font-size: 14px;
}

.setup-link {
  color: #ff9c6e;
  text-decoration: underline;
  font-weight: 500;
  transition: color 0.2s;
}

.setup-link:hover {
  color: #d48806;
}

/* Error Toast Notification */
.error-toast {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  background-color: #fee;
  border-left: 4px solid #f44336;
  border-radius: 6px;
  color: #d32f2f;
  font-size: 14px;
  font-weight: 500;
  animation: slideIn 0.3s ease-out;
}

.error-toast i {
  font-size: 16px;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* Responsive: Stack buttons on small screens */
@media (max-width: 640px) {
  .google-button-container {
    width: 100%;
  }
}
</style>
