<script lang="ts">
	import { goto } from '$app/navigation';
	import { workoutStore } from '$lib/stores/workout.svelte';
	import { authStore } from '$lib/stores/auth.svelte';
	import { formatDuration } from '$lib/utils/helpers';
	import Button from '$lib/components/ui/Button.svelte';
	import { getExerciseById, muscleGroupLabels } from '$lib/data/exercises';
	import { getMuscleIcon, getMuscleLabel } from '$lib/utils/muscleIcons';
	import type { MuscleGroup } from '$lib/types';
	import { onMount } from 'svelte';

	// Redirect if no completed workout
	onMount(() => {
		if (!workoutStore.lastCompletedWorkout) {
			goto('/');
		}
	});

	const workout = $derived(workoutStore.lastCompletedWorkout);

	// Calculate stats
	const totalSets = $derived(
		workout?.exercises.reduce((sum, ex) => sum + ex.sets.length, 0) || 0
	);

	const completedSets = $derived(
		workout?.exercises.reduce(
			(sum, ex) => sum + ex.sets.filter((s) => s.completed).length,
			0
		) || 0
	);

	const totalVolume = $derived(
		workout?.exercises.reduce((sum, ex) => {
			return sum + ex.sets.reduce((setSum, set) => {
				return setSum + ((set.weight || 0) * (set.reps || 0));
			}, 0);
		}, 0) || 0
	);

	const musclesWorked = $derived(() => {
		if (!workout) return [];
		const muscles = new Set<MuscleGroup>();
		workout.exercises.forEach(ex => {
			const exerciseData = getExerciseById(ex.exerciseId);
			exerciseData?.muscleGroups.forEach(m => muscles.add(m));
		});
		return Array.from(muscles);
	});

	function handleDone() {
		workoutStore.clearLastCompleted();
		goto('/');
	}

	function handleViewProgress() {
		workoutStore.clearLastCompleted();
		goto('/progress');
	}

	function getExerciseDisplayIcon(id: string) {
		const ex = getExerciseById(id);
		return ex?.muscleGroups?.[0] ? getMuscleIcon(ex.muscleGroups[0] as MuscleGroup) : '💪';
	}
</script>

