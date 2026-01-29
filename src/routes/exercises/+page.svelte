<script lang="ts">
	import type { MuscleGroup } from '$lib/types';
	import PageHeader from '$lib/components/ui/PageHeader.svelte';
	import MuscleBadge from '$lib/components/ui/MuscleBadge.svelte';
	import {
		exercises,
		filterExercises,
		difficultyLabels,
		equipmentLabels
	} from '$lib/data/exercises';
	import { getMuscleIcon, getMuscleLabel } from '$lib/utils/muscleIcons';

	let searchQuery = $state('');
	let selectedMuscle = $state<MuscleGroup | 'all'>('all');

	const muscleGroups: (MuscleGroup | 'all')[] = [
		'all',
		'chest',
		'back',
		'shoulders',
		'biceps',
		'triceps',
		'quads',
		'hamstrings',
		'glutes',
		'calves',
		'core'
	];

	let filteredExercises = $derived(filterExercises(searchQuery, selectedMuscle));

	function getDifficultyColor(difficulty: string) {
		switch (difficulty) {
			case 'beginner':
				return 'badge-success';
			case 'intermediate':
				return 'badge-warning';
			case 'advanced':
				return 'badge-error';
			default:
				return 'badge-neutral';
		}
	}

	function getMuscleFilterIcon(muscle: MuscleGroup | 'all'): string {
		if (muscle === 'all') return '🏋️';
		return getMuscleIcon(muscle);
	}

	function getMuscleFilterLabel(muscle: MuscleGroup | 'all'): string {
		if (muscle === 'all') return 'Todos';
		return getMuscleLabel(muscle);
	}
</script>

<PageHeader title="Biblioteca de Ejercicios" subtitle="{exercises.length} ejercicios disponibles" showBack />

<div class="page-container">
	<!-- Búsqueda y Filtros -->
	<div class="card bg-base-200 shadow-card mb-6 animate-slide-up">
		<div class="card-body p-5">
			<!-- Búsqueda -->
			<div class="form-control mb-4">
				<label class="label">
					<span class="label-text font-semibold">Buscar ejercicio</span>
				</label>
				<div class="relative">
					<input
						type="text"
						placeholder="Nombre del ejercicio..."
						class="input input-bordered input-lg w-full pr-10"
						bind:value={searchQuery}
					/>
					{#if searchQuery}
						<button
							onclick={() => (searchQuery = '')}
							class="absolute right-3 top-1/2 -translate-y-1/2 btn btn-ghost btn-xs btn-circle"
						>
							✕
						</button>
					{/if}
				</div>
			</div>

			<!-- Filtro por Grupo Muscular -->
			<div class="form-control">
				<label class="label">
					<span class="label-text font-semibold">Filtrar por músculo</span>
				</label>
				<div class="flex gap-2 flex-wrap">
					{#each muscleGroups as muscle}
						<button
							class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200 {selectedMuscle === muscle ? 'bg-primary text-primary-content shadow-lg shadow-primary/25' : 'bg-base-100 hover:bg-base-300 text-base-content'}"
							onclick={() => (selectedMuscle = muscle)}
						>
							<span>{getMuscleFilterIcon(muscle)}</span>
							<span>{getMuscleFilterLabel(muscle)}</span>
						</button>
					{/each}
				</div>
			</div>
		</div>
	</div>

	<!-- Resultados -->
	<div class="mb-4 flex items-center justify-between">
		<p class="text-sm font-semibold text-base-content/70">
			{filteredExercises.length} ejercicio{filteredExercises.length !== 1 ? 's' : ''} encontrado{filteredExercises.length !== 1 ? 's' : ''}
		</p>
		{#if searchQuery || selectedMuscle !== 'all'}
			<button
				onclick={() => {
					searchQuery = '';
					selectedMuscle = 'all';
				}}
				class="btn btn-ghost btn-xs"
			>
				Limpiar filtros
			</button>
		{/if}
	</div>

	<!-- Lista de Ejercicios -->
	<div class="space-y-4">
		{#each filteredExercises as exercise}
			<a
				href="/exercises/{exercise.id}"
				class="card bg-base-200 shadow-card hover:shadow-card-hover transition-all duration-300 hover:scale-[1.01] tap-highlight-none"
			>
				<div class="card-body p-5">
					<div class="flex justify-between items-start gap-4">
						<div class="flex-1">
							<h3 class="font-bold text-lg md:text-xl mb-2">{exercise.name}</h3>
							<p class="text-sm text-base-content/60 line-clamp-2 mb-3">
								{exercise.description}
							</p>
							<div class="flex gap-1.5 flex-wrap">
								{#each exercise.muscleGroups.slice(0, 3) as muscle}
									<MuscleBadge {muscle} size="xs" />
								{/each}
								{#if exercise.muscleGroups.length > 3}
									<span class="px-2 py-0.5 text-xs text-base-content/60 bg-base-300 rounded-full">
										+{exercise.muscleGroups.length - 3}
									</span>
								{/if}
								<span class="px-2 py-0.5 text-xs font-medium text-base-content/70 bg-base-300 rounded-full">
									{equipmentLabels[exercise.equipment]}
								</span>
							</div>
						</div>
						<div class="flex flex-col items-end gap-2">
							<div class="badge badge-md {getDifficultyColor(exercise.difficulty)} font-semibold">
								{difficultyLabels[exercise.difficulty]}
							</div>
							<svg
								xmlns="http://www.w3.org/2000/svg"
								class="h-5 w-5 text-base-content/40"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
							>
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
							</svg>
						</div>
					</div>
				</div>
			</a>
		{/each}
	</div>

	{#if filteredExercises.length === 0}
		<div class="card bg-base-200 shadow-card">
			<div class="card-body text-center py-12">
				<div class="text-6xl mb-4">🔍</div>
				<p class="text-lg font-semibold mb-2">No se encontraron ejercicios</p>
				<p class="text-base-content/70">Intenta con otros filtros o términos de búsqueda</p>
			</div>
		</div>
	{/if}
</div>
