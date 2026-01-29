<script lang="ts">
	import { authStore } from '$lib/stores/auth.svelte';
	import { workoutStore } from '$lib/stores/workout.svelte';
	import { toastStore } from '$lib/stores/toast.svelte';
	import { signOut } from '$lib/firebase/auth';
	import { goto } from '$app/navigation';
	import { getUserWorkouts } from '$lib/firebase/firestore';
	import type { Workout } from '$lib/types';
	import { formatDate } from '$lib/utils/helpers';
	import { onMount } from 'svelte';
	import StatCard from '$lib/components/ui/StatCard.svelte';
	import WorkoutCard from '$lib/components/workout/WorkoutCard.svelte';
	import EmptyState from '$lib/components/ui/EmptyState.svelte';
	import LoadingSpinner from '$lib/components/ui/LoadingSpinner.svelte';
	import Button from '$lib/components/ui/Button.svelte';

	let recentWorkouts = $state<Workout[]>([]);
	let loading = $state(true);

	onMount(async () => {
		if (authStore.uid) {
			try {
				recentWorkouts = await getUserWorkouts(authStore.uid, 5);
			} catch (error) {
				console.error('Failed to load workouts:', error);
			} finally {
				loading = false;
			}
		}
	});

	async function handleLogout() {
		await signOut();
		goto('/auth/login');
	}

	const userName = $derived(
		authStore.userData?.nickname ||
		authStore.userData?.displayName?.split(' ')[0] ||
		authStore.currentUser?.displayName?.split(' ')[0] ||
		'Forger'
	);
	const totalWorkouts = $derived(authStore.userData?.stats?.totalWorkouts || 0);
	const currentStreak = $derived(authStore.userData?.stats?.currentStreak || 0);
	const longestStreak = $derived(authStore.userData?.stats?.longestStreak || 0);

	// Get time of day greeting
	const getGreeting = () => {
		const hour = new Date().getHours();
		if (hour < 12) return '¡Buenos días';
		if (hour < 18) return '¡Buenas tardes';
		return '¡Buenas noches';
	};
</script>

