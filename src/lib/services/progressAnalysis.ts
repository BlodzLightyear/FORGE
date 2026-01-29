import type { Workout, MuscleGroup, Exercise } from '$lib/types';
import type {
	MuscleGroupStats,
	ProgressComparison,
	ProgressTrend,
	Achievement,
	AchievementType,
	Recommendation,
	RecommendationType,
	RadarChartData
} from '$lib/types/progress';
import { getMuscleLabel } from '$lib/utils/muscleIcons';

// All muscle groups for iteration
export const ALL_MUSCLE_GROUPS: MuscleGroup[] = [
	'chest',
	'back',
	'shoulders',
	'biceps',
	'triceps',
	'forearms',
	'core',
	'quads',
	'hamstrings',
	'glutes',
	'calves'
];

// ============================================================================
// E1RM Calculation (Epley Formula)
// ============================================================================

/**
 * Calculate estimated 1 rep max using Epley formula
 * e1RM = weight × (1 + reps/30)
 */
export function calculateE1RM(weight: number, reps: number): number {
	if (reps <= 0 || weight <= 0) return 0;
	if (reps === 1) return weight;
	return weight * (1 + reps / 30);
}

// ============================================================================
// Aggregate Stats by Muscle Group
// ============================================================================

/**
 * Aggregate workout data into stats per muscle group
 */
export function aggregateByMuscleGroup(
	workouts: Workout[],
	exerciseMap: Map<string, Exercise>
): Map<MuscleGroup, MuscleGroupStats> {
	const statsMap = new Map<MuscleGroup, MuscleGroupStats>();

	// Initialize all muscle groups with zero values
	for (const muscle of ALL_MUSCLE_GROUPS) {
		statsMap.set(muscle, {
			muscleGroup: muscle,
			totalVolume: 0,
			maxWeight: 0,
			estimatedMaxE1RM: 0,
			exerciseCount: 0,
			setCount: 0,
			avgRPE: null,
			workoutCount: 0
		});
	}

	// Track unique exercises per muscle
	const exercisesPerMuscle = new Map<MuscleGroup, Set<string>>();
	for (const muscle of ALL_MUSCLE_GROUPS) {
		exercisesPerMuscle.set(muscle, new Set());
	}

	// Process each workout
	for (const workout of workouts) {
		const musclesHitInWorkout = new Set<MuscleGroup>();

		for (const workoutExercise of workout.exercises) {
			const exercise = exerciseMap.get(workoutExercise.exerciseId);
			if (!exercise) continue;

			// Use primary muscle group (first in array)
			const primaryMuscle = exercise.muscleGroups[0];
			if (!primaryMuscle) continue;

			musclesHitInWorkout.add(primaryMuscle);
			exercisesPerMuscle.get(primaryMuscle)?.add(workoutExercise.exerciseId);

			const stats = statsMap.get(primaryMuscle)!;
			let totalRPE = 0;
			let rpeCount = 0;

			// Process completed sets
			for (const set of workoutExercise.sets) {
				if (!set.completed) continue;

				const weight = set.weight || 0;
				const reps = set.reps || 0;

				if (weight > 0 && reps > 0) {
					// Volume
					stats.totalVolume += weight * reps;

					// Max weight
					stats.maxWeight = Math.max(stats.maxWeight, weight);

					// E1RM
					const e1rm = calculateE1RM(weight, reps);
					stats.estimatedMaxE1RM = Math.max(stats.estimatedMaxE1RM, e1rm);
				}

				stats.setCount++;

				// RPE tracking
				if (set.rpe) {
					totalRPE += set.rpe;
					rpeCount++;
				}
			}

			// Update average RPE
			if (rpeCount > 0) {
				const exerciseAvgRPE = totalRPE / rpeCount;
				if (stats.avgRPE === null) {
					stats.avgRPE = exerciseAvgRPE;
				} else {
					// Running average
					stats.avgRPE = (stats.avgRPE + exerciseAvgRPE) / 2;
				}
			}
		}

		// Count workouts per muscle
		for (const muscle of musclesHitInWorkout) {
			const stats = statsMap.get(muscle)!;
			stats.workoutCount++;
		}
	}

	// Set exercise counts
	for (const [muscle, exercises] of exercisesPerMuscle) {
		const stats = statsMap.get(muscle)!;
		stats.exerciseCount = exercises.size;
	}

	return statsMap;
}

// ============================================================================
// Progress Comparison
// ============================================================================

/**
 * Determine trend based on percentage change
 */
