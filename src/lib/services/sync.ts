import { db, getPendingSyncs, removePendingSync, incrementSyncRetry } from '$lib/db/dexie';
import { saveWorkout, deleteWorkout, updateUserData } from '$lib/firebase/firestore';
import { authStore } from '$lib/stores/auth.svelte';
import type { Workout } from '$lib/types';

// ============================================================================
// Offline Sync Service
// ============================================================================

const MAX_RETRIES = 3;

/**
 * Process all pending sync operations
 */
export async function syncPendingChanges(): Promise<void> {
	if (!navigator.onLine) {
		console.log('Offline - skipping sync');
		return;
	}

	// Ensure we have a valid user ID before syncing
	const currentUserId = authStore.uid;
	if (!currentUserId) {
		console.log('No authenticated user - skipping sync');
		return;
	}

	const pendingSyncs = await getPendingSyncs();

	for (const sync of pendingSyncs) {
		try {
			await processSyncItem(sync, currentUserId);
			await removePendingSync(sync.id!);
			console.log(`Synced ${sync.type} operation for ${sync.collection}/${sync.docId}`);
		} catch (error) {
			console.error(`Failed to sync ${sync.type} operation:`, error);

			if (sync.retries >= MAX_RETRIES) {
				console.error(`Max retries reached for sync ${sync.id}, removing from queue`);
				await removePendingSync(sync.id!);
			} else {
				await incrementSyncRetry(sync.id!);
			}
		}
	}
}

/**
 * Process individual sync item
 * @param sync - The sync item to process
 * @param currentUserId - The current authenticated user ID (fallback if workout.userId is empty)
 */
async function processSyncItem(sync: {
	type: 'create' | 'update' | 'delete';
	collection: string;
	docId: string;
	data: unknown;
}, currentUserId: string): Promise<void> {
	const { type, collection, docId, data } = sync;

	if (collection === 'workouts') {
		const workout = data as Workout;

		// Use currentUserId as fallback if workout.userId is empty
		const userId = workout.userId || currentUserId;

		if (!userId) {
			throw new Error('No valid userId available for workout sync');
		}

		// Update the workout data with the correct userId
		const workoutWithUserId: Workout = { ...workout, userId };

		switch (type) {
			case 'create':
			case 'update':
				await saveWorkout(userId, workoutWithUserId);

				// Also update user stats if this is a new workout
				if (type === 'create') {
					try {
						const currentStats = authStore.userData?.stats || {
							totalWorkouts: 0,
							currentStreak: 0,
							longestStreak: 0
						};

						const newTotalWorkouts = currentStats.totalWorkouts + 1;
						const newStreak = currentStats.currentStreak + 1;
						const newLongestStreak = Math.max(currentStats.longestStreak, newStreak);

						const updatedStats = {
							totalWorkouts: newTotalWorkouts,
							currentStreak: newStreak,
							longestStreak: newLongestStreak
						};

						await updateUserData(userId, { stats: updatedStats });
						authStore.updateLocalUserData({ stats: updatedStats });
					} catch (statsError) {
						console.error('Failed to update user stats during sync:', statsError);
						// Don't throw - the workout was saved successfully
					}
				}
				break;
			case 'delete':
				await deleteWorkout(userId, docId);
				break;
		}
	}

	// Add more collection handlers as needed
}

/**
 * Setup sync listeners for online/offline events
 */
export function setupSyncListeners(): void {
	if (typeof window === 'undefined') return;

	window.addEventListener('online', async () => {
		console.log('Back online - syncing pending changes');
		await syncPendingChanges();
	});

	window.addEventListener('offline', () => {
		console.log('Offline mode - changes will be queued');
	});
}
