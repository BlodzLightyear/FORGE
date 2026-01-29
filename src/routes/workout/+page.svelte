<script lang="ts">
	import { workoutStore } from '$lib/stores/workout.svelte';
	import { toastStore } from '$lib/stores/toast.svelte';
	import { goto } from '$app/navigation';
	import { formatDuration } from '$lib/utils/helpers';
	import { authStore } from '$lib/stores/auth.svelte';
	import type { ExerciseSet, MuscleGroup } from '$lib/types';
	import SetInput from '$lib/components/workout/SetInput.svelte';
	import RestTimer from '$lib/components/workout/RestTimer.svelte';
	import PageHeader from '$lib/components/ui/PageHeader.svelte';
	import Card from '$lib/components/ui/Card.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import EmptyState from '$lib/components/ui/EmptyState.svelte';
	import MuscleBadge from '$lib/components/ui/MuscleBadge.svelte';
	import { getExerciseById, muscleGroupLabels as muscleLabels, difficultyLabels, equipmentLabels } from '$lib/data/exercises';
	import { getMuscleIcon, getMuscleLabel } from '$lib/utils/muscleIcons';
	import { getPreviousExerciseSets } from '$lib/firebase/firestore';

	// Store previous workout data for each exercise (keyed by exerciseId)
	let previousSetsData = $state<Record<string, { weight?: number; reps?: number; rpe?: number }[]>>({});

	// Exercise info modal
	let viewingExerciseId = $state<string | null>(null);
	const viewingExercise = $derived(viewingExerciseId ? getExerciseById(viewingExerciseId) : null);

	// Redirect if no active workout
	if (!workoutStore.isActive) {
		goto('/workout/new');
	}

	let showAddExercise = $state(false);
	let showCompleteModal = $state(false);
	let showRestTimer = $state(false);
	let workoutNotes = $state('');
	let exerciseSearchQuery = $state('');

	// Import from exercise database
	import { exercises as allExercises, muscleGroupLabels } from '$lib/data/exercises';

	// Quick exercise list for modal
	const quickExercises = allExercises.slice(0, 20).map(ex => ({
		id: ex.id,
		name: ex.name,
		icon: getMuscleIcon(ex.muscleGroups[0] as MuscleGroup),
		muscleGroup: getMuscleLabel(ex.muscleGroups[0] as MuscleGroup),
		muscleGroups: ex.muscleGroups
	}));

	const filteredExercises = $derived(
		quickExercises.filter((ex) =>
			ex.name.toLowerCase().includes(exerciseSearchQuery.toLowerCase())
		)
	);

	async function addExercise(exerciseId: string, exerciseName: string) {
		workoutStore.addExercise(exerciseId, exerciseName);
		showAddExercise = false;
		exerciseSearchQuery = '';

		// Load previous workout data for this exercise
		if (authStore.uid && !previousSetsData[exerciseId]) {
			const previousSets = await getPreviousExerciseSets(authStore.uid, exerciseId);
			if (previousSets.length > 0) {
				previousSetsData = { ...previousSetsData, [exerciseId]: previousSets };
			}
		}
	}

	function addSetToExercise(exerciseIndex: number) {
		const lastSet = workoutStore.activeWorkout?.exercises[exerciseIndex]?.sets.slice(-1)[0];

		workoutStore.addSet(exerciseIndex, {
			setNumber: (workoutStore.activeWorkout?.exercises[exerciseIndex]?.sets.length || 0) + 1,
			reps: lastSet?.reps || undefined,
			weight: lastSet?.weight || undefined,
			completed: false
		});
	}

	function updateSet(exerciseIndex: number, setIndex: number, updates: Partial<ExerciseSet>) {
		workoutStore.updateSet(exerciseIndex, setIndex, updates);

		// Start rest timer when completing a set
		if (updates.completed && !workoutStore.activeWorkout?.exercises[exerciseIndex]?.sets[setIndex].completed) {
			const restTime = authStore.userData?.settings.restTimerDefault || 180;
			workoutStore.startRestTimer(restTime);
			showRestTimer = true;
		}
	}

	function removeSet(exerciseIndex: number, setIndex: number) {
		workoutStore.removeSet(exerciseIndex, setIndex);
	}

	async function handleCompleteWorkout() {
		await workoutStore.completeWorkout(workoutNotes);
		showCompleteModal = false;
		goto('/workout/summary');
	}

	function handleCancelWorkout() {
		toastStore.confirm(
			'¿Seguro que quieres cancelar? Se perderán todos los datos.',
			() => {
				workoutStore.cancelWorkout();
				goto('/');
			}
		);
	}

	function handleRestTimerStop() {
		workoutStore.stopRestTimer();
		showRestTimer = false;
	}

	function handleRestTimerReset(seconds?: number) {
		const restTime = seconds || authStore.userData?.settings.restTimerDefault || 180;
		workoutStore.startRestTimer(restTime);
		showRestTimer = true;
	}

	// Calculate workout stats
	const totalSets = $derived(
		workoutStore.activeWorkout?.exercises.reduce((sum, ex) => sum + ex.sets.length, 0) || 0
	);

	const completedSets = $derived(
		workoutStore.activeWorkout?.exercises.reduce(
			(sum, ex) => sum + ex.sets.filter((s) => s.completed).length,
			0
		) || 0
	);

	const progress = $derived(totalSets > 0 ? (completedSets / totalSets) * 100 : 0);

	// Find exercises with incomplete sets
	const incompleteExercises = $derived(
		workoutStore.activeWorkout?.exercises.filter(
			ex => ex.sets.length === 0 || ex.sets.some(s => !s.completed)
		) || []
	);

	const hasIncompleteSets = $derived(incompleteExercises.length > 0);

	// Remove all empty exercises (no sets) before saving
	function removeEmptyExercises() {
		if (!workoutStore.activeWorkout) return;

		// Find indices of exercises with no sets or no completed sets
		const indicesToRemove = workoutStore.activeWorkout.exercises
			.map((ex, idx) => ex.sets.length === 0 || ex.sets.every(s => !s.completed) ? idx : -1)
			.filter(idx => idx !== -1)
			.reverse(); // Reverse to remove from end first

		indicesToRemove.forEach(idx => {
			workoutStore.removeExercise(idx);
		});
	}

	function getExerciseDisplayIcon(id: string) {
		const ex = getExerciseById(id);
		return ex?.muscleGroups?.[0] ? getMuscleIcon(ex.muscleGroups[0] as MuscleGroup) : '💪';
	}
