<script lang="ts">
	import { page } from '$app/stores';
	import { goto } from '$app/navigation';
	import { authStore } from '$lib/stores/auth.svelte';
	import { getUserById, getPublicWorkouts, followUser, unfollowUser, getOrCreateChat } from '$lib/firebase/firestore';
	import { workoutStore } from '$lib/stores/workout.svelte';
	import type { User, Workout } from '$lib/types';

	let user = $state<User | null>(null);
	let workouts = $state<Workout[]>([]);
	let loading = $state(true);
	let followLoading = $state(false);
	let messageLoading = $state(false);
	let copyingWorkout = $state<string | null>(null);
	let errorMessage = $state<string | null>(null);

	// Load user data when page params change
	$effect(() => {
		const currentUserId = $page.params.id;
		if (currentUserId) {
			loadUserProfile(currentUserId);
		}
	});

	// Keep userId as derived for other uses
	const userId = $derived($page.params.id ?? '');

	async function loadUserProfile(profileUserId: string) {
		if (!profileUserId) {
			console.error('No userId provided');
			loading = false;
			errorMessage = 'ID de usuario no proporcionado';
			return;
		}

		console.log('Loading profile for userId:', profileUserId);
		loading = true;
		errorMessage = null;
		user = null;
		workouts = [];

		try {
			// Fetch user data first
			const userData = await getUserById(profileUserId);
			console.log('User data fetched:', userData ? 'found' : 'not found', userData);

			if (userData) {
				user = userData;
				// Only fetch workouts if user exists
				try {
					const userWorkouts = await getPublicWorkouts(profileUserId, 20);
					console.log('Workouts fetched:', userWorkouts.length);
					workouts = userWorkouts;
				} catch (workoutErr) {
					console.error('Error fetching workouts:', workoutErr);
					workouts = [];
				}
			} else {
				console.warn('User not found in Firestore for userId:', profileUserId);
				errorMessage = `Usuario con ID ${profileUserId.slice(0, 8)}... no encontrado`;
			}
		} catch (err) {
			console.error('Error loading user profile:', err);
			errorMessage = 'Error al cargar el perfil';
		} finally {
			loading = false;
		}
	}

	function isFollowing(): boolean {
		if (!userId) return false;
		return authStore.userData?.following?.includes(userId) || false;
	}

	function isOwnProfile(): boolean {
		return authStore.uid === userId;
	}

	async function toggleFollow() {
		if (!authStore.uid || !userId || followLoading || isOwnProfile()) return;

		followLoading = true;
		try {
			if (isFollowing()) {
				await unfollowUser(authStore.uid, userId);
				if (authStore.userData) {
					// Filter out undefined values
					const following = (authStore.userData.following || []).filter(id => !!id && id !== userId);
					authStore.updateLocalUserData({ following });
				}
			} else {
				await followUser(authStore.uid, userId);
				if (authStore.userData) {
					// Filter out undefined values
					const following = [...(authStore.userData.following || []).filter(id => !!id), userId];
					authStore.updateLocalUserData({ following });
				}
			}
		} catch (err) {
			console.error('Error toggling follow:', err);
		} finally {
			followLoading = false;
		}
	}

	async function startChat() {
		if (!authStore.uid || !authStore.userData || !user || messageLoading || isOwnProfile()) return;

		messageLoading = true;
		try {
			const chat = await getOrCreateChat(
				authStore.uid,
				userId,
				authStore.userData.displayName || 'Usuario',
				authStore.userData.photoURL || null,
				user.displayName || 'Usuario',
				user.photoURL || null
			);
			goto(`/social/messages/${chat.id}`);
		} catch (err) {
			console.error('Error starting chat:', err);
		} finally {
			messageLoading = false;
		}
	}

	async function copyWorkout(workout: Workout) {
		if (copyingWorkout) return;

		copyingWorkout = workout.id;

		try {
			// Create a template from this workout
			const template = {
				name: workout.name || 'Rutina copiada',
				exercises: workout.exercises.map((ex) => ({
					exerciseId: ex.exerciseId,
					exerciseName: ex.exerciseName,
					sets: ex.sets.length,
					targetReps: ex.sets[0]?.reps || 10
				}))
			};

			// Navigate to new workout page with template
			// Store template in session storage
			sessionStorage.setItem('copiedTemplate', JSON.stringify(template));
			goto('/workout/new?copied=true');
		} catch (err) {
			console.error('Error copying workout:', err);
		} finally {
			copyingWorkout = null;
		}
	}

	function formatDuration(seconds?: number): string {
		if (!seconds) return '0 min';
		const hours = Math.floor(seconds / 3600);
		const minutes = Math.floor((seconds % 3600) / 60);
		if (hours > 0) return `${hours}h ${minutes}min`;
		return `${minutes} min`;
	}

	function formatDate(timestamp: any): string {
		if (!timestamp?.seconds) return '';
		const date = new Date(timestamp.seconds * 1000);
		return date.toLocaleDateString('es-ES', {
			day: 'numeric',
			month: 'short',
			year: 'numeric'
		});
	}

	function getTotalSets(workout: Workout): number {
		return workout.exercises?.reduce((acc, ex) => acc + (ex.sets?.length || 0), 0) || 0;
	}