<div class="page-container">
	<!-- Header with Profile -->
	<div class="flex justify-between items-start gap-4 mb-8 animate-slide-down">
		<div class="flex items-center gap-3 md:gap-4 min-w-0">
			<div class="avatar placeholder flex-shrink-0">
				<div class="bg-primary text-primary-content rounded-full w-12 h-12 md:w-14 md:h-14 ring ring-primary ring-offset-base-100 ring-offset-2">
					{#if authStore.userData?.photoURL}
						<img src={authStore.userData.photoURL} alt="Perfil" />
					{:else}
						<span class="text-lg md:text-xl font-bold">{userName[0]}</span>
					{/if}
				</div>
			</div>
			<div class="min-w-0 flex-1">
				<h1 class="text-xl md:text-2xl lg:text-3xl font-bold mb-1" style="background: linear-gradient(135deg, #ff6b35 0%, #f77f00 50%, #004e89 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;">
					{getGreeting()}, {userName}!
				</h1>
				<p class="text-sm md:text-base text-base-content/70">
					{#if workoutStore.isActive}
						<span class="inline-flex items-center gap-1">
							<span class="text-error">🔥</span> Entrenamiento en progreso
						</span>
					{:else}
						<span class="inline-flex items-center gap-1">
							💪 Listo para entrenar
						</span>
					{/if}
				</p>
			</div>
		</div>
		<div class="dropdown dropdown-end flex-shrink-0">
			<label tabindex="0" class="btn btn-ghost btn-sm btn-circle tap-highlight-none">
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
						d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"
					/>
				</svg>
			</label>
			<ul
				tabindex="0"
				class="dropdown-content z-[1] menu p-2 shadow-xl bg-base-200 rounded-box w-52 gap-1"
			>
				<li>
					<a href="/progress" class="tap-highlight-none">
						<span>📊</span>
						<span>Mi Progreso</span>
					</a>
				</li>
				<li>
					<a href="/settings" class="tap-highlight-none">
						<span>⚙️</span>
						<span>Configuración</span>
					</a>
				</li>
				<li>
					<a href="/social" class="tap-highlight-none">
						<span>👥</span>
						<span>Comunidad</span>
					</a>
				</li>
				<li class="menu-title">
					<span class="opacity-50">─────────</span>
				</li>
				<li>
					<button onclick={handleLogout} class="text-error tap-highlight-none">
						<span>🚪</span>
						<span>Cerrar Sesión</span>
					</button>
				</li>
			</ul>
		</div>
	</div>

	<!-- Stats Grid -->
	<div class="grid grid-cols-3 gap-2 sm:gap-4 mb-6 animate-fade-in">
		<StatCard
			title="Total Entrenamientos"
			value={totalWorkouts}
			icon="💪"
			description="Sesiones completadas"
			onclick={() => goto('/progress')}
		/>
		<StatCard
			title="Racha Actual"
			value={currentStreak}
			icon="🔥"
			description="días consecutivos"
			trend={currentStreak > 0 ? { value: 10, isPositive: true } : undefined}
		/>
		<StatCard
			title="Mejor Racha"
			value={longestStreak}
			icon="⭐"
			description="récord personal"
		/>
	</div>

	<!-- Continue Active Workout or Start New -->
	{#if workoutStore.isActive}
		<div class="card bg-gradient-to-br from-primary to-accent text-white shadow-glow mb-6 animate-scale-in overflow-hidden relative">
			<div class="absolute inset-0 bg-black/10"></div>
			<div class="card-body relative z-10 p-5 sm:p-6">
				<div class="flex items-start justify-between gap-3 mb-3">
					<div class="flex items-center gap-2">
						<span class="text-3xl">🔥</span>
						<h2 class="text-lg sm:text-xl md:text-2xl font-bold">Entrenamiento en progreso</h2>
					</div>
					<div class="badge badge-warning badge-sm sm:badge-md animate-pulse font-bold">ACTIVO</div>
				</div>
				<p class="text-sm sm:text-base opacity-90 mb-4">
					Continúa donde lo dejaste y completa tu sesión
				</p>
				<div class="card-actions">
					<button
						onclick={() => goto('/workout')}
						class="btn btn-md bg-white text-primary hover:bg-base-100 border-0 w-full sm:w-auto gap-2"
					>
						<span>Continuar Entrenamiento</span>
						<span>→</span>
					</button>
				</div>
			</div>
		</div>
	{:else}
		<div class="card bg-gradient-to-br from-secondary to-primary text-white shadow-card-hover mb-6 animate-scale-in overflow-hidden relative transition-transform duration-300 hover:scale-[1.02] active:scale-100">
			<div class="absolute inset-0 bg-black/10"></div>
			<div class="card-body relative z-10 p-5 sm:p-6">
				<div class="flex items-center gap-2 mb-2">
					<span class="text-3xl">💪</span>
					<h2 class="text-lg sm:text-xl md:text-2xl font-bold">¿Listo para entrenar?</h2>
				</div>
				<p class="text-sm sm:text-base opacity-90 mb-4">
					Crea una nueva rutina o usa una plantilla predefinida
				</p>
				<div class="flex flex-col sm:flex-row gap-2">
					<button
						onclick={() => goto('/exercises')}
						class="btn btn-ghost bg-white/10 border-white/20 hover:bg-white/20 flex-1"
					>
						Ver Ejercicios
					</button>
					<button
						onclick={() => goto('/workout/new')}
						class="btn bg-white text-primary hover:bg-base-100 border-0 flex-1 gap-2 font-bold"
					>
						<span>Empezar Ahora</span>
						<span>💪</span>
					</button>
				</div>
			</div>
		</div>
	{/if}

	<!-- Recent Workouts Section -->
	<div class="section">
		<div class="flex items-center justify-between mb-4">
			<h2 class="text-xl md:text-2xl font-bold">Entrenamientos Recientes</h2>
			{#if recentWorkouts.length > 0}
				<a href="/progress" class="link link-primary text-sm">Ver todos →</a>
			{/if}
		</div>

		{#if loading}
			<LoadingSpinner text="Cargando entrenamientos..." />
		{:else if recentWorkouts.length === 0}
			<EmptyState
				icon="🏋️"
				title="Sin entrenamientos aún"
				description="Comienza tu primer entrenamiento y empieza a trackear tu progreso"
				actionLabel="Crear mi primer entrenamiento"
				onAction={() => goto('/workout/new')}
			/>
		{:else}
			<div class="grid gap-4">
				{#each recentWorkouts as workout}
					<WorkoutCard {workout} onclick={() => goto(`/workout/${workout.id}`)} />
				{/each}
			</div>
		{/if}
	</div>

	<!-- Quick Access Grid -->
	<div class="section">
		<h2 class="text-xl md:text-2xl font-bold mb-4">Acceso Rápido</h2>
		<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
			<a
				href="/exercises"
				class="card bg-base-200 hover:bg-base-300 shadow-card hover:shadow-card-hover transition-all duration-300 tap-highlight-none"
			>
				<div class="card-body flex-row items-center gap-4">
					<div class="text-4xl">📚</div>
					<div class="flex-1">
						<h3 class="font-bold text-lg">Biblioteca de Ejercicios</h3>
						<p class="text-sm text-base-content/70">Explora todos los ejercicios disponibles</p>
					</div>
					<svg
						xmlns="http://www.w3.org/2000/svg"
						class="h-6 w-6 text-base-content/40"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
					>
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
					</svg>
				</div>
			</a>

			<a
				href="/progress"
				class="card bg-base-200 hover:bg-base-300 shadow-card hover:shadow-card-hover transition-all duration-300 tap-highlight-none"
			>
				<div class="card-body flex-row items-center gap-4">
					<div class="text-4xl">📊</div>
					<div class="flex-1">
						<h3 class="font-bold text-lg">Mi Progreso</h3>
						<p class="text-sm text-base-content/70">Analiza tus estadísticas y mejoras</p>
					</div>
					<svg
						xmlns="http://www.w3.org/2000/svg"
						class="h-6 w-6 text-base-content/40"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
					>
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
					</svg>
				</div>
			</a>
		</div>
	</div>

	<!-- Motivational Quote (Optional) -->
	<div class="card bg-base-200 border-l-4 border-primary mt-8 animate-fade-in">
		<div class="card-body p-4">
			<p class="text-sm md:text-base italic text-base-content/80">
				"El único entrenamiento malo es el que no hiciste."
			</p>
		</div>
	</div>
</div>
