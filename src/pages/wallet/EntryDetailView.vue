<template>
  <div class="entry-detail-view">
    <!-- Back Button -->
    <button class="back-button" @click="goBack">
      <i class="fas fa-arrow-left"></i>
    </button>

    <!-- Loading State -->
    <div v-if="loading" class="loading-state">
      <i class="fas fa-spinner fa-spin"></i>
    </div>

    <!-- Entry Content -->
    <div v-else-if="entry" class="entry-content">
      <!-- Entry Type Icon -->
      <div class="entry-type-header" :class="entry.entryType">
        <div class="type-icon">
          <i :class="getEntryIcon(entry.entryType)"></i>
        </div>
        <div class="type-label">{{ t[entry.entryType] || entry.entryType }}</div>
      </div>

      <!-- Sync Status -->
      <div v-if="entry.syncStatus === 'pending'" class="sync-status pending">
        <i class="fas fa-clock"></i>
        {{ t.pendingSync }}
      </div>
      <div v-else-if="entry.syncStatus === 'conflict'" class="sync-status conflict">
        <i class="fas fa-exclamation-triangle"></i>
        {{ t.syncConflict }}
      </div>

      <!-- Title -->
      <h1 class="entry-title">{{ entry.title || t.untitled }}</h1>

      <!-- Date -->
      <div class="entry-date">
        <i class="fas fa-calendar"></i>
        {{ formatDate(entry.createdAt) }}
      </div>

      <!-- Media Preview -->
      <div v-if="entry.entryType === 'media' && entry.mediaUrl" class="media-preview">
        <img :src="entry.mediaUrl" :alt="entry.title" @error="handleImageError" />
      </div>

      <!-- Location -->
      <div v-if="entry.entryType === 'location' && entry.latitude" class="location-info">
        <div class="location-coords">
          <i class="fas fa-map-marker-alt"></i>
          {{ entry.latitude.toFixed(6) }}, {{ entry.longitude.toFixed(6) }}
        </div>
        <button class="map-button" @click="openInMaps">
          <i class="fas fa-external-link-alt"></i>
          {{ t.openInMaps }}
        </button>
      </div>

      <!-- Transaction Amount -->
      <div v-if="entry.entryType === 'transaction' && entry.amount" class="transaction-amount">
        <div class="amount-value">
          {{ entry.currency || 'RWF' }} {{ formatNumber(entry.amount) }}
        </div>
      </div>

      <!-- Body Content -->
      <div v-if="entry.body" class="entry-body">
        {{ entry.body }}
      </div>

      <!-- Tags -->
      <div v-if="entry.tags && entry.tags.length > 0" class="entry-tags">
        <span v-for="tag in entry.tags" :key="tag" class="tag">
          {{ tag }}
        </span>
      </div>

      <!-- Action Buttons -->
      <div class="entry-actions">
        <button class="action-button edit" @click="handleEdit">
          <i class="fas fa-edit"></i>
          {{ t.edit }}
        </button>
        <button class="action-button delete" @click="handleDelete">
          <i class="fas fa-trash"></i>
          {{ t.delete }}
        </button>
      </div>
    </div>

    <!-- Not Found -->
    <div v-else class="not-found">
      <i class="fas fa-question-circle"></i>
      <p>{{ t.entryNotFound }}</p>
    </div>

    <!-- Delete Confirmation Modal -->
    <div v-if="showDeleteModal" class="modal-overlay" @click="showDeleteModal = false">
      <div class="modal-content" @click.stop>
        <h3>{{ t.confirmDelete }}</h3>
        <p>{{ t.deleteWarning }}</p>
        <div class="modal-actions">
          <button class="btn-cancel" @click="showDeleteModal = false">
            {{ t.cancel }}
          </button>
          <button class="btn-delete" @click="confirmDelete">
            {{ t.delete }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useWalletStore } from '../../stores/wallet.js'
import { store } from '../../store/index.js'
import { translations } from '../../translations/index.js'

const router = useRouter()
const route = useRoute()
const walletStore = useWalletStore()

const currentLang = computed(() => store.currentLang)
const t = computed(() => translations[currentLang.value]?.wallet || translations.en.wallet)

const loading = ref(true)
const entry = ref(null)
const showDeleteModal = ref(false)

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
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const formatNumber = (num) => {
  return parseFloat(num).toLocaleString()
}

const openInMaps = () => {
  if (entry.value?.latitude && entry.value?.longitude) {
    const url = `https://www.google.com/maps?q=${entry.value.latitude},${entry.value.longitude}`
    window.open(url, '_blank')
  }
}

const handleImageError = (e) => {
  e.target.src = '/assets/image.jpg'
}

const goBack = () => {
  router.push('/wallet')
}

const handleEdit = () => {
  // Navigate to edit mode (could be same form as new entry)
  router.push(`/wallet/entry/new?edit=${entry.value.clientId}`)
}

