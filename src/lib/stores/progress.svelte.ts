import type { Workout, MuscleGroup, Exercise } from '$lib/types';
import type {
	MuscleGroupStats,
	ProgressComparison,
	Achievement,
	Recommendation,
	RadarChartData
} from '$lib/types/progress';
import {
	aggregateByMuscleGroup,
	compareProgressPeriods,
	detectAchievements,
	generateRecommendations,
	prepareRadarChartData,
	getDateWeeksAgo,
	filterWorkoutsByDateRange,
	ALL_MUSCLE_GROUPS
} from '$lib/services/progressAnalysis';
import { getUserWorkouts } from '$lib/firebase/firestore';
import { exercises as exerciseData } from '$lib/data/exercises';

// ============================================================================
// Progress Store using Svelte 5 Runes
// ============================================================================

class ProgressStore {
	// Loading state
	loading = $state(true);
	error = $state<string | null>(null);

	// Raw data
	private workouts = $state<Workout[]>([]);
	private exerciseMap = $state<Map<string, Exercise>>(new Map());

	// Computed stats by period
	currentStats = $state<Map<MuscleGroup, MuscleGroupStats>>(new Map());
	previousStats = $state<Map<MuscleGroup, MuscleGroupStats>>(new Map());

	// Comparisons
	comparisons = $state<ProgressComparison[]>([]);

	// Derived filtered lists
	improvingMuscles = $derived(
		this.comparisons.filter((c) => c.trend === 'improving')
	);

	maintainingMuscles = $derived(
		this.comparisons.filter((c) => c.trend === 'maintaining')
	);

	plateauMuscles = $derived(
		this.comparisons.filter((c) => c.trend === 'plateau')
	);

	regressingMuscles = $derived(
		this.comparisons.filter((c) => c.trend === 'regressing')
	);

	newMuscles = $derived(
		this.comparisons.filter((c) => c.trend === 'new' && c.current.workoutCount > 0)
	);

	// Muscles needing attention (plateau or regressing)
	needsAttention = $derived(
		this.comparisons.filter((c) => c.trend === 'plateau' || c.trend === 'regressing')
	);

	// Achievements
	achievements = $state<Achievement[]>([]);
	unacknowledgedAchievements = $derived(
		this.achievements.filter((a) => !a.acknowledged)
	);

	// Recommendations
	recommendations = $state<Recommendation[]>([]);

	// Chart data
	radarChartData = $state<RadarChartData>({ labels: [], currentValues: [], previousValues: [] });

	// Top performers (sorted by improvement)
	topImproving = $derived(
		[...this.comparisons]
			.filter((c) => c.trend === 'improving' && c.e1rmChange > 0)
			.sort((a, b) => b.e1rmChange - a.e1rmChange)
			.slice(0, 3)
	);

	// Best muscle by E1RM
	strongestMuscle = $derived(() => {
		let max: ProgressComparison | null = null;
		for (const c of this.comparisons) {
			if (!max || c.current.estimatedMaxE1RM > max.current.estimatedMaxE1RM) {
				max = c;
			}
		}
		return max;
	});

	constructor() {
		// Build exercise map from local data
		this.exerciseMap = new Map(exerciseData.map((e) => [e.id, e as unknown as Exercise]));
	}

	/**
	 * Load and calculate progress data for a user
	 */
	async loadData(userId: string): Promise<void> {
		this.loading = true;
		this.error = null;

		try {
			// Fetch workouts (last 100 for 8 weeks of data)
			const allWorkouts = await getUserWorkouts(userId, 100);
			this.workouts = allWorkouts;

			// Calculate stats
			this.calculateStats();

			// Detect achievements
			this.achievements = detectAchievements(this.comparisons, this.achievements);

			// Generate recommendations
			this.recommendations = generateRecommendations(
				this.comparisons,
				exerciseData as unknown as Exercise[]
			);

		} catch (err) {
			console.error('Error loading progress data:', err);
			this.error = 'Error cargando datos de progreso';
		} finally {
			this.loading = false;
		}
	}

	/**
	 * Recalculate stats from loaded workouts
	 */
	calculateStats(): void {
		const now = new Date();
		const fourWeeksAgo = getDateWeeksAgo(4);
		const eightWeeksAgo = getDateWeeksAgo(8);

		// Filter workouts by period
		const currentWorkouts = filterWorkoutsByDateRange(this.workouts, fourWeeksAgo, now);
		const previousWorkouts = filterWorkoutsByDateRange(this.workouts, eightWeeksAgo, fourWeeksAgo);

		// Aggregate stats
		this.currentStats = aggregateByMuscleGroup(currentWorkouts, this.exerciseMap);
		this.previousStats = aggregateByMuscleGroup(previousWorkouts, this.exerciseMap);

		// Compare periods
		this.comparisons = compareProgressPeriods(this.currentStats, this.previousStats);

		// Prepare chart data
		this.radarChartData = prepareRadarChartData(this.currentStats, this.previousStats);
	}

	/**
	 * Mark an achievement as acknowledged
	 */
	acknowledgeAchievement(id: string): void {
		const achievement = this.achievements.find((a) => a.id === id);
		if (achievement) {
			achievement.acknowledged = true;
		}
	}

	/**
	 * Acknowledge all achievements
	 */
	acknowledgeAllAchievements(): void {
		for (const achievement of this.achievements) {
			achievement.acknowledged = true;
		}
	}

	/**
	 * Get comparison for a specific muscle group
	 */
	getComparisonForMuscle(muscle: MuscleGroup): ProgressComparison | undefined {
		return this.comparisons.find((c) => c.muscleGroup === muscle);
	}

	/**
	 * Get stats for a specific muscle group
	 */
	getCurrentStatsForMuscle(muscle: MuscleGroup): MuscleGroupStats | undefined {
		return this.currentStats.get(muscle);
	}

	/**
	 * Get recommendations for a specific muscle group
	 */
	getRecommendationsForMuscle(muscle: MuscleGroup): Recommendation[] {
		return this.recommendations.filter((r) => r.muscleGroup === muscle);
	}

	/**
	 * Check if any data is available
	 */
	get hasData(): boolean {
		return this.comparisons.some((c) => c.current.workoutCount > 0);
	}

	/**
	 * Get total volume for current period
	 */
	get totalCurrentVolume(): number {
		let total = 0;
		for (const stats of this.currentStats.values()) {
			total += stats.totalVolume;
		}
		return total;
	}

	/**
	 * Get total volume for previous period
	 */
	get totalPreviousVolume(): number {
		let total = 0;
		for (const stats of this.previousStats.values()) {
			total += stats.totalVolume;
		}
		return total;
	}

	/**
	 * Get overall volume change percentage
	 */
	get overallVolumeChange(): number {
		if (this.totalPreviousVolume === 0) return 0;
		return ((this.totalCurrentVolume - this.totalPreviousVolume) / this.totalPreviousVolume) * 100;
	}

	/**
	 * Reset store state
	 */
	reset(): void {
		this.loading = true;
		this.error = null;
		this.workouts = [];
		this.currentStats = new Map();
		this.previousStats = new Map();
		this.comparisons = [];
		this.achievements = [];
		this.recommendations = [];
		this.radarChartData = { labels: [], currentValues: [], previousValues: [] };
	}
}

export const progressStore = new ProgressStore();
