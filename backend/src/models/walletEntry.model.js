/**
 * Wallet Entry Model
 * Represents the wallet_entries table in PostgreSQL
 */

export const WalletEntry = {
  /**
   * Entry types enum
   */
  EntryType: {
    NOTE: 'note',
    MEDIA: 'media',
    LOCATION: 'location',
    TRANSACTION: 'transaction'
  },

  /**
   * Sync status enum
   */
  SyncStatus: {
    PENDING: 'pending',
    SYNCED: 'synced',
    CONFLICT: 'conflict'
  },

  /**
   * Validate entry type
   */
  isValidEntryType(type) {
    return Object.values(this.EntryType).includes(type)
  },

  /**
   * Create a new wallet entry object
   */
  create(data) {
    return {
      id: data.id || null,
      user_id: data.user_id,
      entry_type: data.entry_type,
      title: data.title || null,
      body: data.body || null,
      media_url: data.media_url || null,
      latitude: data.latitude || null,
      longitude: data.longitude || null,
      amount: data.amount || null,
      currency: data.currency || null,
      tags: data.tags || [],
      is_deleted: false,
      created_at: new Date(),
      updated_at: new Date(),
      client_id: data.client_id
    }
  },

  /**
   * Format entry for API response
   */
  formatForResponse(entry) {
    return {
      id: entry.id,
      userId: entry.user_id,
      entryType: entry.entry_type,
      title: entry.title,
      body: entry.body,
      mediaUrl: entry.media_url,
      latitude: entry.latitude ? parseFloat(entry.latitude) : null,
      longitude: entry.longitude ? parseFloat(entry.longitude) : null,
      amount: entry.amount ? parseFloat(entry.amount) : null,
      currency: entry.currency,
      tags: entry.tags || [],
      isDeleted: entry.is_deleted,
      createdAt: entry.created_at,
      updatedAt: entry.updated_at,
      clientId: entry.client_id
    }
  }
}

export default WalletEntry