export function determineTrend(percentageChange: number, hasPreviousData: boolean): ProgressTrend {
	if (!hasPreviousData) return 'new';
	if (percentageChange >= 5) return 'improving';
	if (percentageChange <= -5) return 'regressing';
	if (percentageChange >= -2 && percentageChange <= 2) return 'plateau';
	return 'maintaining';
}

/**
 * Compare current period stats with previous period
 */
export function compareProgressPeriods(
	current: Map<MuscleGroup, MuscleGroupStats>,
	previous: Map<MuscleGroup, MuscleGroupStats>
): ProgressComparison[] {
	const comparisons: ProgressComparison[] = [];

	for (const muscle of ALL_MUSCLE_GROUPS) {
		const currentStats = current.get(muscle)!;
		const previousStats = previous.get(muscle);

		let e1rmChange = 0;
		let volumeChange = 0;
		const hasPreviousData = previousStats && previousStats.estimatedMaxE1RM > 0;

		if (hasPreviousData && currentStats.estimatedMaxE1RM > 0) {
			e1rmChange =
				((currentStats.estimatedMaxE1RM - previousStats.estimatedMaxE1RM) /
					previousStats.estimatedMaxE1RM) *
				100;
			volumeChange =
				previousStats.totalVolume > 0
					? ((currentStats.totalVolume - previousStats.totalVolume) / previousStats.totalVolume) *
						100
					: 0;
		}

		const trend = determineTrend(e1rmChange, !!hasPreviousData);

		comparisons.push({
			muscleGroup: muscle,
			current: currentStats,
			previous: previousStats || null,
			e1rmChange,
			volumeChange,
			trend
		});
	}

	return comparisons;
}

// ============================================================================
// Achievement Detection
// ============================================================================

/**
 * Generate a unique achievement ID
 */
function generateAchievementId(type: AchievementType, muscle?: MuscleGroup): string {
	const timestamp = Date.now();
	return `${type}_${muscle || 'all'}_${timestamp}`;
}

/**
 * Get achievement message in Spanish
 */
function getAchievementMessage(
	type: AchievementType,
	muscle?: MuscleGroup,
	value?: number
): string {
	const muscleLabel = muscle ? getMuscleLabel(muscle) : '';

	switch (type) {
		case 'first_workout':
			return `Primera vez entrenando ${muscleLabel}`;
		case 'pr_set':
			return `Nuevo récord personal en ${muscleLabel}`;
		case 'milestone_5':
			return `+5% de fuerza en ${muscleLabel}`;
		case 'milestone_10':
			return `+10% de fuerza en ${muscleLabel}`;
		case 'milestone_20':
			return `+20% de fuerza en ${muscleLabel}`;
		case 'consistency':
			return `Entrenamiento consistente de ${muscleLabel}`;
		case 'balanced_training':
			return 'Entrenamiento equilibrado esta semana';
		default:
			return 'Logro desbloqueado';
	}
}

/**
 * Detect achievements from progress comparisons
 */
