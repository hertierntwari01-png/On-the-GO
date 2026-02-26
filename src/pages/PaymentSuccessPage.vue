<template>
  <div class="page-wrapper">
    <!-- Mobile: Language toggle -->
    <div class="mobile-lang-toggle">
      <LanguageToggle />
    </div>

    <StepProgress />
    
    <div class="screen success-screen">
      <!-- Success Header -->
      <div class="success-header">
        <div class="success-icon">
          <i class="fas fa-check-circle"></i>
        </div>
        <h1>{{ t.paymentSuccessful }}</h1>
        <p class="success-amount">{{ t.amountPaid }}: <span class="amount">RWF {{ store.paidAmount || store.selectedTrip?.price }}</span></p>
        <p class="success-message">{{ t.paymentSuccessMessage }}</p>
      </div>

      <!-- Ticket Card -->
      <div class="ticket-card">
        <div class="ticket-header">
          <div class="express-info">
            <div class="express-logo">
              <i class="fas fa-bus"></i>
            </div>
            <div class="express-details">
              <span class="express-name">{{ store.selectedExpress?.name || 'Express Bus' }}</span>
              <span class="bus-plate">{{ store.selectedTrip?.plate || 'RWF XXX' }}</span>
            </div>
          </div>
          <div class="ticket-status confirmed">
            <i class="fas fa-check"></i>
            {{ t.confirmed }}
          </div>
        </div>

        <!-- Journey Details - Editable -->
        <div class="journey-section">
          <div class="journey-route">
            <div class="route-point origin">
              <div class="point-dot"></div>
              <div class="point-info">
                <span class="point-label">{{ t.from }}</span>
                <span class="point-value">{{ editableJourney.origin?.name || store.selectedOriginStop?.name || t.selectOrigin }}</span>
              </div>
            </div>
            <div class="route-line"></div>
            <div class="route-point destination">
              <div class="point-dot"></div>
              <div class="point-info">
                <span class="point-label">{{ t.to }}</span>
                <span class="point-value">{{ editableJourney.destination?.name || store.selectedDestinationStop?.name || store.selectedDestination?.name || t.selectDestination }}</span>
              </div>
            </div>
          </div>
          
          <!-- Edit Journey Button -->
          <button class="btn-edit-journey" @click="showJourneyEdit = !showJourneyEdit">
            <i class="fas fa-edit"></i>
            {{ showJourneyEdit ? t.closeEdit : t.changeJourney }}
          </button>
        </div>

        <!-- Journey Edit Modal -->
        <div v-if="showJourneyEdit" class="journey-edit-section">
          <div class="edit-form">
            <div class="form-group">
              <label>{{ t.from }}</label>
              <select v-model="editableJourney.originId" @change="updateOrigin">
                <option value="">{{ t.selectOrigin }}</option>
                <option v-for="stop in stops" :key="stop.id" :value="stop.id">
                  {{ stop.name }}
                </option>
              </select>
            </div>
            <div class="form-group">
              <label>{{ t.to }}</label>
              <select v-model="editableJourney.destinationId" @change="updateDestination">
                <option value="">{{ t.selectDestination }}</option>
                <option v-for="stop in stops" :key="stop.id" :value="stop.id">
                  {{ stop.name }}
                </option>
              </select>
            </div>
            <div class="form-group">
              <label>{{ t.date }}</label>
              <input type="date" v-model="editableJourney.date" @change="updateDate" />
            </div>
            <button class="btn-update-journey" @click="applyJourneyChanges">
              <i class="fas fa-save"></i>
              {{ t.updateJourney }}
            </button>
          </div>
        </div>

        <!-- Ticket Details -->
        <div class="ticket-details">
          <div class="detail-grid">
            <div class="detail-item">
              <span class="detail-label">{{ t.date }}</span>
              <span class="detail-value">{{ formatDate(editableJourney.date || store.selectedDate) }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">{{ t.departureTime }}</span>
              <span class="detail-value">{{ store.selectedTrip?.departure || '--:--' }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">{{ t.arrivalTime }}</span>
              <span class="detail-value">{{ store.selectedTrip?.arrival || '--:--' }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">{{ t.driver }}</span>
              <span class="detail-value">{{ store.selectedTrip?.driverPhone || 'N/A' }}</span>
            </div>
          </div>
        </div>

        <!-- Price Section -->
        <div class="price-section">
          <div class="price-row">
            <span class="price-label">{{ t.totalPaid }}</span>
            <span class="price-value">RWF {{ store.paidAmount || store.selectedTrip?.price }}</span>
          </div>
        </div>

        <!-- Stop Code -->
        <div class="stop-code-section">
          <div class="stop-code-box">
            <span class="code-label">{{ t.busStopCode }}</span>
            <span class="code-value">{{ store.stopCode || '----' }}</span>
          </div>
          <p class="code-instruction">{{ t.busStopCodeNote }}</p>
        </div>

        <!-- QR Code Placeholder -->
        <div class="qr-section">
          <div class="qr-box">
            <i class="fas fa-qrcode"></i>
          </div>
          <p class="qr-text">{{ t.scanForTicket }}</p>
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="action-buttons">
        <button class="btn-primary btn-full" @click="downloadTicket">
          <i class="fas fa-download"></i>
          {{ t.downloadTicket }}
        </button>
        <button class="btn-secondary btn-full" @click="shareTicket">
          <i class="fas fa-share-alt"></i>
          {{ t.shareTicket }}
        </button>
        <button class="btn-outline btn-full" @click="bookAnotherTrip">
          <i class="fas fa-plus"></i>
          {{ t.bookAnotherTrip }}
        </button>
      </div>

      <!-- Booking Reference -->
      <div class="booking-reference">
        <span class="ref-label">{{ t.bookingReference }}:</span>
        <span class="ref-value">{{ bookingReference }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { store } from '../store/index.js'
import { stops, searchStops } from '../store/index.js'
import { translations } from '../translations/index.js'
import LanguageToggle from '../components/LanguageToggle.vue'
import StepProgress from '../components/StepProgress.vue'

const router = useRouter()
const currentLang = computed(() => store.currentLang)
const t = computed(() => translations[currentLang.value])

// Editable journey state
const showJourneyEdit = ref(false)
const editableJourney = ref({
  originId: null,
  destinationId: null,
  date: store.selectedDate,
  origin: store.selectedOriginStop,
  destination: store.selectedDestinationStop || store.selectedDestination
})

// Generate booking reference
const bookingReference = computed(() => {
  return store.bookingReference || 'BK-' + Date.now()
})

// Initialize editable journey from store
onMounted(() => {
  if (store.selectedOriginStop) {
    editableJourney.value.originId = store.selectedOriginStop.id
    editableJourney.value.origin = store.selectedOriginStop
  }
  if (store.selectedDestinationStop) {
    editableJourney.value.destinationId = store.selectedDestinationStop.id
    editableJourney.value.destination = store.selectedDestinationStop
  } else if (store.selectedDestination) {
    editableJourney.value.destinationId = store.selectedDestination.id
    editableJourney.value.destination = store.selectedDestination
  }
  editableJourney.value.date = store.selectedDate
  
  // Generate stop code if not exists
  if (!store.stopCode) {
    store.stopCode = Math.floor(1000 + Math.random() * 9000).toString()
  }
})

const updateOrigin = () => {
  const stop = stops.find(s => s.id === parseInt(editableJourney.value.originId))
  editableJourney.value.origin = stop || null
}

const updateDestination = () => {
  const stop = stops.find(s => s.id === parseInt(editableJourney.value.destinationId))
  editableJourney.value.destination = stop || null
}

const updateDate = () => {
  // Date is already bound via v-model
}

const applyJourneyChanges = () => {
  // Update store with new journey details
  if (editableJourney.value.origin) {
    store.selectedOriginStop = editableJourney.value.origin
  }
  if (editableJourney.value.destination) {
    store.selectedDestinationStop = editableJourney.value.destination
  }
  store.selectedDate = editableJourney.value.date
  
  // Close edit section
  showJourneyEdit.value = false
  
  // Show success message
  alert(t.value.journeyUpdated || 'Journey updated successfully!')
}

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleDateString('en-GB', { 
    weekday: 'short', 
    day: 'numeric', 
    month: 'short',
    year: 'numeric'
  })
}

const downloadTicket = () => {
  const ticketContent = `
    ON THE GO - BUS TICKET
    =======================
    Booking Ref: ${bookingReference.value}
    Express: ${store.selectedExpress?.name || 'Express Bus'}
    Bus: ${store.selectedTrip?.plate || 'N/A'}
    From: ${editableJourney.value.origin?.name || store.selectedOriginStop?.name || 'N/A'}
    To: ${editableJourney.value.destination?.name || store.selectedDestinationStop?.name || store.selectedDestination?.name || 'N/A'}
    Date: ${formatDate(editableJourney.value.date || store.selectedDate)}
    Departure: ${store.selectedTrip?.departure || '--:--'}
    Stop Code: ${store.stopCode || '----'}
    
    Please present this code at the ticket counter
  `
  
  alert('📥 ' + (t.value.downloadingTicket || 'Downloading your ticket...') + '\n\n' + ticketContent)
}

const shareTicket = () => {
  const ticketText = `🎫 I just booked a bus ticket on On The Go!

Booking Ref: ${bookingReference.value}
Express: ${store.selectedExpress?.name || 'Express Bus'}
From: ${editableJourney.value.origin?.name || store.selectedOriginStop?.name || 'N/A'}
To: ${editableJourney.value.destination?.name || store.selectedDestinationStop?.name || store.selectedDestination?.name || 'N/A'}
Date: ${formatDate(editableJourney.value.date || store.selectedDate)}
Stop Code: ${store.stopCode || '----'}

Total Paid: RWF ${store.paidAmount || store.selectedTrip?.price}

Book yours now!`
  
  if (navigator.share) {
    navigator.share({
      title: 'My Bus Booking',
      text: ticketText,
      url: window.location.href
    })
  } else {
    navigator.clipboard.writeText(ticketText)
    alert('✅ ' + (t.value.ticketCopied || 'Ticket details copied to clipboard!') + '\n\n' + ticketText)
  }
}

const bookAnotherTrip = () => {
  store.reset()
  router.push('/')
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
@import url('https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css');

.page-wrapper {
  font-family: 'Inter', sans-serif;
  min-height: 100vh;
  background: #F5F5F5;
}

.mobile-lang-toggle {
  display: block;
}

/* Desktop sidebar spacing */
@media (min-width: 1024px) {
  .page-wrapper {
    margin-left: 220px;
  }
  
  .mobile-lang-toggle {
    display: none;
  }
}

.screen {
  min-height: 100vh;
  padding: 20px;
  max-width: 600px;
  margin: 0 auto;
}

/* Desktop: Add padding */
@media (min-width: 1024px) {
  .screen {
    padding: 24px 32px;
  }
}

/* Success Header */
.success-header {
  text-align: center;
  padding: 32px 20px;
  background: linear-gradient(135deg, #E8F5E9 0%, #C8E6C9 100%);
  border-radius: 16px;
  margin-bottom: 24px;
}

.success-icon {
  width: 80px;
  height: 80px;
  background: #2E7D32;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 16px;
  animation: scaleIn 0.5s ease;
}

@keyframes scaleIn {
  0% { transform: scale(0); }
  50% { transform: scale(1.2); }
  100% { transform: scale(1); }
}

.success-icon i {
  font-size: 40px;
  color: #FFF;
}

.success-header h1 {
  font-size: 24px;
  font-weight: 700;
  color: #1B5E20;
  margin-bottom: 8px;
}

.success-amount {
  font-size: 18px;
  color: #424242;
  margin-bottom: 4px;
}

.success-amount .amount {
  font-size: 28px;
  font-weight: 700;
  color: #2E7D32;
}

.success-message {
  font-size: 14px;
  color: #757575;
}

/* Ticket Card */
.ticket-card {
  background: #FFF;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 4px 20px rgba(0,0,0,0.08);
  margin-bottom: 24px;
}

.ticket-header {
  background: linear-gradient(135deg, #2E7D32 0%, #1B5E20 100%);
  padding: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.express-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.express-logo {
  width: 48px;
  height: 48px;
  background: rgba(255,255,255,0.2);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.express-logo i {
  font-size: 24px;
  color: #FFF;
}

.express-details {
  display: flex;
  flex-direction: column;
}

.express-name {
  font-size: 16px;
  font-weight: 600;
  color: #FFF;
}

.bus-plate {
  font-size: 14px;
  color: rgba(255,255,255,0.8);
}

.ticket-status {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
}

.ticket-status.confirmed {
  background: #FFF;
  color: #2E7D32;
}

.ticket-status i {
  font-size: 10px;
}

/* Journey Section */
.journey-section {
  padding: 20px;
  border-bottom: 1px dashed #E0E0E0;
}

.journey-route {
  display: flex;
  flex-direction: column;
  gap: 0;
  margin-bottom: 16px;
}

.route-point {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.route-point.origin .point-dot {
  width: 12px;
  height: 12px;
  background: #2E7D32;
  border-radius: 50%;
  margin-top: 4px;
}

.route-point.destination .point-dot {
  width: 12px;
  height: 12px;
  background: #F44336;
  border-radius: 50%;
  margin-top: 4px;
}

.point-info {
  display: flex;
  flex-direction: column;
}

.point-label {
  font-size: 12px;
  color: #757575;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.point-value {
  font-size: 16px;
  font-weight: 600;
  color: #212121;
}

.route-line {
  width: 2px;
  height: 30px;
  background: #E0E0E0;
  margin-left: 5px;
}

.btn-edit-journey {
  width: 100%;
  padding: 10px;
  background: #F5F5F5;
  border: 1px solid #E0E0E0;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  color: #424242;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.2s;
}

.btn-edit-journey:hover {
  background: #E8F5E9;
  border-color: #2E7D32;
  color: #2E7D32;
}

/* Journey Edit Section */
.journey-edit-section {
  padding: 20px;
  background: #FFF3E0;
  border-bottom: 1px dashed #FFE0B2;
}

.edit-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.form-group label {
  font-size: 12px;
  font-weight: 600;
  color: #E65100;
  text-transform: uppercase;
}

.form-group select,
.form-group input {
  padding: 10px 12px;
  border: 1px solid #FFB74D;
  border-radius: 8px;
  font-size: 14px;
  background: #FFF;
}

.btn-update-journey {
  padding: 12px;
  background: #E65100;
  color: #FFF;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.btn-update-journey:hover {
  background: #BF360C;
}

/* Ticket Details */
.ticket-details {
  padding: 20px;
}

.detail-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.detail-label {
  font-size: 12px;
  color: #757575;
  text-transform: uppercase;
}

.detail-value {
  font-size: 15px;
  font-weight: 600;
  color: #212121;
}

/* Price Section */
.price-section {
  padding: 20px;
  background: #F5F5F5;
}

.price-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.price-label {
  font-size: 16px;
  font-weight: 600;
  color: #424242;
}

.price-value {
  font-size: 24px;
  font-weight: 700;
  color: #2E7D32;
}

/* Stop Code Section */
.stop-code-section {
  padding: 20px;
  text-align: center;
  border-top: 1px dashed #E0E0E0;
}

.stop-code-box {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  padding: 16px 32px;
  background: #E3F2FD;
  border-radius: 12px;
  margin-bottom: 8px;
}

.code-label {
  font-size: 12px;
  color: #1565C0;
  text-transform: uppercase;
  margin-bottom: 4px;
}

.code-value {
  font-size: 32px;
  font-weight: 700;
  color: #1565C0;
  letter-spacing: 4px;
}

.code-instruction {
  font-size: 12px;
  color: #757575;
}

/* QR Section */
.qr-section {
  padding: 20px;
  text-align: center;
  border-top: 1px dashed #E0E0E0;
}

.qr-box {
  width: 120px;
  height: 120px;
  background: #F5F5F5;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 8px;
}

.qr-box i {
  font-size: 64px;
  color: #424242;
}

.qr-text {
  font-size: 12px;
  color: #757575;
}

/* Action Buttons */
.action-buttons {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 24px;
}

.btn-primary {
  background: #2E7D32;
  color: #FFF;
  border: none;
  padding: 14px 36px;
  border-radius: 10px;
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  transition: all 0.2s;
}

.btn-primary:hover {
  background: #1B5E20;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(46, 125, 50, 0.3);
}

.btn-secondary {
  background: #1565C0;
  color: #FFF;
  border: none;
  padding: 14px 36px;
  border-radius: 10px;
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  transition: all 0.2s;
}

.btn-secondary:hover {
  background: #0D47A1;
}

.btn-outline {
  background: #FFF;
  color: #424242;
  border: 2px solid #E0E0E0;
  padding: 14px 36px;
  border-radius: 10px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  transition: all 0.2s;
}

.btn-outline:hover {
  border-color: #2E7D32;
  color: #2E7D32;
}

.btn-full {
  width: 100%;
}

/* Booking Reference */
.booking-reference {
  text-align: center;
  padding: 16px;
  background: #FFF;
  border-radius: 12px;
  border: 1px dashed #E0E0E0;
}

.ref-label {
  font-size: 14px;
  color: #757575;
}

.ref-value {
  font-size: 16px;
  font-weight: 700;
  color: #212121;
  margin-left: 8px;
}

/* Mobile adjustments */
@media (max-width: 600px) {
  .mobile-lang-toggle {
    position: fixed;
    top: 12px;
    right: 12px;
    z-index: 100;
  }
  
  .success-header {
    padding: 24px 16px;
  }
  
  .success-icon {
    width: 60px;
    height: 60px;
  }
  
  .success-icon i {
    font-size: 30px;
  }
  
  .success-header h1 {
    font-size: 20px;
  }
  
  .success-amount .amount {
    font-size: 24px;
  }
}
</style>
