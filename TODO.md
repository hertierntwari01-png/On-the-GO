# On-the-Go Wallet Implementation Plan

## Overview
Based on the feature guide and codebase analysis, this plan outlines the implementation of the On-the-Go Wallet feature - a mobile-first digital pocket for capturing photos, locations, notes, and transactions with offline-first sync capability.

---

## Phase 1: Backend Implementation

### 1.1 Database Schema & Models
- [ ] Create PostgreSQL migration for wallet_entries table
- [ ] Create PostgreSQL migration for wallet_media table  
- [ ] Create PostgreSQL migration for wallet_sync_log table
- [ ] Create walletEntry.model.js in backend/src/models/

### 1.2 Backend Routes & Controllers
- [ ] Create wallet.routes.js with all API endpoints:
  - GET /api/wallet - Fetch all entries
  - GET /api/wallet/:id - Fetch single entry
  - POST /api/wallet - Create new entry
  - PATCH /api/wallet/:id - Update entry
  - DELETE /api/wallet/:id - Soft-delete entry
  - POST /api/wallet/sync - Batch sync from offline
  - POST /api/wallet/upload - Upload media file
- [ ] Create wallet.controller.js
- [ ] Create wallet.service.js with business logic

### 1.3 Middleware & Utilities
- [ ] Update auth.middleware.js for wallet routes
- [ ] Create upload.middleware.js for media handling
- [ ] Create sync.util.js for offline sync logic

### 1.4 Server Integration
- [ ] Register wallet routes in server.js

---

## Phase 2: Frontend Implementation

### 2.1 Routing & Navigation
- [ ] Add wallet routes in main.js:
  - /wallet → WalletView
  - /wallet/entry/:id → EntryDetailView
  - /wallet/entry/new → NewEntryView
- [ ] Add Wallet link to BottomNav.vue (mobile)
- [ ] Add Wallet link to Sidebar in BottomNav.vue (desktop)

### 2.2 Pinia Store (useWalletStore)
- [ ] Create src/stores/wallet.js with:
  - State: entries, pendingSync, loading
  - Actions: fetchEntries, addEntry, updateEntry, deleteEntry, syncPending
  - Integration with IndexedDB for offline

### 2.3 Session Store Integration
- [ ] Update src/stores/user.js to include wallet userId

### 2.4 IndexedDB Service
- [ ] Create src/services/IndexedDBService.js for offline storage

### 2.5 Sync Service
- [ ] Create src/services/SyncService.js for background sync

### 2.6 Vue Components

#### Wallet Pages
- [ ] Create src/pages/WalletView.vue - Main wallet list
- [ ] Create src/pages/EntryDetailView.vue - Single entry view
- [ ] Create src/pages/NewEntryView.vue - Form selection

#### Wallet Components
- [ ] Create src/components/wallet/WalletHeader.vue
- [ ] Create src/components/wallet/EntryList.vue
- [ ] Create src/components/wallet/EntryCard.vue
- [ ] Create src/components/wallet/AddEntryFAB.vue

#### Form Components
- [ ] Create src/components/wallet/forms/MediaUploadForm.vue
- [ ] Create src/components/wallet/forms/NoteForm.vue
- [ ] Create src/components/wallet/forms/LocationTagForm.vue
- [ ] Create src/components/wallet/forms/TransactionForm.vue

---

## Phase 3: API Integration

### 3.1 Frontend Service Layer
- [ ] Create src/services/walletApi.js for API calls
- [ ] Handle JWT token attachment
- [ ] Error handling and retry logic

---

## Phase 4: Testing & Verification

### 4.1 Unit Tests
- [ ] Test wallet service layer
- [ ] Test Pinia store actions

### 4.2 Integration Tests  
- [ ] Test API endpoints
- [ ] Test sync flow

### 4.3 Component Tests
- [ ] Test wallet components render correctly

---

## Implementation Notes

### Key Dependencies (to install)
**Frontend:**
- idb (IndexedDB wrapper)
- uuid (for client_id generation)

**Backend:**
- pg (PostgreSQL client)
- redis (optional, for caching)
- multer-s3 (for S3 uploads)
- uuid

### Database Considerations
The implementation will include SQL migrations that can be run against a PostgreSQL database. For development without PostgreSQL, an in-memory alternative can be used.

### Offline Strategy
1. Entries created offline → write to IndexedDB with syncStatus: "pending"
2. When online → SyncService posts to API
3. Server handles idempotency via client_id
4. Conflict resolution UI for update conflicts
