import type { Workout, WorkoutExercise, ExerciseSet } from '$lib/types';
import { generateId } from '$lib/utils/helpers';
import { saveWorkoutLocally, queueSync, removePendingSync, getPendingSyncs } from '$lib/db/dexie';
import { saveWorkout, updateUserData } from '$lib/firebase/firestore';
import { authStore } from './auth.svelte';

// ============================================================================
// Workout Store using Svelte 5 Runes
// ============================================================================

class WorkoutStore {
	activeWorkout = $state<Workout | null>(null);
	lastCompletedWorkout = $state<Workout | null>(null);
	isActive = $derived(this.activeWorkout !== null);
	startTime = $state<number | null>(null);
	elapsedTime = $state(0);
	restTimerActive = $state(false);
	restTimeRemaining = $state(0);

	private intervalId: number | null = null;
	private restIntervalId: number | null = null;

	// Start a new workout
	startWorkout(name: string) {
		const now = Date.now();
		this.startTime = now;
		this.activeWorkout = {
			id: generateId(),
			userId: authStore.uid || '',
			name,
			startedAt: { seconds: Math.floor(now / 1000), nanoseconds: 0 } as any,
			exercises: [],
			isPublic: false,
			synced: false
		};

		// Start elapsed time counter
		this.startElapsedTimer();
	}

	// Add exercise to current workout
	addExercise(exerciseId: string, exerciseName: string) {
		if (!this.activeWorkout) return;

		const newExercise: WorkoutExercise = {
			exerciseId,
			exerciseName,
			sets: []
		};

		this.activeWorkout.exercises.push(newExercise);
	}

	// Add set to exercise
	addSet(exerciseIndex: number, set: Partial<ExerciseSet>) {
		if (!this.activeWorkout) return;

		const exercise = this.activeWorkout.exercises[exerciseIndex];
		if (!exercise) return;

		const newSet: ExerciseSet = {
			setNumber: exercise.sets.length + 1,
			reps: set.reps,
			weight: set.weight,
			duration: set.duration,
			restTime: set.restTime,
			completed: set.completed || false,
			rpe: set.rpe
		};

		exercise.sets.push(newSet);
	}

	// Update existing set
	updateSet(exerciseIndex: number, setIndex: number, updates: Partial<ExerciseSet>) {
		if (!this.activeWorkout) return;

		const set = this.activeWorkout.exercises[exerciseIndex]?.sets[setIndex];
		if (!set) return;

		Object.assign(set, updates);
	}

	// Remove set from exercise
	removeSet(exerciseIndex: number, setIndex: number) {
		if (!this.activeWorkout) return;

		const exercise = this.activeWorkout.exercises[exerciseIndex];
		if (!exercise || exercise.sets.length <= 1) return;

		// Remove the set
		exercise.sets.splice(setIndex, 1);

		// Renumber remaining sets
		exercise.sets.forEach((set, idx) => {
			set.setNumber = idx + 1;
		});
	}

	// Remove exercise from workout
	removeExercise(exerciseIndex: number) {
		if (!this.activeWorkout) return;

		this.activeWorkout.exercises.splice(exerciseIndex, 1);
	}

	// Start rest timer
	startRestTimer(seconds: number = 180) {
		this.restTimerActive = true;
		this.restTimeRemaining = seconds;

		if (this.restIntervalId) clearInterval(this.restIntervalId);

		this.restIntervalId = window.setInterval(() => {
			this.restTimeRemaining--;
			if (this.restTimeRemaining <= 0) {
				this.stopRestTimer();
			}
		}, 1000);
	}

	// Stop rest timer
	stopRestTimer() {
		this.restTimerActive = false;
		this.restTimeRemaining = 0;
		if (this.restIntervalId) {
			clearInterval(this.restIntervalId);
			this.restIntervalId = null;
		}
	}

	// Complete workout and save - returns the completed workout data for summary
	async completeWorkout(notes?: string): Promise<Workout | null> {
		if (!this.activeWorkout) return null;

		const now = Date.now();
		this.activeWorkout.completedAt = { seconds: Math.floor(now / 1000), nanoseconds: 0 } as any;
		this.activeWorkout.duration = this.elapsedTime;
		if (notes) this.activeWorkout.notes = notes;

		// Ensure userId is set (use current auth if not set at workout start)
		if (!this.activeWorkout.userId && authStore.uid) {
			this.activeWorkout.userId = authStore.uid;
		}

		// Create a plain object copy to avoid Svelte proxy issues with IndexedDB/Firestore
		const workoutData: Workout = JSON.parse(JSON.stringify(this.activeWorkout));

		// Save to local database first (offline-first)
		await saveWorkoutLocally({
			data: workoutData,
			synced: false,
			lastModified: Date.now()
		});

		// Try to sync immediately if online
		let syncSucceeded = false;
		if (navigator.onLine && authStore.uid) {
			try {
				// Save workout to Firestore
				await saveWorkout(authStore.uid, workoutData);
				syncSucceeded = true;

				// Update user stats
				const currentStats = authStore.userData?.stats || {
					totalWorkouts: 0,
					currentStreak: 0,
					longestStreak: 0
				};

				const newTotalWorkouts = currentStats.totalWorkouts + 1;

				// Calculate streak (simplified - workout today continues streak)
				const newStreak = currentStats.currentStreak + 1;
				const newLongestStreak = Math.max(currentStats.longestStreak, newStreak);

				const updatedStats = {
					totalWorkouts: newTotalWorkouts,
					currentStreak: newStreak,
					longestStreak: newLongestStreak
				};

				await updateUserData(authStore.uid, { stats: updatedStats });

				// Update local auth store
				authStore.updateLocalUserData({ stats: updatedStats });
			} catch (error) {
				console.error('Failed to sync workout:', error);
				syncSucceeded = false;
			}
		}

		// Only queue for sync if the direct save failed or we're offline
		if (!syncSucceeded) {
			await queueSync({
				type: 'create',
				collection: 'workouts',
				docId: workoutData.id,
				data: workoutData,
				timestamp: Date.now(),
				retries: 0
			});
		}

		this.stopElapsedTimer();
		this.stopRestTimer();

		// Store the completed workout for summary page
		this.lastCompletedWorkout = workoutData;

		this.activeWorkout = null;
		this.startTime = null;
		this.elapsedTime = 0;

		return workoutData;
	}

	// Clear the last completed workout (after viewing summary)
	clearLastCompleted() {
		this.lastCompletedWorkout = null;
	}

	// Cancel active workout
	cancelWorkout() {
		this.stopElapsedTimer();
		this.stopRestTimer();
		this.activeWorkout = null;
		this.startTime = null;
		this.elapsedTime = 0;
	}

	// Private: Start elapsed time counter
	private startElapsedTimer() {
		if (this.intervalId) clearInterval(this.intervalId);

		this.intervalId = window.setInterval(() => {
			if (this.startTime) {
				this.elapsedTime = Math.floor((Date.now() - this.startTime) / 1000);
			}
		}, 1000);
	}

	// Private: Stop elapsed time counter
	private stopElapsedTimer() {
		if (this.intervalId) {
			clearInterval(this.intervalId);
			this.intervalId = null;
		}
	}
}

// Export singleton instance
export const workoutStore = new WorkoutStore();