export function detectAchievements(
	comparisons: ProgressComparison[],
	previousAchievements: Achievement[] = []
): Achievement[] {
	const newAchievements: Achievement[] = [];
	const now = new Date();

	// Check for existing achievement types to avoid duplicates (within same period)
	const recentAchievementKeys = new Set(
		previousAchievements
			.filter((a) => now.getTime() - a.earnedAt.getTime() < 7 * 24 * 60 * 60 * 1000) // Last 7 days
			.map((a) => `${a.type}_${a.muscleGroup || 'all'}`)
	);

	for (const comparison of comparisons) {
		const { muscleGroup, current, previous, e1rmChange, trend } = comparison;

		// First workout for this muscle
		if (trend === 'new' && current.workoutCount > 0) {
			const key = `first_workout_${muscleGroup}`;
			if (!recentAchievementKeys.has(key)) {
				newAchievements.push({
					id: generateAchievementId('first_workout', muscleGroup),
					type: 'first_workout',
					muscleGroup,
					message: getAchievementMessage('first_workout', muscleGroup),
					earnedAt: now,
					acknowledged: false
				});
			}
		}

		// Milestone achievements (5%, 10%, 20%)
		if (trend === 'improving' && previous) {
			if (e1rmChange >= 20) {
				const key = `milestone_20_${muscleGroup}`;
				if (!recentAchievementKeys.has(key)) {
					newAchievements.push({
						id: generateAchievementId('milestone_20', muscleGroup),
						type: 'milestone_20',
						muscleGroup,
						value: Math.round(e1rmChange),
						message: getAchievementMessage('milestone_20', muscleGroup, e1rmChange),
						earnedAt: now,
						acknowledged: false
					});
				}
			} else if (e1rmChange >= 10) {
				const key = `milestone_10_${muscleGroup}`;
				if (!recentAchievementKeys.has(key)) {
					newAchievements.push({
						id: generateAchievementId('milestone_10', muscleGroup),
						type: 'milestone_10',
						muscleGroup,
						value: Math.round(e1rmChange),
						message: getAchievementMessage('milestone_10', muscleGroup, e1rmChange),
						earnedAt: now,
						acknowledged: false
					});
				}
			} else if (e1rmChange >= 5) {
				const key = `milestone_5_${muscleGroup}`;
				if (!recentAchievementKeys.has(key)) {
					newAchievements.push({
						id: generateAchievementId('milestone_5', muscleGroup),
						type: 'milestone_5',
						muscleGroup,
						value: Math.round(e1rmChange),
						message: getAchievementMessage('milestone_5', muscleGroup, e1rmChange),
						earnedAt: now,
						acknowledged: false
					});
				}
			}
		}

		// Consistency: 3+ workouts for a muscle in the period
		if (current.workoutCount >= 3) {
			const key = `consistency_${muscleGroup}`;
			if (!recentAchievementKeys.has(key)) {
				newAchievements.push({
					id: generateAchievementId('consistency', muscleGroup),
					type: 'consistency',
					muscleGroup,
					value: current.workoutCount,
					message: getAchievementMessage('consistency', muscleGroup),
					earnedAt: now,
					acknowledged: false
				});
			}
		}
	}

	// Balanced training: all major muscle groups worked
	const majorMuscles: MuscleGroup[] = ['chest', 'back', 'shoulders', 'quads', 'hamstrings'];
	const workedMajorMuscles = comparisons.filter(
		(c) => majorMuscles.includes(c.muscleGroup) && c.current.workoutCount > 0
	);
	if (workedMajorMuscles.length === majorMuscles.length) {
		const key = 'balanced_training_all';
		if (!recentAchievementKeys.has(key)) {
			newAchievements.push({
				id: generateAchievementId('balanced_training'),
				type: 'balanced_training',
				message: getAchievementMessage('balanced_training'),
				earnedAt: now,
				acknowledged: false
			});
		}
	}

	return newAchievements;
}

// ============================================================================
// Recommendations Generation
// ============================================================================

/**
 * Get recommendation title in Spanish
 */
function getRecommendationTitle(type: RecommendationType): string {
	switch (type) {
		case 'plateau_break':
			return 'Rompe el estancamiento';
		case 'frequency_increase':
			return 'Aumenta la frecuencia';
		case 'exercise_variety':
			return 'Prueba nuevos ejercicios';
		case 'neglected_muscle':
			return 'Músculo descuidado';
		default:
			return 'Recomendación';
	}
}

/**
 * Get recommendation message in Spanish
 */
function getRecommendationMessage(
	type: RecommendationType,
	muscle: MuscleGroup
): string {
	const muscleLabel = getMuscleLabel(muscle);

	switch (type) {
		case 'plateau_break':
			return `Tu ${muscleLabel} lleva tiempo sin mejorar. Prueba variar ejercicios, rep ranges o hacer una semana de descarga.`;
		case 'frequency_increase':
			return `Entrena ${muscleLabel} al menos 2 veces por semana para mejores resultados.`;
		case 'exercise_variety':
			return `Añade variedad a tu entrenamiento de ${muscleLabel} con nuevos ejercicios.`;
		case 'neglected_muscle':
			return `No has entrenado ${muscleLabel} recientemente. Considera añadirlo a tu rutina.`;
		default:
			return `Mejora tu entrenamiento de ${muscleLabel}`;
	}
}

/**
 * Generate recommendations based on progress comparisons
 */
