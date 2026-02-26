<template>
  <div class="user-profile-header">
    <!-- Logged In: Show Profile Picture + Name + Dropdown -->
    <div v-if="userStore.isAuthenticated()" class="profile-section">
      <!-- Profile Picture & Name -->
      <button
        class="profile-button"
        @click="toggleDropdown"
        :title="`Logged in as ${userStore.user.name}`"
      >
        <!-- Profile Picture -->
        <img
          v-if="userStore.user.picture"
          :src="userStore.user.picture"
          :alt="userStore.user.name"
          class="profile-picture"
        />
        <div v-else class="profile-picture-placeholder">
          <i class="fas fa-user"></i>
        </div>

        <!-- First Name / Account Label -->
        <span class="profile-name">
          {{ userStore.getFirstName() || 'Account' }}
        </span>

        <!-- Dropdown Arrow -->
        <i class="fas fa-chevron-down chevron" :class="{ rotated: dropdownOpen }"></i>
      </button>

      <!-- Dropdown Menu -->
      <Transition name="dropdown">
        <div v-if="dropdownOpen" class="dropdown-menu" @click.stop>
          <!-- Profile Info -->
          <div class="dropdown-header">
            <img
              v-if="userStore.user.picture"
              :src="userStore.user.picture"
              :alt="userStore.user.name"
              class="dropdown-avatar"
            />
            <div v-else class="dropdown-avatar-placeholder">
              <i class="fas fa-user"></i>
            </div>
            <div class="user-info">
              <p class="user-name">{{ userStore.user.name }}</p>
              <p class="user-email">{{ userStore.user.email }}</p>
            </div>
          </div>

          <!-- Divider -->
          <div class="dropdown-divider"></div>

          <!-- Menu Items -->
          <button class="dropdown-item" @click="handleViewProfile">
            <i class="fas fa-user-circle"></i>
            View Profile
          </button>
          <button class="dropdown-item" @click="handleMyBookings">
            <i class="fas fa-ticket-alt"></i>
            My Bookings
          </button>
          <button class="dropdown-item" @click="handleWallet">
            <i class="fas fa-wallet"></i>
            Wallet & Payment
          </button>
          <button class="dropdown-item" @click="handleSettings">
            <i class="fas fa-cog"></i>
            Settings
          </button>
          <button class="dropdown-item" @click="handleHelp">
            <i class="fas fa-question-circle"></i>
            Help & Support
          </button>

          <!-- Divider -->
          <div class="dropdown-divider"></div>

          <!-- Logout Button -->
          <button class="dropdown-item logout" @click="handleLogout">
            <i class="fas fa-sign-out-alt"></i>
            Logout
          </button>
        </div>
      </Transition>

      <!-- Backdrop to close dropdown -->
      <div
        v-if="dropdownOpen"
        class="dropdown-backdrop"
        @click="closeDropdown"
      ></div>
    </div>

    <!-- Logged Out: Show Sign In Button -->
    <div v-else class="signin-section">
      <button class="signin-button" @click="emit('click')">
        <i class="fas fa-sign-in-alt"></i>
        Sign In with Google
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../stores/user'

const router = useRouter()
const userStore = useUserStore()
const dropdownOpen = ref(false)

const emit = defineEmits(['click'])

/**
 * Toggle dropdown menu open/close
 */
const toggleDropdown = () => {
  dropdownOpen.value = !dropdownOpen.value
}

/**
 * Close dropdown menu
 */
const closeDropdown = () => {
  dropdownOpen.value = false
}

/**
 * View Profile - Navigate to profile page
 */
const handleViewProfile = () => {
  closeDropdown()
  router.push('/profile')
}

/**
 * My Bookings - View all user bookings
 */
const handleMyBookings = () => {
  closeDropdown()
  // Navigate to bookings/tickets page
  const bookings = JSON.parse(localStorage.getItem('userBookings') || '[]')
  if (bookings.length > 0) {
    router.push('/track')
  } else {
    alert('📋 No bookings yet. Start booking your next trip!')
  }
}

/**
 * Wallet & Payment - Manage wallet and payment methods
 */
