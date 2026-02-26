<template>
  <Teleport to="body">
    <div class="auth-modal-overlay" @click.self="closeModal">
      <div class="auth-modal">
        <!-- Close Button -->
        <button class="close-btn" @click="closeModal" title="Close">
          <i class="fas fa-times"></i>
        </button>

        <!-- Modal Header -->
        <div class="modal-header">
          <h2>{{ t.signIn || 'Sign In' }}</h2>
          <p class="modal-subtitle">{{ t.signInDescription || 'Welcome back! Please sign in to your account' }}</p>
        </div>

        <!-- Form -->
        <form class="auth-form" @submit.prevent="handleSignIn">
          <!-- Email -->
          <div class="form-group">
            <label for="email">{{ t.email || 'Email Address' }}</label>
            <input
              id="email"
              v-model="formData.email"
              type="email"
              required
              :placeholder="t.enterEmail || 'Enter your email'"
              class="form-input"
            />
          </div>

          <!-- Password -->
          <div class="form-group">
            <label for="password">{{ t.password || 'Password' }}</label>
            <div class="password-wrapper">
              <input
                id="password"
                v-model="formData.password"
                :type="showPassword ? 'text' : 'password'"
                required
                :placeholder="t.enterPassword || 'Enter your password'"
                class="form-input"
              />
              <button
                type="button"
                class="toggle-password"
                @click="showPassword = !showPassword"
                :title="showPassword ? t.hidePassword : t.showPassword"
              >
                <i :class="showPassword ? 'fas fa-eye-slash' : 'fas fa-eye'"></i>
              </button>
            </div>
          </div>

          <!-- Remember Me -->
          <div class="form-checkbox">
            <input
              id="remember"
              v-model="formData.rememberMe"
              type="checkbox"
              class="checkbox-input"
            />
            <label for="remember">{{ t.rememberMe || 'Remember me' }}</label>
          </div>

          <!-- Error Message -->
          <div v-if="error" class="error-message">
            <i class="fas fa-exclamation-circle"></i>
            {{ error }}
          </div>

          <!-- Loading State -->
          <button
            type="submit"
            :disabled="isLoading"
            class="submit-btn"
          >
            <span v-if="!isLoading">{{ t.signIn || 'Sign In' }}</span>
            <span v-else class="loading-text">
              <i class="fas fa-spinner fa-spin"></i>
              {{ t.signingIn || 'Signing In...' }}
            </span>
          </button>
        </form>

        <!-- Divider -->
        <div class="divider">
          <span>{{ t.or || 'Or' }}</span>
        </div>

        <!-- Social Login -->
        <div class="social-login">
          <button class="social-btn google-btn" @click="handleSocialLogin('google')">
            <i class="fab fa-google"></i>
            {{ t.signInGoogle || 'Google' }}
          </button>
          <button class="social-btn facebook-btn" @click="handleSocialLogin('facebook')">
            <i class="fab fa-facebook"></i>
            {{ t.signInFacebook || 'Facebook' }}
          </button>
        </div>

        <!-- Footer -->
        <div class="modal-footer">
          <p>
            {{ t.noAccount || "Don't have an account?" }}
            <button type="button" class="link-btn" @click="goToSignUp">
              {{ t.signUpHere || 'Sign up here' }}
            </button>
          </p>
          <p class="forgot-password">
            <button type="button" class="link-btn" @click="handleForgotPassword">
              {{ t.forgotPassword || 'Forgot Password?' }}
            </button>
          </p>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, computed } from 'vue'
import { translations } from '../translations/index.js'
import { store } from '../store/index.js'

const currentLang = computed(() => store.currentLang)
const t = computed(() => translations[currentLang.value])

const emit = defineEmits(['close', 'success'])

const formData = ref({
  email: '',
  password: '',
  rememberMe: false
})

const showPassword = ref(false)
const isLoading = ref(false)
const error = ref('')

const closeModal = () => {
  emit('close')
}

const goToSignUp = () => {
  emit('close')
  // Emit event to parent to switch to sign up
  setTimeout(() => {
    emit('success', { switchTo: 'signup' })
  }, 100)
}

const handleSignIn = async () => {
  error.value = ''
  isLoading.value = true

  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500))

    // Mock authentication
    const userData = {
      user: {
        id: 'user_' + Math.random().toString(36).substr(2, 9),
        name: 'John Doe',
        email: formData.value.email,
        phone: '+250788123456',
        avatar: null,
        createdAt: new Date().toISOString()
      },
      token: 'token_' + Math.random().toString(36).substr(2, 20)
    }

    // Save to localStorage
    localStorage.setItem('user', JSON.stringify(userData.user))
    localStorage.setItem('token', userData.token)

    emit('success', userData)
  } catch (err) {
    error.value = err.message || t.value.signInError || 'An error occurred during sign in'
  } finally {
    isLoading.value = false
  }
}

