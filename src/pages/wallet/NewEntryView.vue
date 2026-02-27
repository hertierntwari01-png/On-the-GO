<template>
  <div class="new-entry-view">
    <!-- Header -->
    <div class="page-header">
      <button class="back-button" @click="goBack">
        <i class="fas fa-arrow-left"></i>
      </button>
      <h2>{{ t.addNewEntry }}</h2>
    </div>

    <!-- Entry Type Selection -->
    <div v-if="!selectedType" class="type-selection">
      <p class="selection-prompt">{{ t.selectEntryType }}</p>
      
      <div class="type-grid">
        <button 
          v-for="type in entryTypes" 
          :key="type.value"
          class="type-card"
          @click="selectType(type.value)"
        >
          <div class="type-icon" :class="type.value">
            <i :class="type.icon"></i>
          </div>
          <span class="type-name">{{ t[type.value] }}</span>
          <span class="type-desc">{{ type.description }}</span>
        </button>
      </div>
    </div>

    <!-- Entry Form -->
    <div v-else class="entry-form">
      <!-- Form Header -->
      <div class="form-header" :class="selectedType">
        <div class="form-icon">
          <i :class="getTypeIcon(selectedType)"></i>
        </div>
        <button class="change-type" @click="selectedType = null">
          {{ t.changeType }}
        </button>
      </div>

      <!-- Note Form -->
      <form v-if="selectedType === 'note'" @submit.prevent="submitEntry">
        <div class="form-group">
          <label>{{ t.title }}</label>
          <input 
            v-model="form.title" 
            type="text" 
            :placeholder="t.titlePlaceholder"
          />
        </div>
        <div class="form-group">
          <label>{{ t.content }}</label>
          <textarea 
            v-model="form.body" 
            rows="6"
            :placeholder="t.contentPlaceholder"
          ></textarea>
        </div>
        <div class="form-group">
          <label>{{ t.tags }}</label>
          <input 
            v-model="tagsInput" 
            type="text" 
            :placeholder="t.tagsPlaceholder"
          />
          <span class="input-hint">{{ t.tagsHint }}</span>
        </div>
        <button type="submit" class="submit-button" :disabled="submitting">
          <i v-if="submitting" class="fas fa-spinner fa-spin"></i>
          {{ t.saveEntry }}
        </button>
      </form>

      <!-- Media Form -->
      <form v-if="selectedType === 'media'" @submit.prevent="submitEntry">
        <div class="form-group">
          <label>{{ t.title }}</label>
          <input 
            v-model="form.title" 
            type="text" 
            :placeholder="t.titlePlaceholder"
          />
        </div>
        <div class="form-group">
          <label>{{ t.photo }}</label>
          <div class="media-upload" @click="triggerFileInput">
            <div v-if="!mediaPreview" class="upload-placeholder">
              <i class="fas fa-camera"></i>
              <span>{{ t.tapToUpload }}</span>
            </div>
            <img v-else :src="mediaPreview" alt="Preview" class="media-preview-img" />
          </div>
          <input 
            ref="fileInput"
            type="file" 
            accept="image/*,video/*" 
            @change="handleFileSelect"
            style="display: none"
          />
        </div>
        <div class="form-group">
          <label>{{ t.description }}</label>
          <textarea 
            v-model="form.body" 
            rows="3"
            :placeholder="t.descriptionPlaceholder"
          ></textarea>
        </div>
        <button type="submit" class="submit-button" :disabled="submitting || uploading">
          <i v-if="submitting || uploading" class="fas fa-spinner fa-spin"></i>
          {{ uploading ? t.uploading : t.saveEntry }}
        </button>
      </form>

      <!-- Location Form -->
      <form v-if="selectedType === 'location'" @submit.prevent="submitEntry">
        <div class="form-group">
          <label>{{ t.title }}</label>
          <input 
            v-model="form.title" 
            type="text" 
            :placeholder="t.locationTitlePlaceholder"
          />
        </div>
        <div class="form-group">
          <label>{{ t.currentLocation }}</label>
          <button type="button" class="location-button" @click="getCurrentLocation" :disabled="locating">
            <i v-if="locating" class="fas fa-spinner fa-spin"></i>
            <i v-else class="fas fa-map-marker-alt"></i>
            {{ locating ? t.gettingLocation : t.useCurrentLocation }}
          </button>
          <div v-if="form.latitude" class="location-coords">
            {{ form.latitude.toFixed(6) }}, {{ form.longitude.toFixed(6) }}
          </div>
        </div>
        <div class="form-group">
          <label>{{ t.notes }}</label>
          <textarea 
            v-model="form.body" 
            rows="3"
            :placeholder="t.locationNotesPlaceholder"
          ></textarea>
        </div>
        <button type="submit" class="submit-button" :disabled="submitting || !form.latitude">
          <i v-if="submitting" class="fas fa-spinner fa-spin"></i>
          {{ t.saveLocation }}
        </button>
      </form>

      <!-- Transaction Form -->
      <form v-if="selectedType === 'transaction'" @submit.prevent="submitEntry">
        <div class="form-group">
          <label>{{ t.transactionTitle }}</label>
          <input 
            v-model="form.title" 
            type="text" 
            :placeholder="t.transactionTitlePlaceholder"
          />
        </div>
        <div class="form-group">
          <label>{{ t.amount }}</label>
          <div class="amount-input">
            <select v-model="form.currency" class="currency-select">
              <option value="RWF">RWF</option>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
            </select>
            <input 
              v-model.number="form.amount" 
              type="number" 
              step="0.01"
              :placeholder="t.amountPlaceholder"
            />
          </div>
        </div>
        <div class="form-group">
          <label>{{ t.description }}</label>
          <textarea 
            v-model="form.body" 
            rows="3"
            :placeholder="t.transactionDescPlaceholder"
          ></textarea>
        </div>
        <button type="submit" class="submit-button" :disabled="submitting || !form.amount">
          <i v-if="submitting" class="fas fa-spinner fa-spin"></i>
          {{ t.saveTransaction }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useWalletStore } from '../../stores/wallet.js'