export function generateRecommendations(
	comparisons: ProgressComparison[],
	allExercises: Exercise[]
): Recommendation[] {
	const recommendations: Recommendation[] = [];

	for (const comparison of comparisons) {
		const { muscleGroup, current, trend } = comparison;

		// Plateau detection
		if (trend === 'plateau') {
			const suggestedExercises = allExercises
				.filter((e) => e.muscleGroups[0] === muscleGroup)
				.slice(0, 3);

			recommendations.push({
				id: `rec_plateau_${muscleGroup}`,
				muscleGroup,
				type: 'plateau_break',
				title: getRecommendationTitle('plateau_break'),
				message: getRecommendationMessage('plateau_break', muscleGroup),
				suggestedExercises,
				priority: 'high'
			});
		}

		// Regressing muscle
		if (trend === 'regressing') {
			recommendations.push({
				id: `rec_regress_${muscleGroup}`,
				muscleGroup,
				type: 'frequency_increase',
				title: getRecommendationTitle('frequency_increase'),
				message: getRecommendationMessage('frequency_increase', muscleGroup),
				priority: 'high'
			});
		}

		// Neglected muscle (no workouts in current period)
		if (current.workoutCount === 0 && trend !== 'new') {
			const suggestedExercises = allExercises
				.filter((e) => e.muscleGroups[0] === muscleGroup)
				.slice(0, 3);

			recommendations.push({
				id: `rec_neglected_${muscleGroup}`,
				muscleGroup,
				type: 'neglected_muscle',
				title: getRecommendationTitle('neglected_muscle'),
				message: getRecommendationMessage('neglected_muscle', muscleGroup),
				suggestedExercises,
				priority: 'medium'
			});
		}

		// Low exercise variety
		if (current.exerciseCount === 1 && current.workoutCount >= 2) {
			const suggestedExercises = allExercises
				.filter((e) => e.muscleGroups[0] === muscleGroup)
				.slice(0, 3);

			recommendations.push({
				id: `rec_variety_${muscleGroup}`,
				muscleGroup,
				type: 'exercise_variety',
				title: getRecommendationTitle('exercise_variety'),
				message: getRecommendationMessage('exercise_variety', muscleGroup),
				suggestedExercises,
				priority: 'low'
			});
		}
	}

	// Sort by priority
	const priorityOrder = { high: 0, medium: 1, low: 2 };
	recommendations.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

	return recommendations;
}

// ============================================================================
// Chart Data Preparation
// ============================================================================

/**
 * Prepare data for radar chart visualization
 * Normalizes values to 0-100 scale for visual comparison
 */
export function prepareRadarChartData(
	current: Map<MuscleGroup, MuscleGroupStats>,
	previous: Map<MuscleGroup, MuscleGroupStats> | null
): RadarChartData {
	const labels: string[] = [];
	const currentValues: number[] = [];
	const previousValues: number[] = [];

	// Find max E1RM for normalization
	let maxE1RM = 0;
	for (const stats of current.values()) {
		maxE1RM = Math.max(maxE1RM, stats.estimatedMaxE1RM);
	}
	if (previous) {
		for (const stats of previous.values()) {
			maxE1RM = Math.max(maxE1RM, stats.estimatedMaxE1RM);
		}
	}

	// Normalize to 0-100 scale
	for (const muscle of ALL_MUSCLE_GROUPS) {
		labels.push(getMuscleLabel(muscle));

		const currentStats = current.get(muscle)!;
		const normalizedCurrent = maxE1RM > 0 ? (currentStats.estimatedMaxE1RM / maxE1RM) * 100 : 0;
		currentValues.push(Math.round(normalizedCurrent));

		if (previous) {
			const previousStats = previous.get(muscle);
			const normalizedPrevious =
				previousStats && maxE1RM > 0 ? (previousStats.estimatedMaxE1RM / maxE1RM) * 100 : 0;
			previousValues.push(Math.round(normalizedPrevious));
		}
	}

	return { labels, currentValues, previousValues };
}

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Get date N weeks ago
 */
export function getDateWeeksAgo(weeks: number): Date {
	const date = new Date();
	date.setDate(date.getDate() - weeks * 7);
	date.setHours(0, 0, 0, 0);
	return date;
}

/**
 * Filter workouts by date range
 */
export function filterWorkoutsByDateRange(
	workouts: Workout[],
	startDate: Date,
	endDate: Date
): Workout[] {
	return workouts.filter((workout) => {
		const workoutDate = new Date(workout.startedAt.seconds * 1000);
		return workoutDate >= startDate && workoutDate <= endDate;
	});
}

/**
 * Get trend color for UI
 */
export function getTrendColor(trend: ProgressTrend): string {
	switch (trend) {
		case 'improving':
			return 'text-success';
		case 'maintaining':
			return 'text-warning';
		case 'plateau':
			return 'text-orange-500';
		case 'regressing':
			return 'text-error';
		case 'new':
			return 'text-info';
		default:
			return 'text-base-content';
	}
}

/**
 * Get trend icon for UI
 */
export function getTrendIcon(trend: ProgressTrend): string {
	switch (trend) {
		case 'improving':
			return '↗';
		case 'maintaining':
			return '→';
		case 'plateau':
			return '↔';
		case 'regressing':
			return '↘';
		case 'new':
			return '✦';
		default:
			return '•';
	}
}

/**
 * Get trend label in Spanish
 */
export function getTrendLabel(trend: ProgressTrend): string {
	switch (trend) {
		case 'improving':
			return 'Mejorando';
		case 'maintaining':
			return 'Manteniendo';
		case 'plateau':
			return 'Estancado';
		case 'regressing':
			return 'Bajando';
		case 'new':
			return 'Nuevo';
		default:
			return '';
	}
}
