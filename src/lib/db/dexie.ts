import Dexie, { type EntityTable } from 'dexie';
import type { LocalWorkout, LocalExercise, PendingSync } from '$lib/types';

// ============================================================================
// Dexie Database for Offline Storage
// ============================================================================

class ForgeDB extends Dexie {
	// Table declarations with proper typing
	workouts!: EntityTable<LocalWorkout, 'id'>;
	exercises!: EntityTable<LocalExercise, 'id'>;
	pendingSync!: EntityTable<PendingSync, 'id'>;

	constructor() {
		super('ForgeDB');

		// Define database schema
		this.version(1).stores({
			workouts: '++id, firestoreId, synced, lastModified',
			exercises: 'id, cachedAt',
			pendingSync: '++id, type, collection, timestamp'
		});
	}
}

// Export singleton instance
export const db = new ForgeDB();

// ============================================================================
// Helper Functions for Offline Storage
// ============================================================================

/**
 * Save workout to local database
 */
export async function saveWorkoutLocally(workout: LocalWorkout): Promise<number | undefined> {
	return await db.workouts.add(workout);
}

/**
 * Get all local workouts
 */
export async function getLocalWorkouts(): Promise<LocalWorkout[]> {
	return await db.workouts.toArray();
}

/**
 * Get unsynced workouts
 */
export async function getUnsyncedWorkouts(): Promise<LocalWorkout[]> {
	return await db.workouts.where('synced').equals(0).toArray();
}

/**
 * Mark workout as synced
 */
export async function markWorkoutSynced(id: number): Promise<void> {
	await db.workouts.update(id, { synced: true });
}

/**
 * Cache exercise in local database
 */
export async function cacheExercise(exercise: LocalExercise): Promise<string> {
	return await db.exercises.put(exercise);
}

/**
 * Get cached exercise
 */
export async function getCachedExercise(id: string): Promise<LocalExercise | undefined> {
	return await db.exercises.get(id);
}

/**
 * Get all cached exercises
 */
export async function getAllCachedExercises(): Promise<LocalExercise[]> {
	return await db.exercises.toArray();
}

/**
 * Add operation to sync queue
 */
export async function queueSync(syncItem: PendingSync): Promise<number | undefined> {
	return await db.pendingSync.add(syncItem);
}

/**
 * Get all pending sync operations
 */
export async function getPendingSyncs(): Promise<PendingSync[]> {
	return await db.pendingSync.orderBy('timestamp').toArray();
}

/**
 * Remove sync operation from queue
 */
export async function removePendingSync(id: number): Promise<void> {
	await db.pendingSync.delete(id);
}

/**
 * Increment retry count for failed sync
 */
export async function incrementSyncRetry(id: number): Promise<void> {
	const item = await db.pendingSync.get(id);
	if (item) {
		await db.pendingSync.update(id, { retries: item.retries + 1 });
	}
}

/**
 * Clear all local data (for logout/reset)
 */
export async function clearAllLocalData(): Promise<void> {
	await db.workouts.clear();
	await db.exercises.clear();
	await db.pendingSync.clear();
}

/**
 * Clear only pending sync items
 */
export async function clearAllPendingSyncs(): Promise<void> {
	await db.pendingSync.clear();
}