const handleDelete = () => {
  showDeleteModal.value = true
}

const confirmDelete = async () => {
  try {
    await walletStore.deleteEntry(entry.value.clientId)
    showDeleteModal.value = false
    router.push('/wallet')
  } catch (err) {
    console.error('Failed to delete:', err)
  }
}

onMounted(async () => {
  const clientId = route.params.id
  entry.value = walletStore.getEntry(clientId)
  
  if (!entry.value) {
    // Try to find by server ID
    entry.value = walletStore.getEntryByServerId(clientId)
  }
  
  loading.value = false
})
</script>

<style scoped>
.entry-detail-view {
  padding: 16px;
  min-height: 100%;
  background: var(--bg-secondary);
}

.back-button {
  background: var(--bg-primary);
  border: none;
  border-radius: 8px;
  padding: 10px 14px;
  color: var(--text-primary);
  cursor: pointer;
  margin-bottom: 16px;
}

.loading-state {
  text-align: center;
  padding: 60px;
  color: var(--text-tertiary);
}

.entry-content {
  background: var(--bg-primary);
  border-radius: 16px;
  overflow: hidden;
}

.entry-type-header {
  padding: 24px;
  text-align: center;
}

.entry-type-header.note {
  background: linear-gradient(135deg, #e6f7ff 0%, #bae7ff 100%);
}

.entry-type-header.media {
  background: linear-gradient(135deg, #f6ffed 0%, #b7eb8f 100%);
}

.entry-type-header.location {
  background: linear-gradient(135deg, #fff7e6 0%, #ffe7ba 100%);
}

.entry-type-header.transaction {
  background: linear-gradient(135deg, #fff0f6 0%, #ffadd2 100%);
}

.type-icon {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: white;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 12px;
  font-size: 28px;
}

.entry-type-header.note .type-icon { color: #1890ff; }
.entry-type-header.media .type-icon { color: #52c41a; }
.entry-type-header.location .type-icon { color: #fa8c16; }
.entry-type-header.transaction .type-icon { color: #eb2f96; }

.type-label {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 1px;
}

.sync-status {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 8px;
  font-size: 13px;
}

.sync-status.pending {
  background: #fff7e6;
  color: #d46b08;
}

.sync-status.conflict {
  background: #fff1f0;
  color: #cf1322;
}

.entry-title {
  font-size: 24px;
  font-weight: 600;
  color: var(--text-primary);
  padding: 20px 20px 8px;
  margin: 0;
}

.entry-date {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 20px 20px;
  font-size: 13px;
  color: var(--text-tertiary);
}

.media-preview {
  padding: 0 20px 20px;
}

.media-preview img {
  width: 100%;
  border-radius: 12px;
  object-fit: cover;
  max-height: 300px;
}

.location-info {
  padding: 0 20px 20px;
}

.location-coords {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: var(--text-secondary);
  margin-bottom: 12px;
}

.map-button {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: #1677ff;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 10px 16px;
  font-size: 14px;
  cursor: pointer;
}

.transaction-amount {
  padding: 20px;
  text-align: center;
  background: #f6ffed;
}

.amount-value {
  font-size: 32px;
  font-weight: 700;
  color: #52c41a;
}

.entry-body {
  padding: 20px;
  font-size: 15px;
  line-height: 1.6;
  color: var(--text-primary);
  white-space: pre-wrap;
}

.entry-tags {
  padding: 0 20px 20px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag {
  background: #f0f0f0;
  color: var(--text-secondary);
  padding: 4px 12px;
  border-radius: 16px;
  font-size: 12px;
}

.entry-actions {
  display: flex;
  gap: 12px;
  padding: 20px;
  border-top: 1px solid var(--border-color);
}

.action-button {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  border: none;
}

.action-button.edit {
  background: #e6f4ff;
  color: #1677ff;
}

.action-button.delete {
  background: #fff1f0;
  color: #ff4d4f;
}

.not-found {
  text-align: center;
  padding: 60px 20px;
  color: var(--text-tertiary);
}

.not-found i {
  font-size: 48px;
  margin-bottom: 16px;
}

/* Modal */
.modal-overlay {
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
}

.modal-content {
  background: var(--bg-primary);
  border-radius: 16px;
  padding: 24px;
  width: 90%;
  max-width: 400px;
}

.modal-content h3 {
  margin: 0 0 12px;
  font-size: 18px;
}

.modal-content p {
  color: var(--text-secondary);
  margin: 0 0 20px;
}

.modal-actions {
  display: flex;
  gap: 12px;
}

.btn-cancel, .btn-delete {
  flex: 1;
  padding: 12px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  border: none;
}

.btn-cancel {
  background: #f0f0f0;
  color: var(--text-primary);
}

.btn-delete {
  background: #ff4d4f;
  color: white;
}
</style>