const handleSocialLogin = (provider) => {
  console.log('Social login with:', provider)
  // TODO: Implement social login
  alert(t.value.socialLoginNotImplemented || 'Social login coming soon')
}

const handleForgotPassword = () => {
  console.log('Forgot password clicked')
  // TODO: Implement forgot password flow
  alert(t.value.forgotPasswordFeature || 'Password reset feature coming soon')
}
</script>

<style scoped>
.auth-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 16px;
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.auth-modal {
  background: var(--bg-primary);
  border-radius: 12px;
  width: 100%;
  max-width: 420px;
  padding: 32px;
  position: relative;
  animation: slideUp 0.3s ease;
  max-height: 90vh;
  overflow-y: auto;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(40px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Close Button */
.close-btn {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--text-secondary);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.close-btn:hover {
  background: var(--bg-secondary);
  color: var(--text-primary);
}

/* Modal Header */
.modal-header {
  margin-bottom: 24px;
  text-align: center;
}

.modal-header h2 {
  margin: 0 0 8px 0;
  font-size: 24px;
  font-weight: 700;
  color: var(--text-primary);
}

.modal-subtitle {
  margin: 0;
  font-size: 14px;
  color: var(--text-secondary);
  line-height: 1.5;
}

/* Form */
.auth-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 24px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-group label {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.form-input {
  padding: 10px 12px;
  border: 1px solid var(--border-color);
  border-radius: 6px;
  background: var(--bg-secondary);
  color: var(--text-primary);
  font-size: 14px;
  transition: all 0.2s;
}

.form-input:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: 0 0 0 3px rgba(46, 125, 50, 0.1);
}

.form-input::placeholder {
  color: var(--text-tertiary);
}

/* Password Wrapper */
.password-wrapper {
  position: relative;
  display: flex;
}

.password-wrapper .form-input {
  flex: 1;
  padding-right: 40px;
}

.toggle-password {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  width: 32px;
  height: 32px;
  border: none;
  background: transparent;
  color: var(--text-secondary);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.toggle-password:hover {
  color: var(--text-primary);
}

/* Checkbox */
.form-checkbox {
  display: flex;
  align-items: center;
  gap: 8px;
}

.checkbox-input {
  width: 18px;
  height: 18px;
  cursor: pointer;
  accent-color: var(--primary-color);
}

.form-checkbox label {
  margin: 0;
  font-size: 13px;
  color: var(--text-secondary);
  cursor: pointer;
  text-transform: none;
  letter-spacing: normal;
}

/* Error Message */
.error-message {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  background: #FFEBEE;
  border-left: 3px solid #D32F2F;
  border-radius: 4px;
  color: #D32F2F;
  font-size: 13px;
}

.error-message i {
  flex-shrink: 0;
}

/* Submit Button */
.submit-btn {
  width: 100%;
  padding: 12px 16px;
  background: linear-gradient(135deg, #2E7D32, #1B5E20);
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 44px;
}

.submit-btn:hover:not(:disabled) {
  background: linear-gradient(135deg, #1B5E20, #0E3818);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(46, 125, 50, 0.3);
}

.submit-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.loading-text {
  display: flex;
  align-items: center;
  gap: 8px;
}

/* Divider */
.divider {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 24px 0;
  color: var(--text-tertiary);
  font-size: 13px;
}

.divider::before,
.divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: var(--border-color);
}

/* Social Login */
.social-login {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 24px;
}

.social-btn {
  padding: 10px 12px;
  border: 1px solid var(--border-color);
  border-radius: 6px;
  background: var(--bg-secondary);
  color: var(--text-primary);
  cursor: pointer;
  font-size: 13px;
  font-weight: 500;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.social-btn:hover {
  background: var(--bg-primary);
  border-color: var(--primary-color);
  transform: translateY(-2px);
}

.social-btn i {
  font-size: 14px;
}

.google-btn:hover {
  border-color: #4285F4;
  color: #4285F4;
}

.facebook-btn:hover {
  border-color: #1877F2;
  color: #1877F2;
}

/* Modal Footer */
.modal-footer {
  text-align: center;
  border-top: 1px solid var(--border-color);
  padding-top: 16px;
}

.modal-footer p {
  margin: 0 0 12px 0;
  font-size: 13px;
  color: var(--text-secondary);
  line-height: 1.5;
}

.modal-footer p:last-child {
  margin-bottom: 0;
}

.link-btn {
  background: none;
  border: none;
  color: var(--primary-color);
  cursor: pointer;
  font-size: inherit;
  font-weight: 600;
  text-decoration: underline;
  transition: all 0.2s;
  padding: 0;
  display: inline;
}

.link-btn:hover {
  opacity: 0.7;
}

/* Mobile Responsive */
@media (max-width: 499px) {
  .auth-modal {
    padding: 24px;
    max-width: calc(100% - 32px);
  }

  .modal-header h2 {
    font-size: 20px;
  }

  .social-login {
    grid-template-columns: 1fr;
  }
}
</style>