import { store } from '../../store/index.js'
import { translations } from '../../translations/index.js'
import { walletApi } from '../../services/walletApi.js'

const router = useRouter()
const route = useRoute()
const walletStore = useWalletStore()

const currentLang = computed(() => store.currentLang)
const t = computed(() => translations[currentLang.value]?.wallet || translations.en.wallet)

const selectedType = ref(null)
const submitting = ref(false)
const uploading = ref(false)
const locating = ref(false)
const mediaPreview = ref(null)
const tagsInput = ref('')
const fileInput = ref(null)

const form = ref({
  title: '',
  body: '',
  media_url: null,
  latitude: null,
  longitude: null,
  amount: null,
  currency: 'RWF',
  tags: []
})

const entryTypes = [
  { 
    value: 'note', 
    icon: 'fas fa-sticky-note',
    description: 'Quick note or reminder'
  },
  { 
    value: 'media', 
    icon: 'fas fa-camera',
    description: 'Photo or video memory'
  },
  { 
    value: 'location', 
    icon: 'fas fa-map-marker-alt',
    description: 'Save a place'
  },
  { 
    value: 'transaction', 
    icon: 'fas fa-money-bill-wave',
    description: 'Track expenses'
  }
]

const getTypeIcon = (type) => {
  const icons = {
    note: 'fas fa-sticky-note',
    media: 'fas fa-camera',
    location: 'fas fa-map-marker-alt',
    transaction: 'fas fa-money-bill-wave'
  }
  return icons[type] || 'fas fa-wallet'
}

const selectType = (type) => {
  selectedType.value = type
}

const triggerFileInput = () => {
  fileInput.value?.click()
}

const handleFileSelect = async (event) => {
  const file = event.target.files[0]
  if (!file) return

  // Create preview
  if (file.type.startsWith('image/')) {
    const reader = new FileReader()
    reader.onload = (e) => {
      mediaPreview.value = e.target.result
    }
    reader.readAsDataURL(file)
  } else {
    mediaPreview.value = null
  }

  // Upload file
  uploading.value = true
  try {
    const result = await walletApi.uploadMedia(file)
    form.value.media_url = result.url
  } catch (err) {
    console.error('Upload failed:', err)
    alert(t.value.uploadFailed || 'Failed to upload file')
  } finally {
    uploading.value = false
  }
}

const getCurrentLocation = () => {
  if (!navigator.geolocation) {
    alert(t.value.geolocationNotSupported || 'Geolocation not supported')
    return
  }

  locating.value = true
  navigator.geolocation.getCurrentPosition(
    (position) => {
      form.value.latitude = position.coords.latitude
      form.value.longitude = position.coords.longitude
      locating.value = false
    },
    (error) => {
      console.error('Geolocation error:', error)
      alert(t.value.locationError || 'Failed to get location')
      locating.value = false
    },
    { enableHighAccuracy: true }
  )
}

