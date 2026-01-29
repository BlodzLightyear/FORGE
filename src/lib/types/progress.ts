import type { MuscleGroup, Exercise } from '../types';

// ============================================================================
// Muscle Group Statistics
// ============================================================================

export interface MuscleGroupStats {
	muscleGroup: MuscleGroup;
	totalVolume: number; // kg * reps
	maxWeight: number; // highest weight used
	estimatedMaxE1RM: number; // Epley formula max
	exerciseCount: number; // unique exercises
	setCount: number; // total sets
	avgRPE: number | null; // average RPE if available
	workoutCount: number; // workouts hitting this muscle
}

// ============================================================================
// Progress Comparison
// ============================================================================

export type ProgressTrend = 'improving' | 'maintaining' | 'plateau' | 'regressing' | 'new';

export interface ProgressComparison {
	muscleGroup: MuscleGroup;
	current: MuscleGroupStats;
	previous: MuscleGroupStats | null;
	e1rmChange: number; // percentage change
	volumeChange: number; // percentage change
	trend: ProgressTrend;
}

// ============================================================================
// Achievements
// ============================================================================

export type AchievementType =
	| 'first_workout' // First time training a muscle
	| 'pr_set' // New personal record
	| 'milestone_5' // 5% improvement
	| 'milestone_10' // 10% improvement
	| 'milestone_20' // 20% improvement
	| 'consistency' // 3+ sessions in 2 weeks for a muscle
	| 'balanced_training'; // All muscles worked in a week

export interface Achievement {
	id: string;
	type: AchievementType;
	muscleGroup?: MuscleGroup;
	value?: number; // e.g., percentage improvement
	message: string;
	earnedAt: Date;
	acknowledged: boolean;
}

// ============================================================================
// Recommendations
// ============================================================================

export type RecommendationType =
	| 'plateau_break' // Suggestions to break a plateau
	| 'frequency_increase' // Train more often
	| 'exercise_variety' // Try different exercises
	| 'neglected_muscle'; // Haven't trained in a while

export interface Recommendation {
	id: string;
	muscleGroup: MuscleGroup;
	type: RecommendationType;
	title: string;
	message: string;
	suggestedExercises?: Exercise[];
	priority: 'high' | 'medium' | 'low';
}

// ============================================================================
// Chart Data
// ============================================================================

export interface RadarChartData {
	labels: string[];
	currentValues: number[];
	previousValues: number[];
}

// ============================================================================
// Progress Period
// ============================================================================

export interface ProgressPeriod {
	startDate: Date;
	endDate: Date;
	label: string;
}
