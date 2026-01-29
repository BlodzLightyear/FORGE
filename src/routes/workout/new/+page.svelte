<script lang="ts">
	import { workoutStore } from '$lib/stores/workout.svelte';
	import { toastStore } from '$lib/stores/toast.svelte';
	import { authStore } from '$lib/stores/auth.svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { onMount } from 'svelte';
	import PageHeader from '$lib/components/ui/PageHeader.svelte';
	import Card from '$lib/components/ui/Card.svelte';
	import { exercises as exerciseDatabase, getExerciseById, muscleGroupLabels, difficultyLabels, equipmentLabels } from '$lib/data/exercises';
	import { getMuscleIcon, getMuscleLabel } from '$lib/utils/muscleIcons';
	import type { MuscleGroup, CustomTemplate } from '$lib/types';
	import MuscleBadge from '$lib/components/ui/MuscleBadge.svelte';
	import { getUserTemplates, saveCustomTemplate, deleteTemplate } from '$lib/firebase/firestore';
	import { generateId } from '$lib/utils/helpers';

	let workoutName = $state('');
	let showCustomizeModal = $state(false);
	let customizingTemplate = $state<Template | null>(null);
	let customExercises = $state<CustomExercise[]>([]);

	// For swapping exercises
	let swappingIndex = $state<number | null>(null);
	let exerciseSearchQuery = $state('');

	// For viewing exercise info
	let viewingExerciseId = $state<string | null>(null);

	// For adding new exercises
	let showAddExercise = $state(false);
	let addExerciseSearch = $state('');

	// For custom templates
	let userTemplates = $state<CustomTemplate[]>([]);
	let loadingTemplates = $state(true);
	let editingTemplateId = $state<string | null>(null);
	let savingTemplate = $state(false);
	let showCreateTemplate = $state(false);
	let newTemplateName = $state('');
	let newTemplateIcon = $state('🏋️');
	let newTemplateDescription = $state('');

	// Template icons to choose from
	const templateIcons = ['🏋️', '💪', '🎯', '🦵', '🔥', '⚡', '💯', '🏆', '⭐', '🚀'];

	// Load user templates on mount
	onMount(async () => {
		if (authStore.uid) {
			try {
				userTemplates = await getUserTemplates(authStore.uid);
			} catch (err) {
				console.error('Error loading templates:', err);
			} finally {
				loadingTemplates = false;
			}
		} else {
			loadingTemplates = false;
		}
	});

	// Check for copied template on mount
	$effect(() => {
		const isCopied = $page.url.searchParams.get('copied');
		if (isCopied && typeof window !== 'undefined') {
			const copiedTemplateStr = sessionStorage.getItem('copiedTemplate');
			if (copiedTemplateStr) {
				try {
					const copiedTemplate = JSON.parse(copiedTemplateStr);
					sessionStorage.removeItem('copiedTemplate');

					// Create a template from the copied workout
					const template: Template = {
						id: 'copied',
						name: copiedTemplate.name || 'Rutina Copiada',
						icon: '📋',
						description: 'Copiada de otro atleta',
						color: 'from-teal-500 to-cyan-500',
						muscleGroups: [],
						exercises: copiedTemplate.exercises.map((ex: { exerciseId: string; exerciseName: string; sets: number; targetReps: number }) => ({
							id: ex.exerciseId,
							name: ex.exerciseName,
							sets: ex.sets || 3
						}))
					};

					// Open customize modal with copied template
					customizingTemplate = template;
					customExercises = template.exercises.map(ex => ({ ...ex, included: true }));
					workoutName = template.name;
					showCustomizeModal = true;
					toastStore.success('Rutina copiada correctamente');
				} catch (err) {
					console.error('Error parsing copied template:', err);
				}
			}
		}
	});

	interface TemplateExercise {
		id: string;
		name: string;
		sets: number;
	}

	interface CustomExercise extends TemplateExercise {
		included: boolean;
	}

	// Get filtered exercises for swap/add
	const filteredExercisesForSwap = $derived(
		exerciseDatabase.filter(ex =>
			ex.name.toLowerCase().includes(exerciseSearchQuery.toLowerCase()) &&
			!customExercises.some(ce => ce.id === ex.id)
		).slice(0, 10)
	);

	const filteredExercisesForAdd = $derived(
		exerciseDatabase.filter(ex =>
			ex.name.toLowerCase().includes(addExerciseSearch.toLowerCase()) &&
			!customExercises.some(ce => ce.id === ex.id)
		).slice(0, 10)
	);

	// Get exercise info for viewing
	const viewingExercise = $derived(viewingExerciseId ? getExerciseById(viewingExerciseId) : null);

	interface Template {
		id: string;
		name: string;
		icon: string;
		description: string;
		color: string;
		muscleGroups: string[];
		exercises: TemplateExercise[];
	}

	const templates: Template[] = [
		{
			id: 'push',
			name: 'Push Day',
			icon: '💪',
			description: 'Pecho, hombros y tríceps',
			color: 'from-red-500 to-orange-500',
			muscleGroups: ['Pecho', 'Hombros', 'Tríceps'],
			exercises: [
				{ id: '1', name: 'Press Banca', sets: 4 },
				{ id: '4', name: 'Press Militar', sets: 4 },
				{ id: '7', name: 'Fondos', sets: 3 },
				{ id: '11', name: 'Extensión de Tríceps', sets: 3 },
				{ id: '13', name: 'Elevaciones Laterales', sets: 3 }
			]
		},
		{
			id: 'pull',
			name: 'Pull Day',
			icon: '🎯',
			description: 'Espalda y bíceps',
			color: 'from-blue-500 to-cyan-500',
			muscleGroups: ['Espalda', 'Bíceps'],
			exercises: [
				{ id: '3', name: 'Peso Muerto', sets: 4 },
				{ id: '5', name: 'Remo con Barra', sets: 4 },
				{ id: '6', name: 'Dominadas', sets: 3 },
				{ id: '8', name: 'Jalón al Pecho', sets: 3 },
				{ id: '10', name: 'Curl de Bíceps', sets: 3 }
			]
		},
		{
			id: 'legs',
			name: 'Leg Day',
			icon: '🦵',
			description: 'Piernas y glúteos',
			color: 'from-green-500 to-emerald-500',
			muscleGroups: ['Cuádriceps', 'Femorales', 'Glúteos'],
			exercises: [
				{ id: '2', name: 'Sentadilla', sets: 5 },
				{ id: '14', name: 'Peso Muerto Rumano', sets: 4 },
				{ id: '15', name: 'Zancadas', sets: 3 },
				{ id: '12', name: 'Curl Femoral', sets: 3 },
				{ id: '16', name: 'Elevaciones de Gemelos', sets: 4 }
			]
		},
		{
			id: 'fullbody',
			name: 'Full Body',
			icon: '🔥',
			description: 'Todo el cuerpo',
			color: 'from-purple-500 to-pink-500',
			muscleGroups: ['Pecho', 'Espalda', 'Piernas'],
			exercises: [
				{ id: '2', name: 'Sentadilla', sets: 4 },
				{ id: '1', name: 'Press Banca', sets: 4 },
				{ id: '5', name: 'Remo con Barra', sets: 4 },
				{ id: '4', name: 'Press Militar', sets: 3 },
				{ id: '15', name: 'Zancadas', sets: 3 }
			]
		},
		{
			id: 'upper',
			name: 'Upper Body',
			icon: '💯',
			description: 'Tren superior',
			color: 'from-yellow-500 to-amber-500',
			muscleGroups: ['Pecho', 'Espalda', 'Hombros', 'Brazos'],
			exercises: [
				{ id: '1', name: 'Press Banca', sets: 4 },
				{ id: '6', name: 'Dominadas', sets: 4 },
				{ id: '4', name: 'Press Militar', sets: 3 },
				{ id: '10', name: 'Curl de Bíceps', sets: 3 },
				{ id: '11', name: 'Extensión de Tríceps', sets: 3 }
			]
		},
		{
			id: 'core',
			name: 'Core & Abs',
			icon: '⚡',
			description: 'Abdominales y core',
			color: 'from-indigo-500 to-violet-500',
			muscleGroups: ['Core', 'Abdominales'],
			exercises: [
				{ id: '17', name: 'Plancha', sets: 3 },
				{ id: '18', name: 'Crunch Abdominal', sets: 3 },
				{ id: '19', name: 'Russian Twists', sets: 3 },
				{ id: '20', name: 'Mountain Climbers', sets: 3 },
				{ id: '21', name: 'Elevación de Piernas', sets: 3 }
			]
		}
	];

	function openCustomizeModal(template: Template) {
		editingTemplateId = null;
		customizingTemplate = template;
		customExercises = template.exercises.map(ex => ({ ...ex, included: true }));
		workoutName = template.name;
		showCustomizeModal = true;
	}

	function toggleExercise(index: number) {
		customExercises[index].included = !customExercises[index].included;
	}

	function updateSets(index: number, delta: number) {
		const newSets = customExercises[index].sets + delta;
		if (newSets >= 1 && newSets <= 10) {
			customExercises[index].sets = newSets;
		}
	}

	function openSwapExercise(index: number) {
		swappingIndex = index;
		exerciseSearchQuery = '';
	}

	function closeSwapExercise() {
		swappingIndex = null;
		exerciseSearchQuery = '';
	}

	function swapExercise(newExerciseId: string) {
		if (swappingIndex === null) return;
		const newExercise = getExerciseById(newExerciseId);
		if (newExercise) {
			customExercises[swappingIndex] = {
				id: newExercise.id,
				name: newExercise.name,
				sets: customExercises[swappingIndex].sets,
				included: true
			};
		}
		closeSwapExercise();
	}

	function viewExerciseInfo(exerciseId: string) {
		viewingExerciseId = exerciseId;
	}

	function closeExerciseInfo() {
		viewingExerciseId = null;
	}

	function openAddExercise() {
		showAddExercise = true;
		addExerciseSearch = '';
	}

	function closeAddExercise() {
		showAddExercise = false;
		addExerciseSearch = '';
	}

	function addNewExercise(exerciseId: string) {
		const exercise = getExerciseById(exerciseId);
		if (exercise) {
			customExercises = [...customExercises, {
				id: exercise.id,
				name: exercise.name,
				sets: 3,
				included: true
			}];
		}
		closeAddExercise();
	}

	function removeExercise(index: number) {
		customExercises = customExercises.filter((_, i) => i !== index);
	}

	function moveExerciseUp(index: number) {
		if (index <= 0) return;
		const newExercises = [...customExercises];
		[newExercises[index - 1], newExercises[index]] = [newExercises[index], newExercises[index - 1]];
		customExercises = newExercises;
	}

	function moveExerciseDown(index: number) {
		if (index >= customExercises.length - 1) return;
		const newExercises = [...customExercises];
		[newExercises[index], newExercises[index + 1]] = [newExercises[index + 1], newExercises[index]];
		customExercises = newExercises;
	}

	function getDifficultyColor(difficulty: string) {
		switch (difficulty) {
			case 'beginner': return 'badge-success';
			case 'intermediate': return 'badge-warning';
			case 'advanced': return 'badge-error';
			default: return 'badge-neutral';
		}
	}

	function startCustomizedWorkout() {
		if (!customizingTemplate) return;

		const includedExercises = customExercises.filter(ex => ex.included);
		if (includedExercises.length === 0) {
			toastStore.warning('Selecciona al menos un ejercicio');
			return;
		}

		const name = workoutName.trim() || customizingTemplate.name;
		workoutStore.startWorkout(name);

		includedExercises.forEach(exercise => {
			workoutStore.addExercise(exercise.id, exercise.name);
			const exerciseIndex = workoutStore.activeWorkout?.exercises.length! - 1;
			for (let i = 0; i < exercise.sets; i++) {
				workoutStore.addSet(exerciseIndex, {
					setNumber: i + 1,
					reps: undefined,
					weight: undefined,
					completed: false
				});
			}
		});

		closeCustomizeModal();
		goto('/workout');
	}

	function startTemplateDirectly(template: Template) {
		const name = workoutName.trim() || template.name;
		workoutStore.startWorkout(name);

		template.exercises.forEach(exercise => {
			workoutStore.addExercise(exercise.id, exercise.name);
			const exerciseIndex = workoutStore.activeWorkout?.exercises.length! - 1;
			for (let i = 0; i < exercise.sets; i++) {
				workoutStore.addSet(exerciseIndex, {
					setNumber: i + 1,
					reps: undefined,
					weight: undefined,
					completed: false
				});
			}
		});

		goto('/workout');
	}

	function handleCustomWorkout() {
		workoutStore.startWorkout(workoutName.trim() || 'Rutina Personalizada');
		goto('/workout');
	}

	const includedCount = $derived(customExercises.filter(ex => ex.included).length);
	const totalSets = $derived(customExercises.filter(ex => ex.included).reduce((sum, ex) => sum + ex.sets, 0));

	// Check if we're editing an existing template
	const isEditingTemplate = $derived(editingTemplateId !== null);

	async function saveAsTemplate() {
		if (!authStore.uid || includedCount === 0) return;

		savingTemplate = true;
		try {
			const now = { seconds: Math.floor(Date.now() / 1000), nanoseconds: 0 };
			const templateData: CustomTemplate = {
				id: editingTemplateId || generateId(),
				userId: authStore.uid,
				name: workoutName.trim() || customizingTemplate?.name || 'Mi Plantilla',
				icon: customizingTemplate?.icon || '🏋️',
				description: customizingTemplate?.description,
				exercises: customExercises.filter(ex => ex.included).map(ex => ({
					id: ex.id,
					name: ex.name,
					sets: ex.sets
				})),
				createdAt: editingTemplateId
					? (userTemplates.find(t => t.id === editingTemplateId)?.createdAt || now) as any
					: now as any,
				updatedAt: now as any
			};

			await saveCustomTemplate(authStore.uid, templateData);

			// Update local state
			if (editingTemplateId) {
				userTemplates = userTemplates.map(t => t.id === editingTemplateId ? templateData : t);
				toastStore.success('Plantilla actualizada');
			} else {
				userTemplates = [templateData, ...userTemplates];
				toastStore.success('Plantilla guardada');
			}

			closeCustomizeModal();
		} catch (err) {
			console.error('Error saving template:', err);
			toastStore.error('Error al guardar la plantilla');
		} finally {
			savingTemplate = false;
		}
	}

	function openEditTemplate(template: CustomTemplate) {
		editingTemplateId = template.id;
		customizingTemplate = {
			id: template.id,
			name: template.name,
			icon: template.icon,
			description: template.description || '',
			color: 'from-teal-500 to-cyan-500',
			muscleGroups: [],
			exercises: template.exercises
		};
		customExercises = template.exercises.map(ex => ({ ...ex, included: true }));
		workoutName = template.name;
		showCustomizeModal = true;
	}

	async function handleDeleteTemplate(templateId: string) {
		if (!authStore.uid) return;

		toastStore.confirm('¿Eliminar esta plantilla?', async () => {
			try {
				await deleteTemplate(authStore.uid!, templateId);
				userTemplates = userTemplates.filter(t => t.id !== templateId);
				toastStore.success('Plantilla eliminada');
			} catch (err) {
				console.error('Error deleting template:', err);
				toastStore.error('Error al eliminar la plantilla');
			}
		});
	}

	function startTemplateFromCustom(template: CustomTemplate) {
		workoutStore.startWorkout(template.name);

		template.exercises.forEach(exercise => {
			workoutStore.addExercise(exercise.id, exercise.name);
			const exerciseIndex = workoutStore.activeWorkout?.exercises.length! - 1;
			for (let i = 0; i < exercise.sets; i++) {
				workoutStore.addSet(exerciseIndex, {
					setNumber: i + 1,
					reps: undefined,
					weight: undefined,
					completed: false
				});
			}
		});

		goto('/workout');
	}

	function openCreateTemplate() {
		editingTemplateId = null;
		customizingTemplate = {
			id: 'new',
			name: 'Nueva Plantilla',
			icon: '🏋️',
			description: '',
			color: 'from-teal-500 to-cyan-500',
			muscleGroups: [],
			exercises: []
		};
		customExercises = [];
		workoutName = '';
		showCustomizeModal = true;
	}

	function closeCustomizeModal() {
		showCustomizeModal = false;
		customizingTemplate = null;
		customExercises = [];
		editingTemplateId = null;
	}