const goBack = () => {
  router.push('/wallet')
}

const submitEntry = async () => {
  if (submitting.value) return

  // Parse tags
  if (tagsInput.value) {
    form.value.tags = tagsInput.value.split(',').map(t => t.trim()).filter(t => t)
  }

  submitting.value = true

  try {
    await walletStore.addEntry({
      entry_type: selectedType.value,
      title: form.value.title || null,
      body: form.value.body || null,
      media_url: form.value.media_url,
      latitude: form.value.latitude,
      longitude: form.value.longitude,
      amount: form.value.amount,
      currency: form.value.currency,
      tags: form.value.tags
    })

    router.push('/wallet')
  } catch (err) {
    console.error('Failed to save entry:', err)
    alert(t.value.saveFailed || 'Failed to save entry')
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.new-entry-view {
  padding: 0;
  min-height: 100%;
  background: var(--bg-secondary);
}

.page-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background: var(--bg-primary);
  border-bottom: 1px solid var(--border-color);
}

.back-button {
  background: transparent;
  border: none;
  padding: 8px;
  color: var(--text-primary);
  cursor: pointer;
}

.page-header h2 {
  font-size: 18px;
  font-weight: 600;
  margin: 0;
}

.type-selection {
  padding: 20px;
}

.selection-prompt {
  text-align: center;
  color: var(--text-secondary);
  margin-bottom: 20px;
}

.type-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.type-card {
  background: var(--bg-primary);
  border: 2px solid var(--border-color);
  border-radius: 16px;
  padding: 24px 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
  transition: all 0.2s;
}

.type-card:hover {
  border-color: #1677ff;
  transform: translateY(-2px);
}

.type-icon {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  margin-bottom: 12px;
}

.type-icon.note { background: #e6f7ff; color: #1890ff; }
.type-icon.media { background: #f6ffed; color: #52c41a; }
.type-icon.location { background: #fff7e6; color: #fa8c16; }
.type-icon.transaction { background: #fff0f6; color: #eb2f96; }

.type-name {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 4px;
}

.type-desc {
  font-size: 12px;
  color: var(--text-tertiary);
  text-align: center;
}

.entry-form {
  padding: 20px;
}

.form-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  border-radius: 12px;
  margin-bottom: 20px;
}

.form-header.note { background: #e6f7ff; }
.form-header.media { background: #f6ffed; }
.form-header.location { background: #fff7e6; }
.form-header.transaction { background: #fff0f6; }

.form-icon {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
}

.form-header.note .form-icon { color: #1890ff; }
.form-header.media .form-icon { color: #52c41a; }
.form-header.location .form-icon { color: #fa8c16; }
.form-header.transaction .form-icon { color: #eb2f96; }

.change-type {
  background: transparent;
  border: none;
  color: var(--text-secondary);
  font-size: 13px;
  cursor: pointer;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
  margin-bottom: 8px;
}

.form-group input[type="text"],
.form-group input[type="number"],
.form-group textarea {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  font-size: 15px;
  background: var(--bg-primary);
  color: var(--text-primary);
}

.form-group input:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #1677ff;
}

.input-hint {
  display: block;
  font-size: 12px;
  color: var(--text-tertiary);
  margin-top: 4px;
}

.media-upload {
  width: 100%;
  height: 200px;
  border: 2px dashed var(--border-color);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  overflow: hidden;
}

.upload-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  color: var(--text-tertiary);
}

.upload-placeholder i {
  font-size: 32px;
}

.media-preview-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.location-button {
  width: 100%;
  padding: 14px;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  background: var(--bg-primary);
  color: var(--text-primary);
  font-size: 15px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.location-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.location-coords {
  margin-top: 8px;
  font-size: 13px;
  color: var(--text-tertiary);
}

.amount-input {
  display: flex;
  gap: 8px;
}

.currency-select {
  padding: 12px;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  background: var(--bg-primary);
  color: var(--text-primary);
  font-size: 15px;
  min-width: 80px;
}

.amount-input input {
  flex: 1;
}

.submit-button {
  width: 100%;
  padding: 14px;
  background: #1677ff;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.submit-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