<div class="min-h-screen bg-gradient-to-br from-success/10 via-base-100 to-primary/10">
	<!-- Header -->
	<div class="sticky top-0 z-40 bg-base-100/95 backdrop-blur-md border-b border-base-200 px-4 py-3">
		<div class="max-w-4xl mx-auto text-center">
			<h1 class="text-xl font-bold">Resumen del Entrenamiento</h1>
		</div>
	</div>

	<div class="container mx-auto px-4 py-6 max-w-lg">
		{#if workout}
			<!-- Success Animation -->
			<div class="text-center mb-8 animate-bounce">
				<div class="text-7xl mb-4">🎉</div>
				<h2 class="text-3xl font-bold text-success mb-2">¡Excelente trabajo!</h2>
				<p class="text-base-content/70">Has completado tu entrenamiento</p>
			</div>

			<!-- Workout Name -->
			<div class="card bg-gradient-to-br from-primary/20 to-accent/20 border border-primary/30 shadow-xl mb-6">
				<div class="card-body text-center">
					<h3 class="text-2xl font-bold">{workout.name}</h3>
					{#if workout.completedAt}
						<p class="text-sm text-base-content/60">
							{new Date((workout.completedAt as any).seconds * 1000).toLocaleDateString('es-ES', {
								weekday: 'long',
								day: 'numeric',
								month: 'long'
							})}
						</p>
					{/if}
				</div>
			</div>

			<!-- Stats Grid -->
			<div class="grid grid-cols-2 gap-4 mb-6">
				<div class="card bg-base-200 shadow">
					<div class="card-body p-4 text-center">
						<div class="text-3xl mb-1">⏱️</div>
						<div class="text-2xl font-bold text-primary">{formatDuration(workout.duration || 0)}</div>
						<div class="text-xs text-base-content/60">Duración</div>
					</div>
				</div>
				<div class="card bg-base-200 shadow">
					<div class="card-body p-4 text-center">
						<div class="text-3xl mb-1">🏋️</div>
						<div class="text-2xl font-bold text-primary">{workout.exercises.length}</div>
						<div class="text-xs text-base-content/60">Ejercicios</div>
					</div>
				</div>
				<div class="card bg-base-200 shadow">
					<div class="card-body p-4 text-center">
						<div class="text-3xl mb-1">✅</div>
						<div class="text-2xl font-bold text-success">{completedSets}/{totalSets}</div>
						<div class="text-xs text-base-content/60">Sets Completados</div>
					</div>
				</div>
				<div class="card bg-base-200 shadow">
					<div class="card-body p-4 text-center">
						<div class="text-3xl mb-1">💪</div>
						<div class="text-2xl font-bold text-secondary">{Math.round(totalVolume).toLocaleString()}</div>
						<div class="text-xs text-base-content/60">kg Volumen Total</div>
					</div>
				</div>
			</div>

			<!-- Muscles Worked -->
			{#if musclesWorked().length > 0}
				<div class="card bg-base-200 shadow mb-6">
					<div class="card-body p-4">
						<h4 class="font-bold mb-3 flex items-center gap-2">
							<span>🎯</span>
							<span>Músculos Trabajados</span>
						</h4>
						<div class="flex flex-wrap gap-2">
							{#each musclesWorked() as muscle}
								<span class="badge badge-primary badge-lg gap-1">
									{getMuscleIcon(muscle)}
									{getMuscleLabel(muscle)}
								</span>
							{/each}
						</div>
					</div>
				</div>
			{/if}

			<!-- Exercises Summary -->
			<div class="card bg-base-200 shadow mb-6">
				<div class="card-body p-4">
					<h4 class="font-bold mb-3 flex items-center gap-2">
						<span>📋</span>
						<span>Ejercicios Realizados</span>
					</h4>
					<div class="space-y-3">
						{#each workout.exercises as exercise}
							<div class="flex items-center justify-between bg-base-100 rounded-lg p-3">
								<div class="flex items-center gap-3">
									<span class="text-xl">{getExerciseDisplayIcon(exercise.exerciseId)}</span>
									<div>
										<p class="font-medium">{exercise.exerciseName}</p>
										<p class="text-xs text-base-content/60">
											{exercise.sets.filter(s => s.completed).length} sets completados
										</p>
									</div>
								</div>
								<div class="text-right">
									{#if exercise.sets.some(s => s.weight)}
										<p class="font-bold text-primary">
											{Math.max(...exercise.sets.filter(s => s.weight).map(s => s.weight || 0))} kg
										</p>
										<p class="text-xs text-base-content/60">Peso máx.</p>
									{/if}
								</div>
							</div>
						{/each}
					</div>
				</div>
			</div>

			<!-- Notes -->
			{#if workout.notes}
				<div class="card bg-base-200 shadow mb-6">
					<div class="card-body p-4">
						<h4 class="font-bold mb-2 flex items-center gap-2">
							<span>📝</span>
							<span>Notas</span>
						</h4>
						<p class="text-base-content/80">{workout.notes}</p>
					</div>
				</div>
			{/if}

			<!-- Streak Info -->
			{#if authStore.userData?.stats}
				<div class="card bg-gradient-to-r from-warning/20 to-orange-500/20 border border-warning/30 shadow mb-6">
					<div class="card-body p-4 text-center">
						<div class="text-4xl mb-2">🔥</div>
						<p class="text-2xl font-bold">{authStore.userData?.stats?.currentStreak || 0} días de racha</p>
						<p class="text-sm text-base-content/60">
							Mejor racha: {authStore.userData?.stats?.longestStreak || 0} días
						</p>
					</div>
				</div>
			{/if}

			<!-- Action Buttons -->
			<div class="space-y-3">
				<Button variant="success" size="lg" block onclick={handleDone} class="shadow-lg">
					<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
					</svg>
					Volver al Inicio
				</Button>
				<Button variant="outline" size="lg" block onclick={handleViewProgress}>
					<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
					</svg>
					Ver mi Progreso
				</Button>
			</div>
		{:else}
			<div class="text-center py-12">
				<p class="text-base-content/60">No hay entrenamiento para mostrar</p>
				<Button variant="primary" size="lg" onclick={() => goto('/')} class="mt-4">
					Volver al Inicio
				</Button>
			</div>
		{/if}
	</div>
</div>

<style>
	@keyframes bounce {
		0%, 100% { transform: translateY(0); }
		50% { transform: translateY(-10px); }
	}
	.animate-bounce {
		animation: bounce 1s ease-in-out 2;
	}
</style>
