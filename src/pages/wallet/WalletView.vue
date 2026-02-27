<template>
  <div class="wallet-view">
    <!-- Header -->
    <div class="wallet-header">
      <h2>{{ t.myWallet }}</h2>
      <div class="header-actions">
        <button 
          v-if="walletStore.isSyncing" 
          class="sync-indicator"
          disabled
        >
          <i class="fas fa-sync fa-spin"></i>
        </button>
        <button 
          v-else-if="walletStore.pendingEntries.length > 0"
          class="sync-button"
          @click="handleSync"
        >
          <i class="fas fa-sync"></i>
          <span class="badge">{{ walletStore.pendingEntries.length }}</span>
        </button>
      </div>
    </div>

    <!-- Offline Banner -->
    <div v-if="!walletStore.isOnline" class="offline-banner">
      <i class="fas fa-wifi"></i>
      {{ t.offlineMode }}
    </div>

    <!-- Filter Tabs -->
    <div class="filter-tabs">
      <button 
        v-for="filter in filters" 
        :key="filter.value"
        :class="['filter-tab', { active: activeFilter === filter.value }]"
        @click="activeFilter = filter.value"
      >
        {{ filter.label }}
      </button>
    </div>

    <!-- Entry List -->
    <div class="entry-list" v-if="filteredEntries.length > 0">
      <div 
        v-for="entry in filteredEntries" 
        :key="entry.clientId"
        class="entry-card-wrapper"
        @click="goToEntry(entry)"
      >
        <div :class="['entry-card', entry.entryType, { pending: entry.syncStatus === 'pending' }]">
          <div class="entry-icon">
            <i :class="getEntryIcon(entry.entryType)"></i>
          </div>
          <div class="entry-content">
            <div class="entry-title">{{ entry.title || t.untitled }}</div>
            <div class="entry-meta">
              <span class="entry-type">{{ t[entry.entryType] }}</span>
              <span class="entry-date">{{ formatDate(entry.createdAt) }}</span>
            </div>
            <div v-if="entry.body" class="entry-preview">{{ truncateText(entry.body, 50) }}</div>
            <div v-if="entry.amount" class="entry-amount">
              {{ formatCurrency(entry.amount, entry.currency) }}
            </div>
          </div>
          <div class="entry-status">
            <i 
              v-if="entry.syncStatus === 'pending'" 
              class="fas fa-clock" 
              :title="t.pendingSync"
            ></i>
            <i 
              v-else-if="entry.syncStatus === 'conflict'" 
              class="fas fa-exclamation-triangle" 
              :title="t.syncConflict"
            ></i>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else class="empty-state">
      <div class="empty-icon">
        <i class="fas fa-wallet"></i>
      </div>
      <p>{{ t.noEntries }}</p>
      <p class="empty-hint">{{ t.addFirstEntry }}</p>
    </div>

    <!-- Floating Action Button -->
    <button class="fab" @click="goToNewEntry">
      <i class="fas fa-plus"></i>
    </button>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useWalletStore } from '../../stores/wallet.js'
import { store } from '../../store/index.js'
import { translations } from '../../translations/index.js'

const router = useRouter()
const walletStore = useWalletStore()

const currentLang = computed(() => store.currentLang)
const t = computed(() => translations[currentLang.value]?.wallet || translations.en.wallet)

const activeFilter = ref('all')

const filters = computed(() => [
  { value: 'all', label: t.value.all || 'All' },
  { value: 'note', label: t.value.notes || 'Notes' },
  { value: 'media', label: t.value.media || 'Media' },
  { value: 'location', label: t.value.locations || 'Locations' },
  { value: 'transaction', label: t.value.transactions || 'Transactions' }
])

const filteredEntries = computed(() => {
  if (activeFilter.value === 'all') {
    return walletStore.entries
  }
  return walletStore.entries.filter(e => e.entryType === activeFilter.value)
})

const getEntryIcon = (type) => {
  const icons = {
    note: 'fas fa-sticky-note',
    media: 'fas fa-image',
    location: 'fas fa-map-marker-alt',
    transaction: 'fas fa-money-bill-wave'
  }
  return icons[type] || 'fas fa-wallet'
}

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleDateString(currentLang.value, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const truncateText = (text, maxLength) => {
  if (!text) return ''
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength) + '...'
}

