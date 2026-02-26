<template>
  <div class="profile-page">
    <!-- Header -->
    <div class="profile-header">
      <button class="back-btn" @click="goBack">
        <i class="fas fa-arrow-left"></i>
      </button>
      <h1>{{ t.profile || 'Profile' }}</h1>
      <div class="spacer"></div>
    </div>

    <!-- Logged In User Profile -->
    <div v-if="user" class="profile-content">
      <!-- User Card -->
      <div class="user-card">
        <div class="user-avatar-large">
          <span class="avatar-initials">{{ getUserInitials }}</span>
        </div>
        <div class="user-details">
          <h2>{{ user.name }}</h2>
          <p class="email">{{ user.email }}</p>
          <p class="member-since">{{ t.memberSince || 'Member since' }}: {{ formatDate(user.createdAt) }}</p>
        </div>
      </div>

      <!-- Menu Options -->
      <div class="menu-options">
        <div class="menu-option" @click="navigateTo('account')">
          <div class="option-icon">
            <i class="fas fa-user-circle"></i>
          </div>
          <div class="option-content">
            <h3>{{ t.myProfile || 'My Profile' }}</h3>
            <p>{{ t.viewEditProfile || 'View and edit your profile' }}</p>
          </div>
          <i class="fas fa-chevron-right"></i>
        </div>

        <div class="menu-option" @click="navigateTo('account')">
          <div class="option-icon">
            <i class="fas fa-wallet"></i>
          </div>
          <div class="option-content">
            <h3>{{ t.myWallet || 'My Wallet' }}</h3>
            <p>{{ t.walletBalance || 'Wallet Balance' }}: {{ user.walletBalance }} RWF</p>
          </div>
          <i class="fas fa-chevron-right"></i>
        </div>

        <div class="menu-option" @click="navigateTo('account')">
          <div class="option-icon">
            <i class="fas fa-history"></i>
          </div>
          <div class="option-content">
            <h3>{{ t.bookingHistory || 'Booking History' }}</h3>
            <p>{{ t.viewYourBookings || 'View your past bookings' }}</p>
          </div>
          <i class="fas fa-chevron-right"></i>
        </div>

        <div class="menu-option" @click="navigateTo('account')">
          <div class="option-icon">
            <i class="fas fa-cog"></i>
          </div>
          <div class="option-content">
            <h3>{{ t.settings || 'Settings' }}</h3>
            <p>{{ t.manageSettings || 'Manage your preferences' }}</p>
          </div>
          <i class="fas fa-chevron-right"></i>
        </div>
      </div>

      <!-- Danger Zone -->
      <div class="danger-zone">
        <button class="logout-button" @click="handleLogout">
          <i class="fas fa-sign-out-alt"></i>
          {{ t.logout || 'Logout' }}
        </button>
      </div>
    </div>

    <!-- Guest View -->
    <div v-else class="guest-view">
      <div class="guest-icon">
        <i class="fas fa-user-circle"></i>
      </div>
      <h2>{{ t.notLoggedIn || 'Not Logged In' }}</h2>
      <p>{{ t.signInOrCreateToAccess || 'Sign in or create an account to access your profile' }}</p>
      
      <div class="guest-actions">
        <button class="signin-btn" @click="showSignIn = true">
          <i class="fas fa-sign-in-alt"></i>
          {{ t.signIn || 'Sign In' }}
        </button>
        <button class="signup-btn" @click="showSignUp = true">
          <i class="fas fa-user-plus"></i>
          {{ t.signUp || 'Sign Up' }}
        </button>
      </div>

      <!-- Auth Modals -->
      <SignInModal 
        v-if="showSignIn" 
        @close="showSignIn = false"
        @success="handleAuthSuccess"
      />
      <SignUpModal 
        v-if="showSignUp" 
        @close="showSignUp = false"
        @success="handleAuthSuccess"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { store } from '../store/index.js'
import { translations } from '../translations/index.js'
import SignInModal from '../components/SignInModal.vue'
import SignUpModal from '../components/SignUpModal.vue'

const router = useRouter()
const showSignIn = ref(false)
const showSignUp = ref(false)

const currentLang = computed(() => store.currentLang)
const t = computed(() => translations[currentLang.value])
const user = computed(() => store.user)

const getUserInitials = computed(() => {
  if (!user.value) return 'U'
  const names = user.value.name.split(' ')
  return names.map(n => n[0]).join('').toUpperCase()
})