</script>

<PageHeader title="Nuevo Entrenamiento" subtitle="Elige una plantilla o empieza vacío" showBack />

<div class="page-container">
	<!-- Quick Start - Empty Workout -->
	<Card variant="glass" class="mb-6 animate-slide-up">
		<div class="card-body">
			<div class="flex flex-col sm:flex-row items-start sm:items-center gap-4">
				<div class="flex items-center gap-4 flex-1">
					<div class="text-4xl">✨</div>
					<div class="flex-1">
						<h2 class="text-lg font-bold mb-1">Rutina Vacía</h2>
						<p class="text-sm text-base-content/70">
							Empieza sin ejercicios y añade los que quieras
						</p>
					</div>
				</div>
				<button
					onclick={handleCustomWorkout}
					class="btn btn-primary btn-lg gap-2 shadow-glow w-full sm:w-auto"
				>
					<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
					</svg>
					Empezar Vacío
				</button>
			</div>
		</div>
	</Card>

	<!-- Templates Section -->
	<div class="section">
		<h3 class="text-xl font-bold mb-2 flex items-center gap-2">
			<span>⚡</span>
			<span>Plantillas Prediseñadas</span>
		</h3>
		<p class="text-sm text-base-content/60 mb-4">
			Usa una plantilla directamente o personalízala a tu gusto
		</p>

		<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
			{#each templates as template}
				<div class="card bg-gradient-to-br {template.color} text-white shadow-card hover:shadow-card-hover transition-all duration-300">
					<div class="card-body p-5">
						<!-- Header -->
						<div class="flex items-start justify-between mb-3">
							<div class="flex items-center gap-3">
								<div class="text-4xl">{template.icon}</div>
								<div>
									<h4 class="text-lg font-bold">{template.name}</h4>
									<p class="text-sm opacity-80">{template.description}</p>
								</div>
							</div>
						</div>

						<!-- Stats -->
						<div class="flex items-center gap-2 mb-3">
							<span class="badge badge-sm bg-white/30 border-white/40 text-white font-bold">
								{template.exercises.length} ejercicios
							</span>
							<span class="badge badge-sm bg-white/30 border-white/40 text-white font-bold">
								{template.exercises.reduce((sum, ex) => sum + ex.sets, 0)} sets
							</span>
						</div>

						<!-- Muscle Groups -->
						<div class="flex flex-wrap gap-1 mb-4">
							{#each template.muscleGroups as muscle}
								<span class="badge badge-xs bg-white/20 border-white/30 text-white">
									{muscle}
								</span>
							{/each}
						</div>

						<!-- Action Buttons -->
						<div class="flex gap-2">
							<button
								onclick={() => openCustomizeModal(template)}
								class="btn btn-sm bg-white/20 border-white/30 hover:bg-white/30 text-white flex-1 gap-1"
							>
								<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
									<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
								</svg>
								Personalizar
							</button>
							<button
								onclick={() => startTemplateDirectly(template)}
								class="btn btn-sm bg-white text-gray-800 hover:bg-gray-100 border-0 flex-1 gap-1 font-bold"
							>
								<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
									<path d="M8 5v14l11-7z"/>
								</svg>
								Iniciar
							</button>
						</div>
					</div>
				</div>
			{/each}
		</div>
	</div>

	<!-- User Custom Templates Section -->
	{#if authStore.isAuthenticated}
		<div class="section mt-8">
			<div class="flex items-center justify-between mb-4">
				<h3 class="text-xl font-bold flex items-center gap-2">
					<span>📁</span>
					<span>Mis Plantillas</span>
				</h3>
				<button
					onclick={openCreateTemplate}
					class="btn btn-sm btn-primary gap-1"
				>
					<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
						<path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
					</svg>
					Crear Plantilla
				</button>
			</div>

			{#if loadingTemplates}
				<div class="flex justify-center py-8">
					<span class="loading loading-spinner loading-md text-primary"></span>
				</div>
			{:else if userTemplates.length === 0}
				<div class="card bg-base-200 shadow-sm">
					<div class="card-body items-center text-center py-8">
						<div class="text-4xl mb-2">📝</div>
						<p class="text-base-content/70 text-sm">
							Aún no tienes plantillas personalizadas
						</p>
						<button
							onclick={openCreateTemplate}
							class="btn btn-primary btn-sm mt-2"
						>
							Crear mi primera plantilla
						</button>
					</div>
				</div>
			{:else}
				<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
					{#each userTemplates as template}
						<div class="card bg-gradient-to-br from-teal-500 to-cyan-500 text-white shadow-card hover:shadow-card-hover transition-all duration-300">
							<div class="card-body p-5">
								<div class="flex items-start justify-between mb-3">
									<div class="flex items-center gap-3">
										<div class="text-4xl">{template.icon}</div>
										<div>
											<h4 class="text-lg font-bold">{template.name}</h4>
											{#if template.description}
												<p class="text-sm opacity-80">{template.description}</p>
											{/if}
										</div>
									</div>
									<button
										onclick={() => handleDeleteTemplate(template.id)}
										class="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
										title="Eliminar plantilla"
									>
										<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
											<path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
										</svg>
									</button>
								</div>

								<div class="flex items-center gap-2 mb-4">
									<span class="badge badge-sm bg-white/30 border-white/40 text-white font-bold">
										{template.exercises.length} ejercicios
									</span>
									<span class="badge badge-sm bg-white/30 border-white/40 text-white font-bold">
										{template.exercises.reduce((sum, ex) => sum + ex.sets, 0)} sets
									</span>
								</div>

								<div class="flex gap-2">
									<button
										onclick={() => openEditTemplate(template)}
										class="btn btn-sm bg-white/20 border-white/30 hover:bg-white/30 text-white flex-1 gap-1"
									>
										<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
											<path stroke-linecap="round" stroke-linejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
										</svg>
										Editar
									</button>
									<button
										onclick={() => startTemplateFromCustom(template)}
										class="btn btn-sm bg-white text-gray-800 hover:bg-gray-100 border-0 flex-1 gap-1 font-bold"
									>
										<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
											<path d="M8 5v14l11-7z"/>
										</svg>
										Iniciar
									</button>
								</div>
							</div>
						</div>
					{/each}
				</div>
			{/if}
		</div>
	{/if}

	<!-- Tips -->
	<div class="alert bg-base-200 shadow-sm mt-6">
		<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" class="stroke-info shrink-0 w-6 h-6">
			<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
		</svg>
		<div class="text-sm">
			<p class="font-bold">Tip:</p>
			<p>
				Pulsa "Personalizar" para ajustar los ejercicios y sets antes de empezar, o "Iniciar" para usar la plantilla tal cual.
			</p>
		</div>
	</div>
</div>

<!-- Customize Template Modal -->
{#if showCustomizeModal && customizingTemplate}
	<div class="modal modal-open z-[50]">
		<div class="modal-box max-w-lg max-h-[85vh] flex flex-col">
			<!-- Modal Header -->
			<div class="flex items-center justify-between mb-4">
				<div class="flex items-center gap-3">
					<span class="text-3xl">{customizingTemplate.icon}</span>
					<div>
						<h3 class="font-bold text-lg">
							{#if isEditingTemplate}
								Editar Plantilla
							{:else if customizingTemplate.id === 'new'}
								Crear Plantilla
							{:else}
								Personalizar {customizingTemplate.name}
							{/if}
						</h3>
						<p class="text-sm text-base-content/60">
							{includedCount} ejercicios, {totalSets} sets
						</p>
					</div>
				</div>
				<button
					onclick={closeCustomizeModal}
					class="p-2 rounded-full text-base-content/50 hover:text-base-content hover:bg-base-200 transition-colors"
				>
					<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
						<path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
					</svg>
				</button>
			</div>

			<!-- Workout Name Input -->
			<div class="mb-4">
				<label class="block text-sm font-medium text-base-content/70 mb-2" for="customWorkoutName">
					Nombre del entrenamiento
				</label>
				<input
					id="customWorkoutName"
					type="text"
					placeholder={customizingTemplate.name}
					class="w-full px-4 py-2.5 text-sm bg-base-200 border-0 rounded-xl focus:ring-2 focus:ring-primary/30 focus:bg-base-100 transition-all"
					bind:value={workoutName}
				/>
			</div>

			<!-- Exercise List -->
			<div class="flex-1 overflow-y-auto overflow-x-visible -mx-6 px-6 pb-4">
				<div class="flex items-center justify-between mb-3">
					<p class="text-sm font-semibold text-base-content/70">Ejercicios incluidos:</p>
					<button
						onclick={openAddExercise}
						class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-primary bg-primary/10 hover:bg-primary/20 rounded-full transition-all duration-200 hover:shadow-sm active:scale-95"
					>
						<svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
							<path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
						</svg>
						Añadir ejercicio
					</button>
				</div>
				<div class="space-y-2">
					{#each customExercises as exercise, index}
						<div class="bg-base-300/50 rounded-xl p-3 {!exercise.included ? 'opacity-40' : ''} transition-opacity">
							<div class="flex items-center gap-2">
								<!-- Reorder Buttons -->
								<div class="flex flex-col gap-0.5 flex-shrink-0">
									<button
										onclick={() => moveExerciseUp(index)}
										disabled={index === 0}
										class="p-1 rounded text-base-content/40 hover:text-primary hover:bg-primary/10 disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
										title="Mover arriba"
									>
										<svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
											<path stroke-linecap="round" stroke-linejoin="round" d="M5 15l7-7 7 7" />
										</svg>
									</button>
									<button
										onclick={() => moveExerciseDown(index)}
										disabled={index === customExercises.length - 1}
										class="p-1 rounded text-base-content/40 hover:text-primary hover:bg-primary/10 disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
										title="Mover abajo"
									>
										<svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
											<path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
										</svg>
									</button>
								</div>

								<!-- Checkbox -->
								<input
									type="checkbox"
									checked={exercise.included}
									onchange={() => toggleExercise(index)}
									class="checkbox checkbox-primary checkbox-sm flex-shrink-0"
								/>

								<!-- Exercise Info -->
								<div class="flex-1 min-w-0">
									<p class="font-medium text-sm truncate">{exercise.name}</p>
								</div>

								<!-- Sets Control -->
								<div class="flex items-center bg-base-100 rounded-lg overflow-hidden flex-shrink-0 border border-base-300">
									<button
										onclick={() => updateSets(index, -1)}
										disabled={!exercise.included || exercise.sets <= 1}
										class="w-7 h-7 flex items-center justify-center text-base-content/60 hover:text-base-content hover:bg-base-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors font-medium"
									>
										−
									</button>
									<span class="font-bold w-6 text-center text-sm bg-base-200/50">{exercise.sets}</span>
									<button
										onclick={() => updateSets(index, 1)}
										disabled={!exercise.included || exercise.sets >= 10}
										class="w-7 h-7 flex items-center justify-center text-base-content/60 hover:text-base-content hover:bg-base-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors font-medium"
									>
										+
									</button>
								</div>

								<!-- Action Buttons -->
								<div class="flex items-center gap-1 flex-shrink-0 bg-base-100 rounded-lg p-0.5">
									<button
										onclick={() => viewExerciseInfo(exercise.id)}
										class="p-1.5 rounded-md text-base-content/60 hover:text-info hover:bg-info/10 transition-colors"
										title="Ver información"
									>
										<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
											<path stroke-linecap="round" stroke-linejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
										</svg>
									</button>
									<button
										onclick={() => openSwapExercise(index)}
										class="p-1.5 rounded-md text-base-content/60 hover:text-warning hover:bg-warning/10 transition-colors"
										title="Cambiar ejercicio"
									>
										<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
											<path stroke-linecap="round" stroke-linejoin="round" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
										</svg>
									</button>
									<button
										onclick={() => removeExercise(index)}
										class="p-1.5 rounded-md text-base-content/60 hover:text-error hover:bg-error/10 transition-colors"
										title="Eliminar"
									>
										<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
											<path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
										</svg>
									</button>
								</div>
							</div>
						</div>
					{/each}
				</div>
			</div>

			<!-- Modal Actions -->
			<div class="modal-action mt-4 pt-4 border-t border-base-300">
				<button
					onclick={closeCustomizeModal}
					class="px-5 py-2.5 text-sm font-medium text-base-content/70 hover:text-base-content hover:bg-base-200 rounded-xl transition-all duration-200"
				>
					Cancelar
				</button>

				{#if isEditingTemplate}
					<!-- Editing a template - show Save button -->
					<button
						onclick={saveAsTemplate}
						disabled={includedCount === 0 || savingTemplate}
						class="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-bold text-white bg-gradient-to-r from-success to-emerald-500 hover:from-success/90 hover:to-emerald-500/90 rounded-xl shadow-lg shadow-success/25 hover:shadow-xl hover:shadow-success/30 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none active:scale-[0.98]"
					>
						{#if savingTemplate}
							<span class="loading loading-spinner loading-sm"></span>
						{:else}
							<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
								<path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
							</svg>
						{/if}
						Guardar Plantilla
					</button>
				{:else}
					<!-- Customizing before workout - show both Save Template and Start buttons -->
					<button
						onclick={saveAsTemplate}
						disabled={includedCount === 0 || savingTemplate}
						class="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-base-content border border-base-300 hover:border-primary hover:text-primary rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
						title="Guardar como plantilla personal"
					>
						{#if savingTemplate}
							<span class="loading loading-spinner loading-sm"></span>
						{:else}
							<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
								<path stroke-linecap="round" stroke-linejoin="round" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
							</svg>
						{/if}
						Guardar
					</button>
					<button
						onclick={startCustomizedWorkout}
						disabled={includedCount === 0}
						class="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-bold text-white bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 rounded-xl shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none active:scale-[0.98]"
					>
						<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
							<path d="M8 5v14l11-7z"/>
						</svg>
						Iniciar Entrenamiento
					</button>
				{/if}
			</div>
		</div>
		<div class="modal-backdrop" onclick={closeCustomizeModal}></div>
	</div>
{/if}

<!-- Swap Exercise Sub-Modal -->
{#if swappingIndex !== null}
	<div class="modal modal-open z-[200]">
		<div class="modal-box max-w-md">
			<div class="flex items-center justify-between mb-4">
				<h3 class="font-bold text-lg">Cambiar Ejercicio</h3>
				<button
					onclick={closeSwapExercise}
					class="p-2 rounded-full text-base-content/50 hover:text-base-content hover:bg-base-200 transition-colors"
				>
					<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
						<path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
					</svg>
				</button>
			</div>

			<p class="text-sm text-base-content/60 mb-3">
				Reemplazar: <span class="font-semibold text-base-content">{customExercises[swappingIndex]?.name}</span>
			</p>

			<!-- Search -->
			<div class="relative mb-4">
				<svg xmlns="http://www.w3.org/2000/svg" class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-base-content/40" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
					<path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
				</svg>
				<input
					type="text"
					placeholder="Buscar ejercicio..."
					class="w-full pl-10 pr-4 py-2.5 text-sm bg-base-200 border-0 rounded-xl focus:ring-2 focus:ring-primary/30 focus:bg-base-100 transition-all"
					bind:value={exerciseSearchQuery}
				/>
			</div>

			<!-- Exercise List -->
			<div class="max-h-64 overflow-y-auto space-y-1">
				{#if filteredExercisesForSwap.length === 0}
					<p class="text-center text-base-content/60 py-4">No se encontraron ejercicios</p>
				{:else}
					{#each filteredExercisesForSwap as ex}
						<button
							onclick={() => swapExercise(ex.id)}
							class="w-full text-left p-3 rounded-lg hover:bg-base-300 transition-colors border border-transparent hover:border-base-content/10"
						>
							<div class="flex items-center gap-3">
								<span class="text-2xl">{getMuscleIcon(ex.muscleGroups[0])}</span>
								<div class="flex-1">
									<p class="font-medium">{ex.name}</p>
									<div class="flex gap-1 mt-1">
										{#each ex.muscleGroups.slice(0, 2) as muscle}
											<MuscleBadge muscle={muscle} size="xs" showIcon={false} />
										{/each}
									</div>
								</div>
								<span class="badge badge-sm badge-ghost">{difficultyLabels[ex.difficulty]}</span>
							</div>
						</button>
					{/each}
				{/if}
			</div>
		</div>
		<div class="modal-backdrop" onclick={closeSwapExercise}></div>
	</div>
{/if}

<!-- View Exercise Info Sub-Modal -->
{#if viewingExercise}
	<div class="modal modal-open z-[200]">
		<div class="modal-box max-w-lg max-h-[80vh] overflow-y-auto">
			<div class="flex items-center justify-between mb-4">
				<h3 class="font-bold text-xl">{viewingExercise.name}</h3>
				<button
					onclick={closeExerciseInfo}
					class="p-2 rounded-full text-base-content/50 hover:text-base-content hover:bg-base-200 transition-colors"
				>
					<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
						<path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
					</svg>
				</button>
			</div>

			<!-- Description -->
			<p class="text-base-content/80 mb-4">{viewingExercise.description}</p>

			<!-- Tags -->
			<div class="flex gap-2 flex-wrap mb-4">
				{#each viewingExercise.muscleGroups as muscle}
					<MuscleBadge {muscle} size="sm" />
				{/each}
				<span class="badge badge-outline">{equipmentLabels[viewingExercise.equipment]}</span>
				<span class="badge {getDifficultyColor(viewingExercise.difficulty)}">{difficultyLabels[viewingExercise.difficulty]}</span>
			</div>

			<!-- Instructions -->
			{#if viewingExercise.instructions.length > 0}
				<div class="mb-4">
					<h4 class="font-bold mb-2 flex items-center gap-2">
						<span>📋</span> Instrucciones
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

			<!-- Tips -->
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
				<a
					href="/exercises/{viewingExercise.id}"
					class="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-base-content border border-base-300 hover:border-primary hover:text-primary rounded-xl transition-all duration-200"
				>
					Ver página completa
					<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
						<path stroke-linecap="round" stroke-linejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
					</svg>
				</a>
				<button
					onclick={closeExerciseInfo}
					class="px-5 py-2 text-sm font-medium text-base-content/70 hover:text-base-content hover:bg-base-200 rounded-xl transition-all duration-200"
				>
					Cerrar
				</button>
			</div>
		</div>
		<div class="modal-backdrop" onclick={closeExerciseInfo}></div>
	</div>
{/if}

<!-- Add Exercise Sub-Modal -->
{#if showAddExercise}
	<div class="modal modal-open z-[200]">
		<div class="modal-box max-w-md">
			<div class="flex items-center justify-between mb-4">
				<h3 class="font-bold text-lg">Añadir Ejercicio</h3>
				<button
					onclick={closeAddExercise}
					class="p-2 rounded-full text-base-content/50 hover:text-base-content hover:bg-base-200 transition-colors"
				>
					<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
						<path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
					</svg>
				</button>
			</div>

			<!-- Search -->
			<div class="relative mb-4">
				<svg xmlns="http://www.w3.org/2000/svg" class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-base-content/40" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
					<path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
				</svg>
				<input
					type="text"
					placeholder="Buscar ejercicio..."
					class="w-full pl-10 pr-4 py-2.5 text-sm bg-base-200 border-0 rounded-xl focus:ring-2 focus:ring-primary/30 focus:bg-base-100 transition-all"
					bind:value={addExerciseSearch}
				/>
			</div>

			<!-- Exercise List -->
			<div class="max-h-72 overflow-y-auto space-y-1">
				{#if filteredExercisesForAdd.length === 0}
					<p class="text-center text-base-content/60 py-4">No se encontraron ejercicios</p>
				{:else}
					{#each filteredExercisesForAdd as ex}
						<button
							onclick={() => addNewExercise(ex.id)}
							class="w-full text-left p-3 rounded-lg hover:bg-base-300 transition-colors border border-transparent hover:border-base-content/10 group"
						>
							<div class="flex items-center gap-3">
								<span class="text-2xl">{getMuscleIcon(ex.muscleGroups[0])}</span>
								<div class="flex-1">
									<p class="font-medium">{ex.name}</p>
									<div class="flex gap-1 mt-1">
										{#each ex.muscleGroups.slice(0, 2) as muscle}
											<MuscleBadge muscle={muscle as MuscleGroup} size="xs" showIcon={false} />
										{/each}
									</div>
								</div>
								<div class="flex items-center gap-2">
									<span class="badge badge-sm badge-ghost">{difficultyLabels[ex.difficulty]}</span>
									<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-primary opacity-0 group-hover:opacity-100 transition-opacity" fill="none" viewBox="0 0 24 24" stroke="currentColor">
										<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
									</svg>
								</div>
							</div>
						</button>
					{/each}
				{/if}
			</div>

			<div class="modal-action pt-4 border-t border-base-300">
				<button
					onclick={closeAddExercise}
					class="px-5 py-2 text-sm font-medium text-base-content/70 hover:text-base-content hover:bg-base-200 rounded-xl transition-all duration-200"
				>
					Cancelar
				</button>
			</div>
		</div>
		<div class="modal-backdrop" onclick={closeAddExercise}></div>
	</div>
{/if}