const formatCurrency = (amount, currency) => {
  if (!amount) return ''
  return `${currency || 'RWF'} ${parseFloat(amount).toLocaleString()}`
}

const goToEntry = (entry) => {
  router.push(`/wallet/entry/${entry.clientId}`)
}

const goToNewEntry = () => {
  router.push('/wallet/entry/new')
}

const handleSync = async () => {
  await walletStore.syncPending()
}

onMounted(async () => {
  await walletStore.init()
})
</script>

<style scoped>
.wallet-view {
  padding: 0;
  min-height: 100%;
  background: var(--bg-secondary);
}

.wallet-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background: var(--bg-primary);
  border-bottom: 1px solid var(--border-color);
}

.wallet-header h2 {
  font-size: 20px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 8px;
}

.sync-button {
  position: relative;
  background: #1677ff;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 8px 12px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
}

.sync-button .badge {
  position: absolute;
  top: -6px;
  right: -6px;
  background: #ff4d4f;
  color: white;
  font-size: 10px;
  font-weight: 600;
  border-radius: 10px;
  padding: 2px 6px;
  min-width: 18px;
  text-align: center;
}

.sync-indicator {
  background: #f0f0f0;
  border: none;
  border-radius: 8px;
  padding: 8px 12px;
  color: #1677ff;
}

.offline-banner {
  background: #fff7e6;
  color: #d46b08;
  padding: 8px 16px;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
}

.filter-tabs {
  display: flex;
  gap: 8px;
  padding: 12px 16px;
  overflow-x: auto;
  background: var(--bg-primary);
}

.filter-tab {
  background: transparent;
  border: 1px solid var(--border-color);
  border-radius: 20px;
  padding: 6px 16px;
  font-size: 13px;
  color: var(--text-secondary);
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.2s;
}

.filter-tab.active {
  background: #1677ff;
  border-color: #1677ff;
  color: white;
}

.entry-list {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.entry-card-wrapper {
  cursor: pointer;
}

.entry-card {
  display: flex;
  gap: 12px;
  padding: 16px;
  background: var(--bg-primary);
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  transition: transform 0.2s, box-shadow 0.2s;
}

.entry-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
}

.entry-card.pending {
  opacity: 0.8;
  border-left: 3px solid #faad14;
}

.entry-icon {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  flex-shrink: 0;
}

.entry-card.note .entry-icon {
  background: #e6f7ff;
  color: #1890ff;
}

.entry-card.media .entry-icon {
  background: #f6ffed;
  color: #52c41a;
}

.entry-card.location .entry-icon {
  background: #fff7e6;
  color: #fa8c16;
}

.entry-card.transaction .entry-icon {
  background: #fff0f6;
  color: #eb2f96;
}

.entry-content {
  flex: 1;
  min-width: 0;
}

.entry-title {
  font-size: 15px;
  font-weight: 500;
  color: var(--text-primary);
  margin-bottom: 4px;
}

.entry-meta {
  display: flex;
  gap: 12px;
  font-size: 12px;
  color: var(--text-tertiary);
  margin-bottom: 4px;
}

.entry-preview {
  font-size: 13px;
  color: var(--text-secondary);
  line-height: 1.4;
}

.entry-amount {
  font-size: 14px;
  font-weight: 600;
  color: #52c41a;
  margin-top: 4px;
}

.entry-status {
  display: flex;
  align-items: flex-start;
}

.entry-status .fa-clock {
  color: #faad14;
}

.entry-status .fa-exclamation-triangle {
  color: #ff4d4f;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: var(--text-tertiary);
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
  opacity: 0.5;
}

.empty-hint {
  font-size: 13px;
  margin-top: 8px;
}

.fab {
  position: fixed;
  bottom: 80px;
  right: 20px;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: #1677ff;
  color: white;
  border: none;
  font-size: 24px;
  box-shadow: 0 4px 12px rgba(22, 119, 255, 0.4);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.2s, box-shadow 0.2s;
}

.fab:hover {
  transform: scale(1.1);
  box-shadow: 0 6px 16px rgba(22, 119, 255, 0.5);
}

@media (min-width: 500px) {
  .fab {
    bottom: 24px;
    right: 24px;
  }
}
</style>
