import type { Timestamp } from 'firebase/firestore';

// Re-export progress types
export * from './types/progress';

// ============================================================================
// User Types
// ============================================================================

export interface User {
	uid: string;
	email: string;
	displayName: string;
	nickname?: string | null;
	photoURL?: string | null;
	weight?: number | null; // kg
	height?: number | null; // cm
	onboardingCompleted?: boolean;
	createdAt: Timestamp;
	settings: UserSettings;
	stats: UserStats;
	following: string[]; // user UIDs
	followers: string[]; // user UIDs
	storagePaths?: string[]; // Track uploaded file paths for deletion without CORS
}

export interface UserSettings {
	weightUnit: 'kg' | 'lb';
	theme: 'light' | 'dark' | 'system';
	restTimerDefault: number; // seconds (180 for powerlifting as per user choice)
}

export interface UserStats {
	totalWorkouts: number;
	currentStreak: number;
	longestStreak: number;
}

// ============================================================================
// Workout Types
// ============================================================================

export interface Workout {
	id: string;
	userId: string;
	name: string;
	startedAt: Timestamp;
	completedAt?: Timestamp;
	duration?: number; // seconds
	exercises: WorkoutExercise[];
	notes?: string;
	isPublic: boolean;
	synced: boolean; // for offline tracking
}

export interface WorkoutExercise {
	exerciseId: string;
	exerciseName: string;
	sets: ExerciseSet[];
	notes?: string;
}

export interface ExerciseSet {
	setNumber: number;
	reps?: number;
	weight?: number;
	duration?: number; // for timed exercises
	restTime?: number;
	completed: boolean;
	rpe?: number; // Rate of Perceived Exertion 1-10
}

// ============================================================================
// Exercise Library Types
// ============================================================================

export interface Exercise {
	id: string;
	name: string;
	description: string;
	instructions: string[];
	muscleGroups: MuscleGroup[];
	equipment: Equipment[];
	difficulty: 'beginner' | 'intermediate' | 'advanced';
	mediaUrls: ExerciseMedia;
	tips: string[];
}

export interface ExerciseMedia {
	thumbnail: string; // ImageKit URL
	video?: string; // Cloudflare R2 URL
	gif?: string; // Cloudflare R2 URL
}

export type MuscleGroup =
	| 'chest'
	| 'back'
	| 'shoulders'
	| 'biceps'
	| 'triceps'
	| 'forearms'
	| 'core'
	| 'quads'
	| 'hamstrings'
	| 'glutes'
	| 'calves';

export type Equipment =
	| 'barbell'
	| 'dumbbell'
	| 'cable'
	| 'machine'
	| 'bodyweight'
	| 'kettlebell'
	| 'bands'
	| 'other';

// ============================================================================
// Custom Template Types
// ============================================================================

export interface CustomTemplate {
	id: string;
	userId: string;
	name: string;
	icon: string;
	description?: string;
	exercises: TemplateExercise[];
	createdAt: Timestamp;
	updatedAt: Timestamp;
}

export interface TemplateExercise {
	id: string;
	name: string;
	sets: number;
}

// ============================================================================
// Social/Feed Types
// ============================================================================

export interface FeedItem {
	id: string;
	type: 'workout_completed' | 'personal_record' | 'streak_milestone';
	authorId: string;
	authorName: string;
	authorPhoto?: string;
	workoutId?: string;
	content: string;
	createdAt: Timestamp;
	likes: string[]; // user UIDs
	comments: FeedComment[];
}

export interface FeedComment {
	id: string;
	authorId: string;
	authorName: string;
	authorPhoto?: string;
	content: string;
	createdAt: Timestamp;
}

// ============================================================================
// Local Database Types (Dexie)
// ============================================================================

export interface LocalWorkout {
	id?: number;
	firestoreId?: string;
	data: Workout;
	synced: boolean;
	lastModified: number;
}

export interface LocalExercise {
	id: string;
	data: Exercise;
	cachedAt: number;
}

export interface PendingSync {
	id?: number;
	type: 'create' | 'update' | 'delete';
	collection: string;
	docId: string;
	data: unknown;
	timestamp: number;
	retries: number;
}

// ============================================================================
// Chat/Messaging Types
// ============================================================================

export interface Chat {
	id: string;
	participants: string[]; // user UIDs (always 2 for direct messages)
	participantNames: Record<string, string>; // uid -> displayName
	participantPhotos: Record<string, string | null>; // uid -> photoURL
	lastMessage?: string;
	lastMessageSenderId?: string;
	lastMessageAt?: Timestamp;
	createdAt: Timestamp;
}

export interface ChatMessage {
	id: string;
	chatId: string;
	senderId: string;
	senderName: string;
	senderPhoto?: string | null;
	content: string;
	createdAt: Timestamp;
	read: boolean;
}
