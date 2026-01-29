import type { MuscleGroup } from '$lib/types';

// Emoji icons for each muscle group
export const muscleGroupIcons: Record<MuscleGroup, string> = {
	chest: '🫁',
	back: '🔙',
	shoulders: '🎯',
	biceps: '💪',
	triceps: '🦾',
	forearms: '✊',
	core: '⚡',
	quads: '🦵',
	hamstrings: '🍗',
	glutes: '🍑',
	calves: '🦶'
};

// Spanish labels for muscle groups
export const muscleGroupLabels: Record<MuscleGroup, string> = {
	chest: 'Pecho',
	back: 'Espalda',
	shoulders: 'Hombros',
	biceps: 'Bíceps',
	triceps: 'Tríceps',
	forearms: 'Antebrazos',
	core: 'Core',
	quads: 'Cuádriceps',
	hamstrings: 'Femorales',
	glutes: 'Glúteos',
	calves: 'Gemelos'
};

// Colors for muscle groups (for badges and highlights)
export const muscleGroupColors: Record<MuscleGroup, string> = {
	chest: 'bg-red-500/20 text-red-400 border-red-500/30',
	back: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
	shoulders: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
	biceps: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
	triceps: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30',
	forearms: 'bg-violet-500/20 text-violet-400 border-violet-500/30',
	core: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
	quads: 'bg-green-500/20 text-green-400 border-green-500/30',
	hamstrings: 'bg-teal-500/20 text-teal-400 border-teal-500/30',
	glutes: 'bg-pink-500/20 text-pink-400 border-pink-500/30',
	calves: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30'
};

// Get icon for a muscle group
export function getMuscleIcon(muscleGroup: MuscleGroup): string {
	return muscleGroupIcons[muscleGroup] || '💪';
}

// Get label for a muscle group
export function getMuscleLabel(muscleGroup: MuscleGroup): string {
	return muscleGroupLabels[muscleGroup] || muscleGroup;
}

// Get color classes for a muscle group
export function getMuscleColor(muscleGroup: MuscleGroup): string {
	return muscleGroupColors[muscleGroup] || 'bg-base-300 text-base-content';
}

// Get the primary muscle group from an array (first one)
export function getPrimaryMuscle(muscleGroups: MuscleGroup[]): MuscleGroup {
	return muscleGroups[0] || 'chest';
}

// Get combined icon for multiple muscle groups
export function getCombinedMuscleIcon(muscleGroups: MuscleGroup[]): string {
	if (!muscleGroups || muscleGroups.length === 0) return '💪';
	if (muscleGroups.length === 1) return getMuscleIcon(muscleGroups[0]);

	// For multiple groups, return the primary one
	return getMuscleIcon(muscleGroups[0]);
}

// Body part categories for filtering
export type BodyPartCategory = 'upper' | 'lower' | 'core' | 'arms';

export const bodyPartCategories: Record<BodyPartCategory, MuscleGroup[]> = {
	upper: ['chest', 'back', 'shoulders'],
	arms: ['biceps', 'triceps', 'forearms'],
	core: ['core'],
	lower: ['quads', 'hamstrings', 'glutes', 'calves']
};

// Get body part category for a muscle group
export function getBodyPartCategory(muscleGroup: MuscleGroup): BodyPartCategory {
	for (const [category, muscles] of Object.entries(bodyPartCategories) as [BodyPartCategory, MuscleGroup[]][]) {
		if (muscles.includes(muscleGroup)) {
			return category;
		}
	}
	return 'upper';
}