const handleWallet = () => {
  closeDropdown()
  // Navigate to wallet/payment page
  const walletData = JSON.parse(localStorage.getItem('walletData') || '{"balance": 0}')
  router.push('/account')
}

/**
 * Settings - User preferences and settings
 */
const handleSettings = () => {
  closeDropdown()
  alert('⚙️ Settings Page Coming Soon!\n\nYou can customize:\n• Language & Timezone\n• Notifications\n• Privacy Settings\n• Account Security')
}

/**
 * Help & Support - Customer support
 */
const handleHelp = () => {
  closeDropdown()
  alert('📞 Help & Support\n\nContact our team:\n📧 support@onthego.rw\n📱 +250 788 123 456\n⏰ Mon-Fri: 8AM-6PM\n\nWe\'re here to help!')
}

/**
 * Handle logout
 * Clears user state and closes dropdown
 */
const handleLogout = () => {
  const confirmLogout = confirm('Are you sure you want to logout?')
  if (confirmLogout) {
    userStore.logout()
    closeDropdown()
    router.replace('/')
  }
}
</script>

<style scoped>
.user-profile-header {
  display: flex;
  align-items: center;
  height: 56px;
}

/* ===== Logged In: Profile Section ===== */
.profile-section {
  position: relative;
  display: flex;
  align-items: center;
}

.profile-button {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  background: transparent;
  border: 1px solid #e0e0e0;
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.profile-button:hover {
  border-color: #1677ff;
  background-color: #f5f9ff;
}

.profile-button:active {
  transform: scale(0.98);
}

/* Profile Picture */
.profile-picture,
.profile-picture-placeholder {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  object-fit: cover;
  background-color: #e8f4f8;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  color: #1677ff;
}

/* Chevron Icon */
.chevron {
  font-size: 12px;
  transition: transform 0.3s ease;
  margin-left: 4px;
}

.chevron.rotated {
  transform: rotate(180deg);
}

/* ===== Dropdown Menu ===== */
.dropdown-menu {
  position: absolute;
  top: 100%;
  right: 0;
  margin-top: 8px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
  z-index: 1000;
  min-width: 280px;
  overflow: hidden;
  animation: slideDown 0.2s ease-out;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.dropdown-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background-color: #f5f5f5;
}

.dropdown-avatar,
.dropdown-avatar-placeholder {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  object-fit: cover;
  background-color: #e8f4f8;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  color: #1677ff;
  flex-shrink: 0;
}

.user-info {
  flex: 1;
  min-width: 0;
}

.user-name {
  font-size: 14px;
  font-weight: 600;
  color: #333;
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.user-email {
  font-size: 12px;
  color: #666;
  margin: 4px 0 0 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.dropdown-divider {
  height: 1px;
  background-color: #e8e8e8;
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 12px 16px;
  background: transparent;
  border: none;
  cursor: pointer;
  font-size: 14px;
  color: #333;
  text-align: left;
  transition: background-color 0.2s ease;
}

.dropdown-item:hover {
  background-color: #f5f5f5;
}

.dropdown-item.logout {
  color: #f44336;
}

.dropdown-item.logout:hover {
  background-color: #fee;
}

.dropdown-item i {
  font-size: 16px;
  width: 16px;
}

/* Backdrop to close dropdown */
.dropdown-backdrop {
  position: fixed;
  inset: 0;
  z-index: 999;
}

/* ===== Logged Out: Sign In Section ===== */
.signin-section {
  display: flex;
  align-items: center;
}

.signin-button {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: linear-gradient(135deg, #1677ff 0%, #1677ff 100%);
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.2s ease;
}

.signin-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(22, 119, 255, 0.3);
}

.signin-button:active {
  transform: translateY(0);
}

/* ===== Transitions ===== */
.dropdown-enter-active,
.dropdown-leave-active {
  transition: all 0.2s ease;
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

/* ===== Responsive ===== */
@media (max-width: 640px) {
  .profile-button {
    padding: 6px 8px;
  }

  .profile-name {
    display: none;
  }

  .chevron {
    display: none;
  }

  .dropdown-menu {
    right: -8px;
    left: auto;
  }

  .signin-button span {
    display: none;
  }
}
</style>
