<template>
  <div class="profile-menu">
    <!-- Profile Button -->
    <button 
      :class="['profile-btn', { active: showMenu }]"
      @click="toggleMenu"
      :title="user ? user.name : t.account"
    >
      <div class="profile-avatar">
        <i v-if="!user" class="fas fa-user"></i>
        <span v-else class="avatar-initials">{{ getUserInitials }}</span>
      </div>
      <i class="fas fa-chevron-down dropdown-icon"></i>
    </button>

    <!-- Menu Dropdown -->
    <Teleport to="body">
      <div v-if="showMenu" class="menu-overlay" @click="closeMenu"></div>
    </Teleport>

    <div v-if="showMenu" class="menu-dropdown">
      <!-- Logged In User Menu -->
      <div v-if="user" class="user-section">
        <div class="user-header">
          <div class="user-avatar">
            <span class="avatar-initials">{{ getUserInitials }}</span>
          </div>
          <div class="user-info">
            <p class="user-name">{{ user.name }}</p>
            <p class="user-email">{{ user.email }}</p>
          </div>
        </div>

        <div class="menu-divider"></div>

        <div class="menu-items">
          <button class="menu-item" @click="handleMenuClick('profile')">
            <i class="fas fa-user-circle"></i>
            <span>{{ t.myProfile || 'My Profile' }}</span>
          </button>
          <button class="menu-item" @click="handleMenuClick('wallet')">
            <i class="fas fa-wallet"></i>
            <span>{{ t.myWallet || 'My Wallet' }}</span>
          </button>
          <button class="menu-item" @click="handleMenuClick('history')">
            <i class="fas fa-history"></i>
            <span>{{ t.bookingHistory || 'Booking History' }}</span>
          </button>
          <button class="menu-item" @click="handleMenuClick('settings')">
            <i class="fas fa-cog"></i>
            <span>{{ t.settings || 'Settings' }}</span>
          </button>
        </div>

        <div class="menu-divider"></div>

        <div class="menu-items">
          <button class="menu-item logout-item" @click="handleMenuClick('logout')">
            <i class="fas fa-sign-out-alt"></i>
            <span>{{ t.logout || 'Logout' }}</span>
          </button>
        </div>
      </div>

      <!-- Guest Menu -->
      <div v-else class="guest-section">
        <div class="guest-welcome">
          <i class="fas fa-smile"></i>
          <h3>{{ t.welcome || 'Welcome' }}</h3>
          <p>{{ t.signInOrCreate || 'Sign in or create an account to get started' }}</p>
        </div>

        <div class="menu-divider"></div>

        <div class="menu-items">
          <button class="menu-item signin-item" @click="handleMenuClick('signin')">
            <i class="fas fa-sign-in-alt"></i>
            <span>{{ t.signIn || 'Sign In' }}</span>
          </button>
          <button class="menu-item signup-item" @click="handleMenuClick('signup')">
            <i class="fas fa-user-plus"></i>
            <span>{{ t.signUp || 'Sign Up' }}</span>
          </button>
        </div>
      </div>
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
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { store } from '../store/index.js'
import { translations } from '../translations/index.js'
import SignInModal from './SignInModal.vue'
import SignUpModal from './SignUpModal.vue'

const router = useRouter()
const currentLang = computed(() => store.currentLang)
const t = computed(() => translations[currentLang.value])
const user = computed(() => store.user)

const showMenu = ref(false)
const showSignIn = ref(false)
const showSignUp = ref(false)

const getUserInitials = computed(() => {
  if (!user.value) return ''
  const names = user.value.name.split(' ')
  return names.map(n => n[0]).join('').toUpperCase()
})

const toggleMenu = () => {
  showMenu.value = !showMenu.value
}

const closeMenu = () => {
  showMenu.value = false
}

