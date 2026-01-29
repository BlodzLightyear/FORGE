<script lang="ts">
	import type { Workout } from '$lib/types';
	import { formatDuration, formatDate } from '$lib/utils/helpers';
	import Card from '$lib/components/ui/Card.svelte';

	interface Props {
		workout: Workout;
		onclick?: () => void;
		showDate?: boolean;
		class?: string;
	}

	let { workout, onclick, showDate = true, class: className = '' }: Props = $props();

	const totalSets = $derived(
		workout.exercises.reduce((sum, ex) => sum + ex.sets.length, 0)
	);

	const completedSets = $derived(
		workout.exercises.reduce((sum, ex) => sum + ex.sets.filter((s) => s.completed).length, 0)
	);

	const isCompleted = $derived(!!workout.completedAt);
	const progress = $derived(totalSets > 0 ? (completedSets / totalSets) * 100 : 0);
</script>

<Card variant="hover" clickable={!!onclick} {onclick} class={className}>
	<div class="card-body p-4">
		<!-- Header -->
		<div class="flex items-start justify-between mb-3">
			<div class="flex-1">
				<h3 class="card-title text-base md:text-lg mb-1">
					{workout.name}
					{#if !isCompleted}
						<span class="badge badge-primary badge-sm">En progreso</span>
					{/if}
				</h3>
				{#if showDate && workout.startedAt}
					<p class="text-xs text-base-content/60">
						{formatDate(workout.startedAt)}
					</p>
				{/if}
			</div>
			{#if isCompleted}
				<div class="text-2xl">✅</div>
			{:else}
				<div class="text-2xl animate-pulse-slow">💪</div>
			{/if}
		</div>

		<!-- Stats Grid -->
		<div class="grid grid-cols-3 gap-2 mb-3">
			<div class="bg-base-300 rounded-lg p-2 text-center">
				<div class="text-xs text-base-content/60">Ejercicios</div>
				<div class="text-lg font-bold text-primary">{workout.exercises.length}</div>
			</div>
			<div class="bg-base-300 rounded-lg p-2 text-center">
				<div class="text-xs text-base-content/60">Sets</div>
				<div class="text-lg font-bold text-accent">{totalSets}</div>
			</div>
			<div class="bg-base-300 rounded-lg p-2 text-center">
				<div class="text-xs text-base-content/60">Tiempo</div>
				<div class="text-lg font-bold text-secondary">
					{workout.duration ? formatDuration(workout.duration) : '--:--'}
				</div>
			</div>
		</div>

		<!-- Progress Bar (if not completed) -->
		{#if !isCompleted && totalSets > 0}
			<div class="mb-3">
				<div class="flex justify-between text-xs mb-1">
					<span>Progreso</span>
					<span>{completedSets}/{totalSets} sets</span>
				</div>
				<progress class="progress progress-primary w-full" value={progress} max="100"></progress>
			</div>
		{/if}

		<!-- Exercise Pills -->
		<div class="flex flex-wrap gap-1">
			{#each workout.exercises.slice(0, 3) as exercise}
				<span class="badge badge-sm badge-outline">{exercise.exerciseName}</span>
			{/each}
			{#if workout.exercises.length > 3}
				<span class="badge badge-sm badge-ghost">+{workout.exercises.length - 3}</span>
			{/if}
		</div>

		<!-- Notes (if any) -->
		{#if workout.notes}
			<div class="mt-3 pt-3 border-t border-base-300">
				<p class="text-xs text-base-content/70 line-clamp-2">
					{workout.notes}
				</p>
			</div>
		{/if}

		<!-- Sync Status -->
		{#if !workout.synced}
			<div class="mt-2">
				<span class="badge badge-warning badge-xs gap-1">
					<svg
						class="w-3 h-3 animate-spin"
						xmlns="http://www.w3.org/2000/svg"
						fill="none"
						viewBox="0 0 24 24"
					>
						<circle
							class="opacity-25"
							cx="12"
							cy="12"
							r="10"
							stroke="currentColor"
							stroke-width="4"
						></circle>
						<path
							class="opacity-75"
							fill="currentColor"
							d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
						></path>
					</svg>
					Pendiente de sincronizar
				</span>
			</div>
		{/if}
	</div>
</Card>