</script>

<!-- Custom Header with Complete and Cancel buttons -->
<div class="sticky top-0 z-40 bg-base-100/95 backdrop-blur-md border-b border-base-200 px-4 py-3">
	<div class="flex items-center justify-between max-w-4xl mx-auto">
		<div class="flex-1">
			<h1 class="text-lg font-bold truncate">{workoutStore.activeWorkout?.name || 'Entrenamiento'}</h1>
			<p class="text-sm text-base-content/60 flex items-center gap-1">
				<span class="inline-block w-2 h-2 rounded-full bg-success animate-pulse"></span>
				{formatDuration(workoutStore.elapsedTime)}
			</p>
		</div>
		<div class="flex items-center gap-2">
			{#if workoutStore.activeWorkout?.exercises && workoutStore.activeWorkout.exercises.length > 0}
				<button
					onclick={() => (showCompleteModal = true)}
					class="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-bold text-white bg-success hover:bg-success/90 rounded-xl shadow-md transition-all active:scale-95"
				>
					<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
						<path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
					</svg>
					Completar
				</button>
			{/if}
			<button
				onclick={handleCancelWorkout}
				class="p-2 rounded-full text-error/70 hover:text-error hover:bg-error/10 transition-colors"
				title="Cancelar entrenamiento"
			>
				<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
					<path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
				</svg>
			</button>
		</div>
	</div>
</div>

<div class="page-container">
	<!-- Workout Progress Card -->
	<div class="card bg-gradient-to-br from-primary/20 to-accent/20 border border-primary/30 shadow-card mb-6 animate-slide-up">
		<div class="card-body p-5">
			<div class="flex items-center justify-between mb-4">
				<div class="flex items-center gap-3">
					<div class="text-3xl animate-pulse">🔥</div>
					<div>
						<h3 class="font-bold text-lg">Entrenamiento Activo</h3>
						<p class="text-sm text-base-content/70">
							{completedSets} de {totalSets} sets completados
						</p>
					</div>
				</div>
				<div class="text-center bg-base-100 rounded-xl px-4 py-2 shadow-sm">
					<div class="text-3xl font-bold text-primary">{progress.toFixed(0)}%</div>
					<div class="text-xs text-base-content/60 mt-1">Progreso</div>
				</div>
			</div>
			<progress class="progress progress-primary w-full h-3" value={progress} max="100"></progress>
		</div>
	</div>

	<!-- Rest Timer (Floating) -->
	{#if showRestTimer && workoutStore.restTimerActive}
		<div class="mb-6 animate-scale-in">
			<RestTimer
				timeRemaining={workoutStore.restTimeRemaining}
				totalTime={authStore.userData?.settings.restTimerDefault || 180}
				isActive={workoutStore.restTimerActive}
				onStop={handleRestTimerStop}
				onReset={handleRestTimerReset}
			/>
		</div>
	{/if}

	<!-- Exercises List -->
	<div class="section">
		<div class="flex items-center justify-between mb-5">
			<h2 class="text-xl md:text-2xl font-bold flex items-center gap-2">
				<span>💪</span>
				<span>Ejercicios</span>
			</h2>
			<Button
				variant="primary"
				size="sm"
				onclick={() => (showAddExercise = true)}
				class="shadow-md"
			>
				<svg
					xmlns="http://www.w3.org/2000/svg"
					class="h-5 w-5"
					fill="none"
					viewBox="0 0 24 24"
					stroke="currentColor"
				>
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
				</svg>
				Añadir
			</Button>
		</div>

		{#if !workoutStore.activeWorkout?.exercises || workoutStore.activeWorkout.exercises.length === 0}
			<EmptyState
				icon="💪"
				title="Sin ejercicios"
				description="Añade tu primer ejercicio para empezar a registrar sets"
				actionLabel="Añadir Ejercicio"
				onAction={() => (showAddExercise = true)}
			/>
		{:else}
			<div class="space-y-5">
				{#each workoutStore.activeWorkout.exercises as exercise, exIdx}
					{@const exerciseData = getExerciseById(exercise.exerciseId)}
					<div class="card bg-base-200 shadow-card hover:shadow-card-hover transition-all duration-300 animate-slide-up">
						<div class="card-body p-5">
							<!-- Exercise Header -->
							<div class="flex items-center justify-between mb-5 pb-3 border-b border-base-300">
								<div class="flex items-center gap-3">
									<span class="text-2xl">{getExerciseDisplayIcon(exercise.exerciseId)}</span>
									<div>
										<h3 class="text-lg md:text-xl font-bold text-primary">{exercise.exerciseName}</h3>
										{#if exerciseData?.muscleGroups}
											<div class="flex gap-1 mt-1">
												{#each exerciseData.muscleGroups.slice(0, 2) as muscle}
													<span class="text-xs text-base-content/60">{getMuscleLabel(muscle)}</span>
												{/each}
											</div>
										{/if}
									</div>
									<button
										onclick={() => viewingExerciseId = exercise.exerciseId}
										class="p-1.5 rounded-lg text-base-content/40 hover:text-info hover:bg-info/10 transition-colors"
										title="Ver técnica"
									>
										<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
											<path stroke-linecap="round" stroke-linejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
										</svg>
									</button>
								</div>
								<div class="badge badge-primary badge-lg gap-2 font-semibold">
									<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
										<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
									</svg>
									{exercise.sets.filter((s) => s.completed).length}/{exercise.sets.length}
								</div>
							</div>

							<!-- Sets List -->
							<div class="space-y-3">
								{#each exercise.sets as set, setIdx}
									<SetInput
										{set}
										setNumber={set.setNumber}
										onUpdate={(updates) => updateSet(exIdx, setIdx, updates)}
										onDelete={exercise.sets.length > 1 ? () => removeSet(exIdx, setIdx) : undefined}
										showRPE={true}
										previousSet={previousSetsData[exercise.exerciseId]?.[setIdx]}
									/>
								{/each}
							</div>

							<!-- Add Set Button -->
							<Button
								variant="ghost"
								size="md"
								block
								onclick={() => addSetToExercise(exIdx)}
								class="mt-4 border border-dashed border-base-content/20 hover:border-primary hover:bg-primary/10"
							>
								<svg
									xmlns="http://www.w3.org/2000/svg"
									class="h-5 w-5"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
								>
									<path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M12 4v16m8-8H4"
									/>
								</svg>
								Añadir Set
							</Button>
						</div>
					</div>
				{/each}
			</div>
		{/if}
	</div>

</div>

<!-- Add Exercise Modal -->
{#if showAddExercise}
	<div class="modal modal-open">
		<div class="modal-box max-w-lg max-h-[calc(100vh-10rem)] overflow-y-auto bg-base-100 shadow-2xl">
			<div class="flex items-center justify-between mb-5">
				<h3 class="font-bold text-2xl flex items-center gap-2">
					<span>💪</span>
					<span>Añadir Ejercicio</span>
				</h3>
				<button
					onclick={() => {
						showAddExercise = false;
						exerciseSearchQuery = '';
					}}
					class="btn btn-ghost btn-sm btn-circle tap-highlight-none"
				>
					✕
				</button>
			</div>

			<!-- Search Input -->
			<div class="form-control mb-5">
				<label class="label">
					<span class="label-text font-semibold">Buscar</span>
				</label>
				<input
					type="text"
					placeholder="Nombre del ejercicio..."
					class="input input-bordered input-lg"
					bind:value={exerciseSearchQuery}
					autofocus
				/>
			</div>

			<!-- Exercise List -->
			<div class="space-y-2 max-h-96 overflow-y-auto pr-2">
				{#if filteredExercises.length === 0}
					<EmptyState
						icon="🔍"
						title="Sin resultados"
						description="No se encontraron ejercicios con ese nombre"
					/>
				{:else}
					{#each filteredExercises as ex}
						<button
							onclick={() => addExercise(ex.id, ex.name)}
							class="btn btn-outline btn-lg btn-block justify-start gap-3 tap-highlight-none hover:btn-primary transition-all duration-200 hover:scale-[1.02]"
						>
							<span class="text-2xl">{ex.icon}</span>
							<span class="flex-1 text-left font-semibold">{ex.name}</span>
							<span class="badge badge-primary badge-outline capitalize">{ex.muscleGroup}</span>
						</button>
					{/each}
				{/if}
			</div>

			<div class="divider">o</div>

			<!-- Browse Library Button -->
			<Button variant="primary" size="lg" block onclick={() => goto('/exercises')} class="shadow-md">
				<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
				</svg>
				Ver Biblioteca Completa
			</Button>
		</div>
		<div class="modal-backdrop bg-black/60" onclick={() => { showAddExercise = false; exerciseSearchQuery = ''; }}></div>
	</div>
{/if}

<!-- Complete Workout Modal -->
{#if showCompleteModal}
	<div class="modal modal-open">
		<div class="modal-box max-w-lg max-h-[calc(100vh-10rem)] overflow-y-auto bg-base-100 shadow-2xl">
			<h3 class="font-bold text-2xl md:text-3xl mb-6 text-center">
				<span class="text-4xl mb-2 block">🎉</span>
				¡Excelente trabajo!
			</h3>

			<!-- Warning for incomplete exercises -->
			{#if hasIncompleteSets}
				<div class="alert alert-warning mb-4">
					<svg xmlns="http://www.w3.org/2000/svg" class="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
					</svg>
					<div>
						<p class="font-bold text-sm">Ejercicios incompletos</p>
						<p class="text-xs">
							{incompleteExercises.length} ejercicio{incompleteExercises.length > 1 ? 's' : ''} con sets sin completar:
							{incompleteExercises.map(e => e.exerciseName).join(', ')}
						</p>
					</div>
				</div>
				<div class="flex gap-2 mb-4">
					<button
						onclick={removeEmptyExercises}
						class="flex-1 btn btn-sm btn-outline btn-warning"
					>
						Eliminar incompletos
					</button>
				</div>
			{/if}

			<!-- Workout Summary -->
			<div class="grid grid-cols-3 gap-3 mb-6">
				<div class="bg-base-200 rounded-xl p-4 text-center shadow-sm">
					<div class="text-xs text-base-content/60 mb-1">Duración</div>
					<div class="text-xl md:text-2xl font-bold text-primary">{formatDuration(workoutStore.elapsedTime)}</div>
				</div>
				<div class="bg-base-200 rounded-xl p-4 text-center shadow-sm">
					<div class="text-xs text-base-content/60 mb-1">Ejercicios</div>
					<div class="text-xl md:text-2xl font-bold text-primary">{workoutStore.activeWorkout?.exercises.length}</div>
				</div>
				<div class="bg-base-200 rounded-xl p-4 text-center shadow-sm">
					<div class="text-xs text-base-content/60 mb-1">Sets</div>
					<div class="text-xl md:text-2xl font-bold text-primary">{completedSets}</div>
				</div>
			</div>

			<!-- Notes Section -->
			<div class="form-control">
				<label class="label">
					<span class="label-text font-semibold">Notas del entrenamiento</span>
					<span class="label-text-alt text-base-content/50">Opcional</span>
				</label>
				<textarea
					class="textarea textarea-bordered textarea-lg h-32"
					placeholder="¿Cómo te sentiste? ¿Algún PR? ¿Algo a mejorar?"
					bind:value={workoutNotes}
				></textarea>
			</div>

			<div class="modal-action gap-2">
				<Button variant="ghost" size="lg" onclick={() => (showCompleteModal = false)} class="flex-1">
					Cancelar
				</Button>
				<Button variant="success" size="lg" onclick={handleCompleteWorkout} class="flex-1 shadow-md">
					<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
					</svg>
					Guardar{hasIncompleteSets ? ' de todas formas' : ''}
				</Button>
			</div>
		</div>
		<div class="modal-backdrop bg-black/60" onclick={() => (showCompleteModal = false)}></div>
	</div>
{/if}

<!-- Exercise Info Modal -->
{#if viewingExercise}
	<div class="modal modal-open z-[100]">
		<div class="modal-box max-w-lg max-h-[80vh] overflow-y-auto">
			<div class="flex items-center justify-between mb-4">
				<h3 class="font-bold text-xl">{viewingExercise.name}</h3>
				<button
					onclick={() => viewingExerciseId = null}
					class="p-2 rounded-full text-base-content/50 hover:text-base-content hover:bg-base-200 transition-colors"
				>
					<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
						<path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
					</svg>
				</button>
			</div>

			<p class="text-base-content/80 mb-4">{viewingExercise.description}</p>

			<div class="flex gap-2 flex-wrap mb-4">
				{#each viewingExercise.muscleGroups as muscle}
					<span class="badge badge-primary">{muscleLabels[muscle]}</span>
				{/each}
				<span class="badge badge-outline">{equipmentLabels[viewingExercise.equipment]}</span>
				<span class="badge badge-ghost">{difficultyLabels[viewingExercise.difficulty]}</span>
			</div>

			{#if viewingExercise.instructions.length > 0}
				<div class="mb-4">
					<h4 class="font-bold mb-2 flex items-center gap-2">
						<span>📋</span> Técnica
					</h4>
					<ol class="space-y-2">
						{#each viewingExercise.instructions as instruction, i}
							<li class="flex items-start gap-2 text-sm">
								<span class="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-content flex items-center justify-center text-xs font-bold">{i + 1}</span>
								<span class="pt-0.5">{instruction}</span>
							</li>
						{/each}
					</ol>
				</div>
			{/if}

			{#if viewingExercise.tips.length > 0}
				<div>
					<h4 class="font-bold mb-2 flex items-center gap-2">
						<span>💡</span> Consejos
					</h4>
					<ul class="space-y-1">
						{#each viewingExercise.tips as tip}
							<li class="flex items-start gap-2 text-sm text-base-content/80">
								<span class="text-success">✓</span>
								<span>{tip}</span>
							</li>
						{/each}
					</ul>
				</div>
			{/if}

			<div class="modal-action pt-4 border-t border-base-300">
				<button
					onclick={() => viewingExerciseId = null}
					class="px-5 py-2 text-sm font-medium text-base-content/70 hover:text-base-content hover:bg-base-200 rounded-xl transition-all"
				>
					Cerrar
				</button>
			</div>
		</div>
		<div class="modal-backdrop bg-black/60" onclick={() => viewingExerciseId = null}></div>
	</div>
{/if}
