<script lang="ts">
	import { page } from '$app/stores';
	import { workoutStore } from '$lib/stores/workout.svelte';
	import { toastStore } from '$lib/stores/toast.svelte';
	import { goto } from '$app/navigation';
	import {
		getExerciseById,
		equipmentLabels,
		difficultyLabels
	} from '$lib/data/exercises';
	import MuscleBadge from '$lib/components/ui/MuscleBadge.svelte';
	import { getMuscleIcon } from '$lib/utils/muscleIcons';
	import type { MuscleGroup } from '$lib/types';

	let exerciseId = $derived($page.params.id ?? '');
	let exercise = $derived(exerciseId ? getExerciseById(exerciseId) : undefined);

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

	function handleAddToWorkout() {
		if (!exercise) return;

		if (!workoutStore.isActive) {
			toastStore.confirm(
				'No hay un entrenamiento activo. ¿Quieres iniciar uno nuevo?',
				() => {
					workoutStore.startWorkout('Nuevo Entrenamiento');
					workoutStore.addExercise(exerciseId, exercise!.name);
					workoutStore.addSet(0, {
						setNumber: 1,
						reps: undefined,
						weight: undefined,
						completed: false
					});
					goto('/workout');
				}
			);
		} else {
			workoutStore.addExercise(exerciseId, exercise.name);
			const exerciseIndex = workoutStore.activeWorkout?.exercises.length! - 1;
			workoutStore.addSet(exerciseIndex, {
				setNumber: 1,
				reps: undefined,
				weight: undefined,
				completed: false
			});
			toastStore.success(`${exercise.name} agregado al entrenamiento`);
			goto('/workout');
		}
	}
</script>

<div class="page-container">
	<!-- Header -->
	<div class="flex items-center gap-4 mb-6">
		<a href="/exercises" class="btn btn-ghost btn-sm btn-circle">
			<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
			</svg>
		</a>
		{#if exercise}
			<span class="text-4xl">{getMuscleIcon(exercise.muscleGroups[0] as MuscleGroup)}</span>
		{/if}
		<h1 class="text-2xl md:text-3xl font-bold flex-1">
			{exercise?.name || 'Ejercicio no encontrado'}
		</h1>
	</div>

	{#if exercise}
		<!-- Detalles del Ejercicio -->
		<div class="card bg-base-200 shadow-card mb-6 animate-slide-up">
			<div class="card-body">
				<!-- Descripción -->
				<p class="text-base-content/80 text-lg mb-4">{exercise.description}</p>

				<!-- Etiquetas -->
				<div class="flex gap-2 flex-wrap mb-4">
					{#each exercise.muscleGroups as muscle}
						<MuscleBadge muscle={muscle as MuscleGroup} size="md" />
					{/each}
					<span class="inline-flex items-center px-3 py-1.5 text-sm font-medium rounded-full border border-base-300 bg-base-300/50">
						{equipmentLabels[exercise.equipment]}
					</span>
					<span class="inline-flex items-center px-3 py-1.5 text-sm font-medium rounded-full {getDifficultyColor(exercise.difficulty)}">
						{difficultyLabels[exercise.difficulty]}
					</span>
				</div>
			</div>
		</div>

		<!-- Instrucciones -->
		{#if exercise.instructions.length > 0}
			<div class="card bg-base-200 shadow-card mb-6 animate-slide-up">
				<div class="card-body">
					<h3 class="font-bold text-xl mb-4 flex items-center gap-2">
						<span>📋</span>
						<span>Cómo Realizar</span>
					</h3>
					<ol class="space-y-3">
						{#each exercise.instructions as instruction, index}
							<li class="flex items-start gap-3">
								<span class="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-content flex items-center justify-center font-bold text-sm">
									{index + 1}
								</span>
								<span class="text-base-content/90 pt-1">{instruction}</span>
							</li>
						{/each}
					</ol>
				</div>
			</div>
		{/if}

		<!-- Consejos -->
		{#if exercise.tips.length > 0}
			<div class="card bg-base-200 shadow-card mb-6 animate-slide-up">
				<div class="card-body">
					<h3 class="font-bold text-xl mb-4 flex items-center gap-2">
						<span>💡</span>
						<span>Consejos Pro</span>
					</h3>
					<ul class="space-y-3">
						{#each exercise.tips as tip}
							<li class="flex items-start gap-3">
								<span class="flex-shrink-0 text-success text-xl">✓</span>
								<span class="text-base-content/80">{tip}</span>
							</li>
						{/each}
					</ul>
				</div>
			</div>
		{/if}

		<!-- Botón Agregar al Entrenamiento -->
		<button
			onclick={handleAddToWorkout}
			class="btn btn-primary btn-block btn-lg shadow-glow font-bold gap-2"
		>
			{#if workoutStore.isActive}
				<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
				</svg>
				Agregar al Entrenamiento Actual
			{:else}
				<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
					<path d="M8 5v14l11-7z"/>
				</svg>
				Iniciar Entrenamiento con este Ejercicio
			{/if}
		</button>
	{:else}
		<!-- Ejercicio no encontrado -->
		<div class="card bg-base-200 shadow-card">
			<div class="card-body text-center py-12">
				<div class="text-6xl mb-4">🔍</div>
				<p class="text-xl font-semibold mb-2">Ejercicio no encontrado</p>
				<p class="text-base-content/70 mb-6">
					No pudimos encontrar información para este ejercicio.
				</p>
				<a href="/exercises" class="btn btn-primary">
					Volver a la biblioteca
				</a>
			</div>
		</div>
	{/if}
</div>
