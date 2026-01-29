import { setupSyncListeners, syncPendingChanges } from '$lib/services/sync';
import { getPendingSyncs, clearAllPendingSyncs } from '$lib/db/dexie';

// ============================================================================
// Offline/Sync Store using Svelte 5 Runes
// ============================================================================

class OfflineStore {
	isOnline = $state(typeof navigator !== 'undefined' ? navigator.onLine : true);
	pendingSyncCount = $state(0);
	isSyncing = $state(false);
	lastSyncTime = $state<number | null>(null);

	constructor() {
		if (typeof window !== 'undefined') {
			// Setup online/offline listeners
			setupSyncListeners();

			// Listen to network status
			window.addEventListener('online', () => {
				this.isOnline = true;
				this.syncNow();
			});

			window.addEventListener('offline', () => {
				this.isOnline = false;
			});

			// Load pending sync count on init
			this.updatePendingCount();

			// Attempt sync on app load if online
			if (navigator.onLine) {
				setTimeout(() => this.syncNow(), 2000);
			}

			// Update pending count every 5 seconds
			setInterval(() => {
				this.updatePendingCount();
			}, 5000);
		}
	}

	async updatePendingCount() {
		try {
			const pending = await getPendingSyncs();
			this.pendingSyncCount = pending.length;
		} catch (error) {
			console.error('Error getting pending syncs:', error);
			this.pendingSyncCount = 0;
		}
	}

	async syncNow() {
		if (!this.isOnline || this.isSyncing) return;

		this.isSyncing = true;
		try {
			await syncPendingChanges();
			await this.updatePendingCount();
			this.lastSyncTime = Date.now();
		} catch (error) {
			console.error('Sync failed:', error);
		} finally {
			this.isSyncing = false;
		}
	}

	// Force clear all pending syncs (use with caution)
	async forceClearPendingSyncs() {
		try {
			await clearAllPendingSyncs();
			await this.updatePendingCount();
		} catch (error) {
			console.error('Error clearing pending syncs:', error);
		}
	}
}

// Export singleton instance
export const offlineStore = new OfflineStore();