const handleMenuClick = (action) => {
  closeMenu()
  
  switch (action) {
    case 'signin':
      showSignIn.value = true
      break
    case 'signup':
      showSignUp.value = true
      break
    case 'logout':
      handleLogout()
      break
    case 'profile':
    case 'wallet':
    case 'history':
    case 'settings':
      router.push('/account')
      break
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
  closeMenu()
}
</script>

<style scoped>
.profile-menu {
  position: relative;
}

/* Profile Button */
.profile-btn {
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s ease;
  color: var(--text-primary);
}

.profile-btn:hover {
  background: var(--bg-secondary);
  border-color: var(--border-color);
}

.profile-btn.active {
  background: var(--bg-secondary);
  border-color: var(--primary-color);
}

.profile-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: linear-gradient(135deg, #2E7D32, #1B5E20);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 16px;
  font-weight: 600;
  flex-shrink: 0;
}

.dropdown-icon {
  font-size: 12px;
  transition: transform 0.3s ease;
}

.profile-btn.active .dropdown-icon {
  transform: rotate(180deg);
}

/* Menu Overlay */
.menu-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 99;
}

/* Menu Dropdown */
.menu-dropdown {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  width: 320px;
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  z-index: 100;
  animation: slideDown 0.3s ease;
  max-height: 90vh;
  overflow-y: auto;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* User Section */
.user-section,
.guest-section {
  padding: 12px;
}

.user-header {
  display: flex;
  gap: 12px;
  align-items: center;
  padding: 12px;
  background: var(--bg-secondary);
  border-radius: 6px;
  margin-bottom: 12px;
}

.user-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, #2E7D32, #1B5E20);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 600;
  flex-shrink: 0;
}

.user-info {
  flex: 1;
  min-width: 0;
}

.user-name {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
}

.user-email {
  margin: 2px 0 0 0;
  font-size: 12px;
  color: var(--text-secondary);
  word-break: break-all;
}

/* Guest Welcome */
.guest-welcome {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 20px 12px;
  text-align: center;
}

.guest-welcome i {
  font-size: 40px;
  color: #2E7D32;
}

.guest-welcome h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
}

.guest-welcome p {
  margin: 0;
  font-size: 13px;
  color: var(--text-secondary);
}

/* Menu Divider */
.menu-divider {
  height: 1px;
  background: var(--border-color);
  margin: 8px 0;
}

/* Menu Items */
.menu-items {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.menu-item {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 10px 12px;
  background: transparent;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  color: var(--text-primary);
  text-align: left;
  transition: all 0.2s ease;
}

.menu-item:hover {
  background: var(--bg-secondary);
  color: var(--primary-color);
}

.menu-item i {
  width: 18px;
  text-align: center;
  font-size: 14px;
}

.menu-item span {
  flex: 1;
}

.logout-item {
  color: #D32F2F;
}

.logout-item:hover {
  background: #FFEBEE;
}

.signin-item {
  background: linear-gradient(135deg, #E8F5E9, #F1F8E9);
  color: #2E7D32;
  border: 1px solid #C8E6C9;
  margin-bottom: 8px;
}

.signin-item:hover {
  background: linear-gradient(135deg, #C8E6C9, #AED581);
}

.signup-item {
  background: linear-gradient(135deg, #2E7D32, #1B5E20);
  color: white;
  font-weight: 600;
}

.signup-item:hover {
  background: linear-gradient(135deg, #1B5E20, #0E3818);
}

/* Scrollbar */
.menu-dropdown::-webkit-scrollbar {
  width: 6px;
}

.menu-dropdown::-webkit-scrollbar-track {
  background: transparent;
}

.menu-dropdown::-webkit-scrollbar-thumb {
  background: var(--border-color);
  border-radius: 3px;
}

.menu-dropdown::-webkit-scrollbar-thumb:hover {
  background: #999;
}

/* Dark Mode */
:global(.dark-mode) .profile-avatar,
:global(.dark-mode) .user-avatar {
  background: linear-gradient(135deg, #2E7D32, #1B5E20);
}

/* Mobile Responsive */
@media (max-width: 499px) {
  .menu-dropdown {
    position: fixed;
    top: auto;
    bottom: 0;
    right: 0;
    left: 0;
    width: 100%;
    border-radius: 12px 12px 0 0;
    max-height: 70vh;
  }

  @keyframes slideDown {
    from {
      opacity: 0;
      transform: translateY(100px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
}
</style>
