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
          <h2>{{ t.signUp || 'Sign Up' }}</h2>
          <p class="modal-subtitle">{{ t.signUpDescription || 'Create an account to get started' }}</p>
        </div>

        <!-- Form -->
        <form class="auth-form" @submit.prevent="handleSignUp">
          <!-- Full Name -->
          <div class="form-group">
            <label for="fullname">{{ t.fullName || 'Full Name' }}</label>
            <input
              id="fullname"
              v-model="formData.fullName"
              type="text"
              required
              :placeholder="t.enterFullName || 'Enter your full name'"
              class="form-input"
            />
          </div>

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

          <!-- Phone Number -->
          <div class="form-group">
            <label for="phone">{{ t.phoneNumber || 'Phone Number' }}</label>
            <input
              id="phone"
              v-model="formData.phone"
              type="tel"
              :placeholder="t.enterPhone || 'Enter your phone number'"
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
            <p class="password-hint" v-if="formData.password.length > 0">
              <i :class="['fas', passwordStrength.score >= 1 ? 'fa-check' : 'fa-times']"></i>
              {{ passwordStrength.text }}
            </p>
          </div>

          <!-- Confirm Password -->
          <div class="form-group">
            <label for="confirm">{{ t.confirmPassword || 'Confirm Password' }}</label>
            <input
              id="confirm"
              v-model="formData.confirmPassword"
              type="password"
              required
              :placeholder="t.confirmPasswordPlaceholder || 'Confirm your password'"
              class="form-input"
            />
          </div>

          <!-- Terms & Conditions -->
          <div class="form-checkbox">
            <input
              id="terms"
              v-model="formData.agreeTerms"
              type="checkbox"
              class="checkbox-input"
              required
            />
            <label for="terms">
              {{ t.agreeToTerms || 'I agree to the' }}
              <button type="button" class="link-btn" @click="handleTerms">
                {{ t.termsAndConditions || 'Terms and Conditions' }}
              </button>
            </label>
          </div>

          <!-- Error Message -->
          <div v-if="error" class="error-message">
            <i class="fas fa-exclamation-circle"></i>
            {{ error }}
          </div>

          <!-- Success Message -->
          <div v-if="success" class="success-message">
            <i class="fas fa-check-circle"></i>
            {{ success }}
          </div>

          <!-- Loading State -->
          <button
            type="submit"
            :disabled="isLoading || !formData.agreeTerms || formData.password !== formData.confirmPassword"
            class="submit-btn"
          >
            <span v-if="!isLoading">{{ t.signUp || 'Sign Up' }}</span>
            <span v-else class="loading-text">
              <i class="fas fa-spinner fa-spin"></i>
              {{ t.signingUp || 'Creating Account...' }}
            </span>
          </button>
        </form>

        <!-- Divider -->
        <div class="divider">
          <span>{{ t.or || 'Or' }}</span>
        </div>

        <!-- Social Login -->
        <div class="social-login">
          <button class="social-btn google-btn" @click="handleSocialSignUp('google')">
            <i class="fab fa-google"></i>
            {{ t.signUpGoogle || 'Google' }}
          </button>
          <button class="social-btn facebook-btn" @click="handleSocialSignUp('facebook')">
            <i class="fab fa-facebook"></i>
            {{ t.signUpFacebook || 'Facebook' }}
          </button>
        </div>

        <!-- Footer -->
        <div class="modal-footer">
          <p>
            {{ t.haveAccount || 'Already have an account?' }}
            <button type="button" class="link-btn" @click="goToSignIn">
              {{ t.signInHere || 'Sign in here' }}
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
  fullName: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: '',
  agreeTerms: false
})

const showPassword = ref(false)
const isLoading = ref(false)
const error = ref('')
const success = ref('')

const passwordStrength = computed(() => {
  const pwd = formData.value.password
  if (!pwd) return { score: 0, text: '' }
  
  let score = 0
  if (pwd.length >= 8) score++
  if (/[a-z]/.test(pwd) && /[A-Z]/.test(pwd)) score++
  if (/\d/.test(pwd)) score++
  if (/[^a-zA-Z\d]/.test(pwd)) score++
  
  const levels = ['Weak', 'Fair', 'Good', 'Strong', 'Very Strong']
  return { score, text: levels[score] || 'Weak' }
})

const closeModal = () => {
  emit('close')
}

const goToSignIn = () => {
  emit('close')
  // Emit event to parent to switch to sign in
  setTimeout(() => {
    emit('success', { switchTo: 'signin' })
  }, 100)
}

const handleSignUp = async () => {
  error.value = ''
  success.value = ''
  isLoading.value = true

  // Validation
  if (formData.value.password !== formData.value.confirmPassword) {
    error.value = t.value.passwordMismatch || 'Passwords do not match'
    isLoading.value = false
    return
  }

  if (passwordStrength.value.score < 2) {
    error.value = t.value.passwordWeak || 'Password is too weak. Use at least 8 characters with uppercase, lowercase, and numbers'
    isLoading.value = false
    return
  }

  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000))

    // Mock registration
    const userData = {
      user: {
        id: 'user_' + Math.random().toString(36).substr(2, 9),
        name: formData.value.fullName,
        email: formData.value.email,
        phone: formData.value.phone,
        avatar: null,
        createdAt: new Date().toISOString()
      },
      token: 'token_' + Math.random().toString(36).substr(2, 20)
    }

    // Save to localStorage
    localStorage.setItem('user', JSON.stringify(userData.user))
    localStorage.setItem('token', userData.token)

    success.value = t.value.accountCreated || 'Account created successfully!'
    
    setTimeout(() => {
      emit('success', userData)
    }, 1000)
  } catch (err) {
    error.value = err.message || t.value.signUpError || 'An error occurred during sign up'
  } finally {
    isLoading.value = false
  }
}

const handleSocialSignUp = (provider) => {
  console.log('Social sign up with:', provider)
  // TODO: Implement social sign up
  alert(t.value.socialSignUpNotImplemented || 'Social sign up coming soon')
}

const handleTerms = () => {
  console.log('Terms clicked')
  // TODO: Show terms modal
  alert(t.value.termsFeature || 'Terms and Conditions coming soon')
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

/* Password Hint */
.password-hint {
  margin: 4px 0 0 0;
  font-size: 12px;
  display: flex;
  align-items: center;
  gap: 4px;
}

.password-hint i {
  font-size: 10px;
}

.password-hint i.fa-check {
  color: #2E7D32;
}

.password-hint i.fa-times {
  color: #D32F2F;
}

/* Checkbox */
.form-checkbox {
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.checkbox-input {
  width: 18px;
  height: 18px;
  cursor: pointer;
  accent-color: var(--primary-color);
  margin-top: 2px;
  flex-shrink: 0;
}

.form-checkbox label {
  margin: 0;
  font-size: 13px;
  color: var(--text-secondary);
  cursor: pointer;
  text-transform: none;
  letter-spacing: normal;
  line-height: 1.4;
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

/* Success Message */
.success-message {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  background: #E8F5E9;
  border-left: 3px solid #2E7D32;
  border-radius: 4px;
  color: #2E7D32;
  font-size: 13px;
}

.success-message i {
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
  opacity: 0.5;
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
  margin: 0;
  font-size: 13px;
  color: var(--text-secondary);
  line-height: 1.5;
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
