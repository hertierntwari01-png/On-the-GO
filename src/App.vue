<template>
  <div class="app-layout" :class="{ 'dark-mode': darkMode }">
    <!-- Show Auth Gate if not logged in -->
    <div v-if="!isAuthenticated" class="auth-gate-container">
      <RouterView />
    </div>

    <!-- Show app if logged in -->
    <div v-else class="app-main">
      <!-- Global Header with User Profile -->
      <header class="app-header">
        <div class="header-content">
          <div class="header-title">
            <h1>On The Go</h1>
          </div>
          <div class="header-profile">
            <UserProfileHeader @click="handleProfileClick" />
          </div>
        </div>
      </header>
      
      <!-- Desktop Sidebar / Mobile Bottom Nav -->
      <BottomNav />
      
      <!-- Location Tracker Modal -->
      <LocationTracker />
      
      <!-- Main Content -->
      <main class="main-content" :class="{ collapsed: !sidebarOpen }">
        <div class="content-wrapper">
          <RouterView />
        </div>
      </main>
    </div>
  </div>
</template>

<script setup>
import { computed, watch } from 'vue'
import { RouterView } from 'vue-router'
import BottomNav from './components/BottomNav.vue'
import LocationTracker from './components/LocationTracker.vue'
import UserProfileHeader from './components/UserProfileHeader.vue'
import { store } from './store/index.js'

const sidebarOpen = computed(() => store.sidebarOpen)
const darkMode = computed(() => store.darkMode)
const isAuthenticated = computed(() => store.token && store.user)

/**
 * Handle profile header click
 * Can be extended for navigation to profile page
 */
const handleProfileClick = () => {
  // Placeholder for additional profile actions
}

// Apply dark mode to html element and watch for changes
const applyDarkMode = (isDark) => {
  if (isDark) {
    document.documentElement.classList.add('dark-mode')
  } else {
    document.documentElement.classList.remove('dark-mode')
  }
}

// Watch for dark mode changes
watch(darkMode, (newVal) => {
  applyDarkMode(newVal)
}, { immediate: true })

// Also apply on mount in case it's already set
applyDarkMode(darkMode.value)
</script>

<style>
/* Global Styles */
@import url('https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css');

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
  background: var(--bg-secondary);
  color: var(--text-primary);
  min-height: 100vh;
  transition: background-color 0.3s ease, color 0.3s ease;
}

#app {
  min-height: 100vh;
}

<!-- App Layout -->
.app-layout {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: var(--bg-secondary);
  transition: background-color 0.3s ease;
}

.auth-gate-container {
  width: 100%;
  min-height: 100vh;
}

.app-main {
  display: flex;
  flex-direction: column;
  width: 100%;
  min-height: 100vh;
}

/* Header Styles */
.app-header {
  position: sticky;
  top: 0;
  z-index: 100;
  background: white;
  border-bottom: 1px solid #e8e8e8;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  padding: 0;
  min-height: 56px;
}

.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  height: 56px;
  max-width: 100%;
}

.header-title h1 {
  font-size: 20px;
  font-weight: 700;
  color: #1677ff;
  margin: 0;
}

.header-profile {
  display: flex;
  align-items: center;
}

/* Main Content Layout */
.main-content {
  flex: 1;
  min-height: calc(100vh - 56px);
  width: 100%;
  padding-bottom: 70px; /* Space for bottom nav on mobile */
  overflow-y: auto;
}

/* Content Wrapper - Center content on larger screens */
.content-wrapper {
  width: 100%;
  padding: 16px;
  display: flex;
  flex-direction: column;
}

/* Desktop (>= 500px) - Sidebar takes up space */
@media (min-width: 500px) {
  .app-main {
    flex-direction: row;
  }

  .app-header {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    display: none; /* Hide header on desktop if sidebar is visible */
  }
  
  .main-content {
    margin-left: 220px; /* Sidebar width */
    padding-bottom: 0;
    width: calc(100% - 220px);
    transition: margin-left 0.3s ease, width 0.3s ease;
    min-height: 100vh;
  }
  
  .main-content.collapsed {
    margin-left: 60px;
    width: calc(100% - 60px);
  }
  
  .content-wrapper {
    padding: 24px;
    max-width: 1200px;
    margin: 0 auto;
    width: 100%;
  }
}

/* Large desktop: max width for readability */
@media (min-width: 1200px) {
  .content-wrapper {
    max-width: 900px;
    margin: 0 auto;
  }
}

/* Dark mode styles */
.dark-mode {
  --bg-primary: #1a1a1a;
  --bg-secondary: #0d0d0d;
  --text-primary: #ffffff;
  --text-secondary: #b0b0b0;
}

.dark-mode .app-header {
  background: #1a1a1a;
  border-bottom-color: #333;
}
</style>