const formatDate = (date) => {
  if (!date) return ''
  const d = new Date(date)
  return d.toLocaleDateString(currentLang.value === 'en' ? 'en-US' : 'fr-FR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

const goBack = () => {
  router.back()
}

const navigateTo = (path) => {
  if (path === 'account') {
    router.push('/account')
  }
}

const handleLogout = () => {
  store.user = null
  store.token = null
  localStorage.removeItem('user')
  localStorage.removeItem('token')
  router.push('/')
}

const handleAuthSuccess = (userData) => {
  store.user = userData.user
  store.token = userData.token
  showSignIn.value = false
  showSignUp.value = false
}
</script>

<style scoped>
.profile-page {
  min-height: 100vh;
  background: var(--bg-primary);
  padding-bottom: 20px;
}

/* Header */
.profile-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 16px 20px;
  border-bottom: 1px solid var(--border-color);
  background: var(--bg-primary);
  position: sticky;
  top: 0;
  z-index: 10;
}

.profile-header h1 {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  color: var(--text-primary);
  flex: 1;
  text-align: center;
}

.back-btn {
  padding: 8px 12px;
  background: transparent;
  border: 1px solid var(--border-color);
  border-radius: 6px;
  cursor: pointer;
  color: var(--text-primary);
  font-size: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.back-btn:hover {
  background: var(--bg-secondary);
  border-color: var(--primary-color);
  color: var(--primary-color);
}

.spacer {
  width: 40px;
}

/* Profile Content */
.profile-content {
  padding: 20px 16px;
  max-width: 600px;
  margin: 0 auto;
}

/* User Card */
.user-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 24px 20px;
  background: var(--bg-secondary);
  border-radius: 12px;
  margin-bottom: 24px;
  text-align: center;
}

.user-avatar-large {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: linear-gradient(135deg, #2E7D32, #1B5E20);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 32px;
  font-weight: 700;
}

.user-details h2 {
  margin: 0 0 8px 0;
  font-size: 20px;
  font-weight: 700;
  color: var(--text-primary);
}

.user-details .email {
  margin: 0 0 4px 0;
  font-size: 14px;
  color: var(--text-secondary);
  word-break: break-all;
}

.user-details .member-since {
  margin: 0;
  font-size: 12px;
  color: var(--text-secondary);
}

/* Menu Options */
.menu-options {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 24px;
}

.menu-option {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px 16px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.menu-option:hover {
  background: linear-gradient(135deg, rgba(46, 125, 50, 0.05), rgba(27, 94, 32, 0.05));
  border-color: var(--primary-color);
  transform: translateX(4px);
}

.option-icon {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  background: linear-gradient(135deg, #E8F5E9, #F1F8E9);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #2E7D32;
  font-size: 18px;
  flex-shrink: 0;
}

.option-content {
  flex: 1;
  text-align: left;
}

.option-content h3 {
  margin: 0 0 4px 0;
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
}

.option-content p {
  margin: 0;
  font-size: 12px;
  color: var(--text-secondary);
}

.menu-option i:last-child {
  color: var(--text-secondary);
  font-size: 16px;
  transition: transform 0.2s ease;
}

.menu-option:hover i:last-child {
  transform: translateX(4px);
  color: var(--primary-color);
}

/* Danger Zone */
.danger-zone {
  padding: 16px 16px;
  text-align: center;
}

.logout-button {
  width: 100%;
  padding: 14px 20px;
  background: #FFEBEE;
  border: 1px solid #FFCDD2;
  border-radius: 8px;
  cursor: pointer;
  font-size: 15px;
  font-weight: 600;
  color: #D32F2F;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.2s ease;
}

.logout-button:hover {
  background: #F48482;
  border-color: #D32F2F;
  color: white;
}

/* Guest View */
.guest-view {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 40px 20px;
  text-align: center;
  min-height: 50vh;
}

.guest-icon {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: var(--bg-secondary);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40px;
  color: #2E7D32;
}

.guest-view h2 {
  margin: 0 0 8px 0;
  font-size: 20px;
  font-weight: 700;
  color: var(--text-primary);
}

.guest-view p {
  margin: 0 0 24px 0;
  font-size: 14px;
  color: var(--text-secondary);
  max-width: 300px;
}

/* Guest Actions */
.guest-actions {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  max-width: 300px;
}

.signin-btn,
.signup-btn {
  padding: 14px 20px;
  border-radius: 8px;
  border: none;
  cursor: pointer;
  font-size: 15px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.2s ease;
}

.signin-btn {
  background: linear-gradient(135deg, #E8F5E9, #F1F8E9);
  color: #2E7D32;
  border: 1px solid #C8E6C9;
}

.signin-btn:hover {
  background: linear-gradient(135deg, #C8E6C9, #AED581);
  transform: translateY(-2px);
}

.signup-btn {
  background: linear-gradient(135deg, #2E7D32, #1B5E20);
  color: white;
}

.signup-btn:hover {
  background: linear-gradient(135deg, #1B5E20, #0E3818);
  transform: translateY(-2px);
}

/* Mobile Responsive */
@media (max-width: 499px) {
  .profile-page {
    padding-bottom: 80px;
  }

  .profile-header {
    padding: 12px 16px;
  }

  .profile-header h1 {
    font-size: 20px;
  }

  .profile-content {
    padding: 16px 12px;
  }

  .user-card {
    padding: 16px 16px;
    margin-bottom: 16px;
  }

  .user-avatar-large {
    width: 70px;
    height: 70px;
    font-size: 28px;
  }

  .user-details h2 {
    font-size: 18px;
  }

  .menu-options {
    gap: 8px;
    margin-bottom: 16px;
  }

  .menu-option {
    padding: 12px 12px;
  }

  .option-icon {
    width: 36px;
    height: 36px;
    font-size: 16px;
  }

  .option-content h3 {
    font-size: 14px;
  }

  .option-content p {
    font-size: 11px;
  }
}

/* Dark Mode */
:global(.dark-mode) .user-avatar-large,
:global(.dark-mode) .option-icon,
:global(.dark-mode) .guest-icon {
  background: linear-gradient(135deg, #2E7D32, #1B5E20);
}

:global(.dark-mode) .signin-btn {
  background: rgba(46, 125, 50, 0.15);
  color: #66BB6A;
}

:global(.dark-mode) .signup-btn {
  background: linear-gradient(135deg, #2E7D32, #1B5E20);
}
</style>
