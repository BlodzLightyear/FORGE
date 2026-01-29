<script lang="ts">
	import { authStore } from '$lib/stores/auth.svelte';
	import { getUserWorkouts } from '$lib/firebase/firestore';
	import type { Workout } from '$lib/types';
	import { onMount } from 'svelte';

	let workouts = $state<Workout[]>([]);
	let loading = $state(true);

	onMount(async () => {
		if (authStore.uid) {
			try {
				workouts = await getUserWorkouts(authStore.uid, 50);
			} catch (error) {
				console.error('Failed to load workouts:', error);
			} finally {
				loading = false;
			}
		}
	});

	let totalWorkouts = $derived(workouts.length);
	let totalVolume = $derived(
		workouts.reduce((sum, workout) => {
			return sum + workout.exercises.reduce((exSum, exercise) => {
				return exSum + exercise.sets.reduce((setSum, set) => {
					return setSum + ((set.weight || 0) * (set.reps || 0));
				}, 0);
			}, 0);
		}, 0)
	);

	let totalSets = $derived(
		workouts.reduce((sum, workout) => {
			return sum + workout.exercises.reduce((exSum, exercise) => {
				return exSum + exercise.sets.length;
			}, 0);
		}, 0)
	);

	function formatWorkoutDate(timestamp: any): string {
		if (!timestamp?.seconds) return '';
		const date = new Date(timestamp.seconds * 1000);
		return date.toLocaleDateString('es-ES', { month: 'short', day: 'numeric', year: 'numeric' });
	}

	function formatDuration(seconds: number | undefined): string {
		if (!seconds) return 'N/D';
		const mins = Math.floor(seconds / 60);
		return `${mins} min`;
	}
</script>

<div class="container mx-auto px-4 py-6 max-w-4xl">
	<h1 class="text-3xl font-bold mb-6">Tu Progreso</h1>

	{#if loading}
		<div class="flex justify-center py-12">
			<span class="loading loading-spinner loading-lg"></span>
		</div>
	{:else}
		<!-- Resumen de Estadísticas -->
		<div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
			<div class="stat bg-base-100 rounded-lg shadow">
				<div class="stat-title">Total Entrenamientos</div>
				<div class="stat-value text-primary">{totalWorkouts}</div>
				<div class="stat-desc">De todos los tiempos</div>
			</div>

			<div class="stat bg-base-100 rounded-lg shadow">
				<div class="stat-title">Volumen Total</div>
				<div class="stat-value text-secondary">{Math.round(totalVolume).toLocaleString()}</div>
				<div class="stat-desc">kg levantados</div>
			</div>

			<div class="stat bg-base-100 rounded-lg shadow">
				<div class="stat-title">Series Totales</div>
				<div class="stat-value text-accent">{totalSets}</div>
				<div class="stat-desc">Completadas</div>
			</div>
		</div>

		<!-- Racha Actual -->
		<div class="card bg-gradient-to-r from-primary to-secondary text-primary-content shadow-xl mb-6">
			<div class="card-body">
				<h2 class="card-title">Racha Actual</h2>
				<p class="text-4xl font-bold">{authStore.userData?.stats?.currentStreak || 0} días 🔥</p>
				<p>¡Sigue así! Tu mejor racha es de {authStore.userData?.stats?.longestStreak || 0} días</p>
			</div>
		</div>

		<!-- Historial de Entrenamientos -->
		<div>
			<h2 class="text-2xl font-bold mb-4">Historial de Entrenamientos</h2>

			{#if workouts.length === 0}
				<div class="card bg-base-100 shadow">
					<div class="card-body text-center">
						<p class="text-base-content/70">Sin entrenamientos aún. ¡Empieza a registrar!</p>
						<a href="/workout/new" class="btn btn-primary btn-sm mt-2">
							Comenzar Primer Entrenamiento
						</a>
					</div>
				</div>
			{:else}
				<div class="space-y-3">
					{#each workouts as workout}
						<div class="card bg-base-100 shadow">
							<div class="card-body p-4">
								<div class="flex justify-between items-start">
									<div class="flex-1">
										<h3 class="font-bold text-lg">{workout.name}</h3>
										<p class="text-sm text-base-content/70">
											{workout.exercises.length} ejercicios •
											{workout.exercises.reduce((sum, ex) => sum + ex.sets.length, 0)} series •
											{formatDuration(workout.duration)}
										</p>
										<div class="flex gap-2 mt-2">
											{#each workout.exercises.slice(0, 3) as ex}
												<div class="badge badge-sm badge-outline">{ex.exerciseName}</div>
											{/each}
											{#if workout.exercises.length > 3}
												<div class="badge badge-sm">+{workout.exercises.length - 3} más</div>
											{/if}
										</div>
									</div>
									<div class="text-right">
										<div class="badge badge-neutral">{formatWorkoutDate(workout.startedAt)}</div>
									</div>
								</div>
							</div>
						</div>
					{/each}
				</div>
			{/if}
		</div>
	{/if}
</div>