</script>

<div class="min-h-screen bg-gradient-to-b from-base-200 to-base-100">
	<!-- Header -->
	<header class="sticky top-0 z-40 bg-base-200/95 backdrop-blur-sm border-b border-base-300 pt-12 lg:pt-0">
		<div class="max-w-2xl mx-auto px-4 py-4">
			<div class="flex items-center gap-4">
				<button
					onclick={() => goto('/social')}
					class="btn btn-circle btn-ghost btn-sm lg:hidden"
					aria-label="Volver"
				>
					<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
						<path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
					</svg>
				</button>
				<div>
					<h1 class="text-xl font-bold">Perfil</h1>
					<p class="text-xs text-base-content/60">Ver atleta</p>
				</div>
			</div>
		</div>
	</header>

	<main class="max-w-2xl mx-auto px-4 py-6">
		{#if loading}
			<div class="flex flex-col items-center justify-center py-12">
				<span class="loading loading-spinner loading-lg text-primary"></span>
				<p class="text-sm text-base-content/60 mt-3">Cargando perfil...</p>
			</div>
		{:else if !user}
			<div class="text-center py-12">
				<div class="text-6xl mb-4">❌</div>
				<h2 class="text-xl font-bold mb-2">Usuario no encontrado</h2>
				<p class="text-base-content/60 mb-4">
					{errorMessage || 'Este perfil no existe o ha sido eliminado'}
				</p>
				<p class="text-xs text-base-content/40 mb-6 font-mono">
					ID: {userId || 'N/A'}
				</p>
				<button
					onclick={() => goto('/social')}
					class="px-6 py-3 font-bold text-white bg-gradient-to-r from-primary to-secondary rounded-xl shadow-lg hover:shadow-xl transition-all"
				>
					Volver a comunidad
				</button>
			</div>
		{:else}
			<!-- Profile Header -->
			<section class="card bg-base-100 shadow-lg overflow-hidden mb-6">
				<div class="p-6">
					<div class="flex items-start gap-4">
						<!-- Avatar -->
						<div class="avatar placeholder flex-shrink-0">
							<div class="bg-primary/10 text-primary rounded-full w-20 h-20 ring-4 ring-primary/30">
								{#if user.photoURL}
									<img src={user.photoURL} alt={user.displayName} class="object-cover" />
								{:else}
									<span class="text-3xl font-bold">
										{user.displayName?.[0]?.toUpperCase() || 'U'}
									</span>
								{/if}
							</div>
						</div>

						<!-- Info -->
						<div class="flex-1 min-w-0">
							<h2 class="text-xl font-bold truncate">{user.displayName}</h2>
							{#if user.nickname}
								<p class="text-base-content/60 truncate">@{user.nickname}</p>
							{/if}

							<!-- Stats -->
							<div class="flex gap-4 mt-3">
								<div class="text-center">
									<p class="text-lg font-bold text-primary">{user.stats?.totalWorkouts || 0}</p>
									<p class="text-xs text-base-content/50">Entrenos</p>
								</div>
								<div class="text-center">
									<p class="text-lg font-bold">{user.stats?.currentStreak || 0}</p>
									<p class="text-xs text-base-content/50">Racha</p>
								</div>
								<div class="text-center">
									<p class="text-lg font-bold">{user.followers?.length || 0}</p>
									<p class="text-xs text-base-content/50">Seguidores</p>
								</div>
								<div class="text-center">
									<p class="text-lg font-bold">{user.following?.length || 0}</p>
									<p class="text-xs text-base-content/50">Siguiendo</p>
								</div>
							</div>
						</div>
					</div>

					<!-- Action Buttons -->
					{#if !isOwnProfile()}
						<div class="flex gap-3 mt-4">
							<button
								onclick={toggleFollow}
								disabled={followLoading}
								class="flex-1 py-3 rounded-xl font-bold transition-all {isFollowing() ? 'bg-base-200 hover:bg-error hover:text-white text-base-content' : 'bg-gradient-to-r from-primary to-secondary text-white shadow-lg hover:shadow-xl'}"
							>
								{#if followLoading}
									<span class="loading loading-spinner loading-sm"></span>
								{:else if isFollowing()}
									Dejar de seguir
								{:else}
									Seguir
								{/if}
							</button>
							<button
								onclick={startChat}
								disabled={messageLoading}
								class="py-3 px-5 rounded-xl font-bold bg-base-200 hover:bg-primary hover:text-white transition-all flex items-center justify-center gap-2"
							>
								{#if messageLoading}
									<span class="loading loading-spinner loading-sm"></span>
								{:else}
									<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
										<path stroke-linecap="round" stroke-linejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
									</svg>
									Mensaje
								{/if}
							</button>
						</div>
					{:else}
						<button
							onclick={() => goto('/settings')}
							class="w-full mt-4 py-3 rounded-xl font-bold bg-base-200 hover:bg-base-300 transition-all"
						>
							Editar perfil
						</button>
					{/if}
				</div>
			</section>

			<!-- Workouts Section -->
			<section>
				<h3 class="font-bold text-lg mb-4 flex items-center gap-2">
					<span>🏋️</span>
					Entrenamientos públicos
				</h3>

				{#if workouts.length === 0}
					<div class="card bg-base-100 shadow-lg p-8 text-center">
						<div class="text-4xl mb-2">📭</div>
						<p class="text-base-content/60">
							{isOwnProfile() ? 'No tienes entrenamientos públicos' : 'Este usuario no tiene entrenamientos públicos'}
						</p>
					</div>
				{:else}
					<div class="space-y-3">
						{#each workouts as workout}
							<article class="card bg-base-100 shadow-lg overflow-hidden">
								<div class="p-4">
									<!-- Workout Header -->
									<div class="flex items-start justify-between mb-3">
										<div>
											<h4 class="font-bold">{workout.name || 'Entrenamiento'}</h4>
											<p class="text-xs text-base-content/60">{formatDate(workout.startedAt)}</p>
										</div>
										{#if !isOwnProfile()}
											<button
												onclick={() => copyWorkout(workout)}
												disabled={copyingWorkout === workout.id}
												class="px-3 py-1.5 text-sm font-medium rounded-lg bg-primary/10 text-primary hover:bg-primary hover:text-white transition-all flex items-center gap-1.5"
											>
												{#if copyingWorkout === workout.id}
													<span class="loading loading-spinner loading-xs"></span>
												{:else}
													<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
														<path stroke-linecap="round" stroke-linejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
													</svg>
													Copiar
												{/if}
											</button>
										{/if}
									</div>

									<!-- Stats -->
									<div class="flex flex-wrap gap-3 text-sm mb-3">
										<span class="flex items-center gap-1 text-base-content/70">
											<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
												<path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
											</svg>
											{formatDuration(workout.duration)}
										</span>
										<span class="flex items-center gap-1 text-base-content/70">
											💪 {workout.exercises?.length || 0} ejercicios
										</span>
										<span class="flex items-center gap-1 text-base-content/70">
											🔄 {getTotalSets(workout)} series
										</span>
									</div>

									<!-- Exercises -->
									{#if workout.exercises?.length}
										<div class="bg-base-200/50 rounded-xl p-3">
											<div class="space-y-2">
												{#each workout.exercises.slice(0, 4) as exercise}
													<div class="flex items-center justify-between text-sm">
														<span class="font-medium">{exercise.exerciseName}</span>
														<span class="text-base-content/60">
															{exercise.sets?.length || 0} series
														</span>
													</div>
												{/each}
												{#if workout.exercises.length > 4}
													<p class="text-xs text-base-content/50 text-center pt-2">
														+{workout.exercises.length - 4} ejercicios más
													</p>
												{/if}
											</div>
										</div>
									{/if}

									<!-- Notes -->
									{#if workout.notes}
										<p class="text-sm text-base-content/70 italic mt-3">
											"{workout.notes}"
										</p>
									{/if}
								</div>
							</article>
						{/each}
					</div>
				{/if}
			</section>
		{/if}
	</main>
</div>
