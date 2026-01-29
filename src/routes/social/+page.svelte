<script lang="ts">
	import { authStore } from '$lib/stores/auth.svelte';
	import { goto } from '$app/navigation';
	import {
		searchUsers,
		getFollowingWorkouts,
		followUser,
		unfollowUser,
		likeWorkout,
		unlikeWorkout,
		addCommentToWorkout,
		getUserById,
		type WorkoutWithUser,
		type WorkoutComment
	} from '$lib/firebase/firestore';
	import type { User } from '$lib/types';
	import { generateId } from '$lib/utils/helpers';

	let activeTab = $state<'feed' | 'following' | 'search'>('feed');
	let searchQuery = $state('');
	let searchResults = $state<User[]>([]);
	let feedWorkouts = $state<WorkoutWithUser[]>([]);
	let followingUsers = $state<User[]>([]);
	let loading = $state(true);
	let followingLoading = $state(false);
	let searchLoading = $state(false);
	let followingInProgress = $state<Set<string>>(new Set());
	let likingInProgress = $state<Set<string>>(new Set());

	// Comment state
	let commentingWorkoutId = $state<string | null>(null);
	let commentText = $state('');
	let submittingComment = $state(false);

	// Load feed on mount
	$effect(() => {
		loadFeed();
	});

	async function loadFeed() {
		if (!authStore.userData?.following?.length) {
			loading = false;
			return;
		}

		loading = true;
		try {
			const workouts = await getFollowingWorkouts(authStore.userData.following);
			feedWorkouts = workouts;
		} catch (err) {
			console.error('Error loading feed:', err);
		} finally {
			loading = false;
		}
	}

	async function loadFollowingUsers() {
		if (!authStore.userData?.following?.length) {
			followingUsers = [];
			return;
		}

		followingLoading = true;
		try {
			const users: User[] = [];
			for (const userId of authStore.userData.following) {
				if (userId) {
					const user = await getUserById(userId);
					if (user) users.push(user);
				}
			}
			followingUsers = users;
		} catch (err) {
			console.error('Error loading following users:', err);
		} finally {
			followingLoading = false;
		}
	}

	// Load following users when tab changes
	$effect(() => {
		if (activeTab === 'following') {
			loadFollowingUsers();
		}
	});

	async function handleSearch() {
		if (!searchQuery.trim()) {
			searchResults = [];
			return;
		}

		searchLoading = true;
		try {
			const results = await searchUsers(searchQuery.trim());
			// Filter out current user
			searchResults = results.filter(u => u.uid !== authStore.uid);
		} catch (err) {
			console.error('Error searching users:', err);
		} finally {
			searchLoading = false;
		}
	}

	async function handleFollow(userId: string) {
		if (!authStore.uid || followingInProgress.has(userId)) return;

		followingInProgress.add(userId);
		followingInProgress = new Set(followingInProgress);

		try {
			await followUser(authStore.uid, userId);
			// Update local state - filter out any undefined values
			if (authStore.userData) {
				const following = [...(authStore.userData.following || []).filter(id => !!id), userId];
				authStore.updateLocalUserData({ following });
			}
		} catch (err) {
			console.error('Error following user:', err);
		} finally {
			followingInProgress.delete(userId);
			followingInProgress = new Set(followingInProgress);
		}
	}

	async function handleUnfollow(userId: string) {
		if (!authStore.uid || followingInProgress.has(userId)) return;

		followingInProgress.add(userId);
		followingInProgress = new Set(followingInProgress);

		try {
			await unfollowUser(authStore.uid, userId);
			// Update local state - filter out any undefined values
			if (authStore.userData) {
				const following = (authStore.userData.following || []).filter(id => !!id && id !== userId);
				authStore.updateLocalUserData({ following });
			}
			// Also update the followingUsers list
			followingUsers = followingUsers.filter(u => u.uid !== userId);
		} catch (err) {
			console.error('Error unfollowing user:', err);
		} finally {
			followingInProgress.delete(userId);
			followingInProgress = new Set(followingInProgress);
		}
	}

	async function handleLike(workout: WorkoutWithUser) {
		if (!authStore.uid || likingInProgress.has(workout.id)) return;

		likingInProgress.add(workout.id);
		likingInProgress = new Set(likingInProgress);

		const isLikedNow = workout.likes.includes(authStore.uid);

		try {
			if (isLikedNow) {
				await unlikeWorkout(workout.userId, workout.id, authStore.uid);
				// Update local state
				feedWorkouts = feedWorkouts.map(w =>
					w.id === workout.id
						? { ...w, likes: w.likes.filter(id => id !== authStore.uid) }
						: w
				);
			} else {
				await likeWorkout(workout.userId, workout.id, authStore.uid);
				// Update local state
				feedWorkouts = feedWorkouts.map(w =>
					w.id === workout.id
						? { ...w, likes: [...w.likes, authStore.uid!] }
						: w
				);
			}
		} catch (err) {
			console.error('Error toggling like:', err);
		} finally {
			likingInProgress.delete(workout.id);
			likingInProgress = new Set(likingInProgress);
		}
	}

	async function handleSubmitComment(workout: WorkoutWithUser) {
		if (!authStore.uid || !commentText.trim() || submittingComment) return;

		submittingComment = true;

		try {
			const newComment: WorkoutComment = {
				id: generateId(),
				authorId: authStore.uid,
				authorName: authStore.userData?.displayName || 'Usuario',
				authorPhoto: authStore.userData?.photoURL || undefined,
				content: commentText.trim(),
				createdAt: { seconds: Math.floor(Date.now() / 1000) }
			};

			await addCommentToWorkout(workout.userId, workout.id, newComment);

			// Update local state
			feedWorkouts = feedWorkouts.map(w =>
				w.id === workout.id
					? { ...w, comments: [...w.comments, newComment] }
					: w
			);

			commentText = '';
			commentingWorkoutId = null;
		} catch (err) {
			console.error('Error adding comment:', err);
		} finally {
			submittingComment = false;
		}
	}

	function isFollowing(userId: string): boolean {
		return authStore.userData?.following?.includes(userId) || false;
	}

	function isLiked(workout: WorkoutWithUser): boolean {
		return authStore.uid ? workout.likes.includes(authStore.uid) : false;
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
		const now = new Date();
		const diffMs = now.getTime() - date.getTime();
		const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
		const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

		if (diffHours < 1) return 'Hace unos minutos';
		if (diffHours < 24) return `Hace ${diffHours}h`;
		if (diffDays < 7) return `Hace ${diffDays} día${diffDays > 1 ? 's' : ''}`;

		return date.toLocaleDateString('es-ES', {
			day: 'numeric',
			month: 'short'
		});
	}

	function getTotalExercises(workout: WorkoutWithUser): number {
		return workout.exercises?.length || 0;
	}

	function getTotalSets(workout: WorkoutWithUser): number {
		return workout.exercises?.reduce((acc, ex) => acc + (ex.sets?.length || 0), 0) || 0;
	}

	// Debounce search
	let searchTimeout: ReturnType<typeof setTimeout>;
	function onSearchInput() {
		clearTimeout(searchTimeout);
		searchTimeout = setTimeout(handleSearch, 300);
	}
</script>

<div class="min-h-screen bg-gradient-to-b from-base-200 to-base-100">
	<!-- Header -->
	<header class="sticky top-0 z-40 bg-base-200/95 backdrop-blur-sm border-b border-base-300 pt-12 lg:pt-0">
		<div class="max-w-2xl mx-auto px-4 py-4">
			<div class="flex items-center justify-between">
				<div class="flex items-center gap-4">
					<button
						onclick={() => goto('/')}
						class="btn btn-circle btn-ghost btn-sm lg:hidden"
						aria-label="Volver"
					>
						<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
							<path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
						</svg>
					</button>
					<div>
						<h1 class="text-xl font-bold">Comunidad</h1>
						<p class="text-xs text-base-content/60">Descubre y conecta</p>
					</div>
				</div>
				<button
					onclick={() => goto('/social/messages')}
					class="btn btn-circle btn-ghost"
					aria-label="Mensajes"
				>
					<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
						<path stroke-linecap="round" stroke-linejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
					</svg>
				</button>
			</div>
		</div>
	</header>

	<!-- Tabs -->
	<div class="sticky top-[121px] lg:top-[73px] z-30 bg-base-200/95 backdrop-blur-sm border-b border-base-300">
		<div class="max-w-2xl mx-auto px-4">
			<div class="flex">
				<button
					onclick={() => activeTab = 'feed'}
					class="flex-1 py-3 text-center font-medium transition-all border-b-2 {activeTab === 'feed' ? 'text-primary border-primary' : 'text-base-content/60 border-transparent hover:text-base-content'}"
				>
					<span class="flex items-center justify-center gap-2">
						<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
							<path stroke-linecap="round" stroke-linejoin="round" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
						</svg>
						Feed
					</span>
				</button>
				<button
					onclick={() => activeTab = 'following'}
					class="flex-1 py-3 text-center font-medium transition-all border-b-2 {activeTab === 'following' ? 'text-primary border-primary' : 'text-base-content/60 border-transparent hover:text-base-content'}"
				>
					<span class="flex items-center justify-center gap-2">
						<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
							<path stroke-linecap="round" stroke-linejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
						</svg>
						Siguiendo
						{#if authStore.userData?.following?.length}
							<span class="badge badge-sm badge-primary">{authStore.userData.following.length}</span>
						{/if}
					</span>
				</button>
				<button
					onclick={() => activeTab = 'search'}
					class="flex-1 py-3 text-center font-medium transition-all border-b-2 {activeTab === 'search' ? 'text-primary border-primary' : 'text-base-content/60 border-transparent hover:text-base-content'}"
				>
					<span class="flex items-center justify-center gap-2">
						<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
							<path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
						</svg>
						Buscar
					</span>
				</button>
			</div>
		</div>
	</div>

	<main class="max-w-2xl mx-auto px-4 py-6">
		{#if activeTab === 'feed'}
			<!-- Feed Tab -->
			{#if loading}
				<div class="flex flex-col items-center justify-center py-12">
					<span class="loading loading-spinner loading-lg text-primary"></span>
					<p class="text-sm text-base-content/60 mt-3">Cargando actividad...</p>
				</div>
			{:else if !authStore.userData?.following?.length}
				<!-- No following -->
				<div class="text-center py-12">
					<div class="text-6xl mb-4">👥</div>
					<h2 class="text-xl font-bold mb-2">Aún no sigues a nadie</h2>
					<p class="text-base-content/60 mb-6">
						Busca atletas para seguir y ver sus entrenamientos
					</p>
					<button
						onclick={() => activeTab = 'search'}
						class="px-6 py-3 font-bold text-white bg-gradient-to-r from-primary to-secondary rounded-xl shadow-lg hover:shadow-xl transition-all"
					>
						Buscar atletas
					</button>
				</div>
			{:else if feedWorkouts.length === 0}
				<!-- No workouts from following -->
				<div class="text-center py-12">
					<div class="text-6xl mb-4">📭</div>
					<h2 class="text-xl font-bold mb-2">Sin actividad reciente</h2>
					<p class="text-base-content/60">
						Las personas que sigues no han entrenado recientemente
					</p>
				</div>
			{:else}
				<!-- Workouts Feed -->
				<div class="space-y-4">
					{#each feedWorkouts as workout (workout.id)}
						<article class="card bg-base-100 shadow-lg overflow-hidden">
							<div class="p-4">
								<!-- Header with user info -->
								<div class="flex items-center gap-3 mb-3">
									<button
										onclick={() => goto(`/social/profile/${workout.userId}`)}
										class="avatar placeholder flex-shrink-0"
									>
										<div class="bg-primary/10 text-primary rounded-full w-10 h-10 ring-2 ring-primary/20">
											{#if workout.authorPhoto}
												<img src={workout.authorPhoto} alt={workout.authorName} class="object-cover rounded-full" />
											{:else}
												<span class="text-lg font-bold">
													{workout.authorName?.[0]?.toUpperCase() || 'U'}
												</span>
											{/if}
										</div>
									</button>
									<div class="flex-1 min-w-0">
										<button
											onclick={() => goto(`/social/profile/${workout.userId}`)}
											class="font-bold text-sm hover:text-primary transition-colors truncate block text-left"
										>
											{workout.authorName}
											{#if workout.authorNickname}
												<span class="font-normal text-base-content/50">@{workout.authorNickname}</span>
											{/if}
										</button>
										<p class="text-xs text-base-content/60">
											{formatDate(workout.startedAt)}
										</p>
									</div>
								</div>

								<!-- Workout info -->
								<div class="bg-base-200/50 rounded-xl p-4 mb-3">
									<h3 class="font-bold text-lg mb-2">{workout.name || 'Entrenamiento'}</h3>
									<div class="flex flex-wrap gap-3 text-sm">
										<span class="flex items-center gap-1 text-base-content/70">
											<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
												<path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
											</svg>
											{formatDuration(workout.duration)}
										</span>
										<span class="flex items-center gap-1 text-base-content/70">
											💪 {getTotalExercises(workout)} ejercicio{getTotalExercises(workout) !== 1 ? 's' : ''}
										</span>
										<span class="flex items-center gap-1 text-base-content/70">
											🔄 {getTotalSets(workout)} serie{getTotalSets(workout) !== 1 ? 's' : ''}
										</span>
									</div>

									<!-- Exercise list preview -->
									{#if workout.exercises?.length}
										<div class="mt-3 pt-3 border-t border-base-300">
											<p class="text-xs text-base-content/50 mb-2">Ejercicios:</p>
											<div class="flex flex-wrap gap-1.5">
												{#each workout.exercises.slice(0, 5) as exercise}
													<span class="px-2 py-1 bg-base-100 rounded-lg text-xs font-medium">
														{exercise.exerciseName}
													</span>
												{/each}
												{#if workout.exercises.length > 5}
													<span class="px-2 py-1 text-xs text-base-content/50">
														+{workout.exercises.length - 5} más
													</span>
												{/if}
											</div>
										</div>
									{/if}
								</div>

								<!-- Notes if any -->
								{#if workout.notes}
									<p class="text-sm text-base-content/70 italic mb-3">
										"{workout.notes}"
									</p>
								{/if}

								<!-- Like and Comment Actions -->
								<div class="flex items-center gap-4 pt-2 border-t border-base-200">
									<!-- Like Button -->
									<button
										onclick={() => handleLike(workout)}
										disabled={likingInProgress.has(workout.id)}
										class="flex items-center gap-2 py-2 px-3 rounded-lg transition-all {isLiked(workout) ? 'text-error bg-error/10' : 'text-base-content/60 hover:bg-base-200'}"
									>
										{#if likingInProgress.has(workout.id)}
											<span class="loading loading-spinner loading-xs"></span>
										{:else}
											<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill={isLiked(workout) ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
												<path stroke-linecap="round" stroke-linejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
											</svg>
										{/if}
										<span class="text-sm font-medium">{workout.likes.length || ''}</span>
									</button>

									<!-- Comment Button -->
									<button
										onclick={() => commentingWorkoutId = commentingWorkoutId === workout.id ? null : workout.id}
										class="flex items-center gap-2 py-2 px-3 rounded-lg transition-all {commentingWorkoutId === workout.id ? 'text-primary bg-primary/10' : 'text-base-content/60 hover:bg-base-200'}"
									>
										<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
											<path stroke-linecap="round" stroke-linejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
										</svg>
										<span class="text-sm font-medium">{workout.comments.length || ''}</span>
									</button>
								</div>

								<!-- Comments Section -->
								{#if workout.comments.length > 0 || commentingWorkoutId === workout.id}
									<div class="mt-3 pt-3 border-t border-base-200">
										<!-- Existing Comments -->
										{#if workout.comments.length > 0}
											<div class="space-y-3 mb-3">
												{#each workout.comments.slice(-3) as comment (comment.id)}
													<div class="flex gap-2">
														<div class="avatar placeholder flex-shrink-0">
															<div class="bg-base-200 text-base-content/70 rounded-full w-7 h-7">
																{#if comment.authorPhoto}
																	<img src={comment.authorPhoto} alt={comment.authorName} class="object-cover rounded-full" />
																{:else}
																	<span class="text-xs font-bold">
																		{comment.authorName?.[0]?.toUpperCase() || 'U'}
																	</span>
																{/if}
															</div>
														</div>
														<div class="flex-1 bg-base-200/50 rounded-lg p-2">
															<p class="text-xs font-bold">{comment.authorName}</p>
															<p class="text-sm text-base-content/80">{comment.content}</p>
														</div>
													</div>
												{/each}
												{#if workout.comments.length > 3}
													<button
														onclick={() => goto(`/social/profile/${workout.userId}`)}
														class="text-xs text-primary hover:underline"
													>
														Ver todos los {workout.comments.length} comentarios
													</button>
												{/if}
											</div>
										{/if}

										<!-- Add Comment Form -->
										{#if commentingWorkoutId === workout.id}
											<div class="flex gap-2">
												<div class="avatar placeholder flex-shrink-0">
													<div class="bg-primary/10 text-primary rounded-full w-8 h-8">
														{#if authStore.userData?.photoURL}
															<img src={authStore.userData.photoURL} alt="Tu avatar" class="object-cover rounded-full" />
														{:else}
															<span class="text-sm font-bold">
																{authStore.userData?.displayName?.[0]?.toUpperCase() || 'U'}
															</span>
														{/if}
													</div>
												</div>
												<div class="flex-1 flex gap-2">
													<input
														type="text"
														placeholder="Escribe un comentario..."
														class="flex-1 px-3 py-2 bg-base-200 rounded-lg text-sm focus:ring-2 focus:ring-primary/30 focus:outline-none"
														bind:value={commentText}
														onkeypress={(e) => {
															if (e.key === 'Enter' && !e.shiftKey) {
																e.preventDefault();
																handleSubmitComment(workout);
															}
														}}
													/>
													<button
														onclick={() => handleSubmitComment(workout)}
														disabled={!commentText.trim() || submittingComment}
														class="px-3 py-2 bg-primary text-white rounded-lg text-sm font-medium disabled:opacity-50 transition-all hover:shadow-md"
													>
														{#if submittingComment}
															<span class="loading loading-spinner loading-xs"></span>
														{:else}
															Enviar
														{/if}
													</button>
												</div>
											</div>
										{/if}
									</div>
								{/if}
							</div>
						</article>
					{/each}
				</div>
			{/if}
		{:else if activeTab === 'following'}
			<!-- Following Tab -->
			{#if followingLoading}
				<div class="flex flex-col items-center justify-center py-12">
					<span class="loading loading-spinner loading-lg text-primary"></span>
					<p class="text-sm text-base-content/60 mt-3">Cargando usuarios...</p>
				</div>
			{:else if followingUsers.length === 0}
				<div class="text-center py-12">
					<div class="text-6xl mb-4">👥</div>
					<h2 class="text-xl font-bold mb-2">No sigues a nadie</h2>
					<p class="text-base-content/60 mb-6">
						Busca atletas para empezar a seguirlos
					</p>
					<button
						onclick={() => activeTab = 'search'}
						class="px-6 py-3 font-bold text-white bg-gradient-to-r from-primary to-secondary rounded-xl shadow-lg hover:shadow-xl transition-all"
					>
						Buscar atletas
					</button>
				</div>
			{:else}
				<div class="space-y-2">
					<p class="text-sm text-base-content/60 mb-4">
						Sigues a {followingUsers.length} atleta{followingUsers.length !== 1 ? 's' : ''}
					</p>
					{#each followingUsers as user (user.uid)}
						<div class="card bg-base-100 shadow-lg">
							<div class="p-4 flex items-center gap-4">
								<button
									onclick={() => goto(`/social/profile/${user.uid}`)}
									class="avatar placeholder flex-shrink-0"
								>
									<div class="bg-primary/10 text-primary rounded-full w-14 h-14 ring-2 ring-primary/20">
										{#if user.photoURL}
											<img src={user.photoURL} alt={user.displayName} class="object-cover rounded-full" />
										{:else}
											<span class="text-xl font-bold">
												{user.displayName?.[0]?.toUpperCase() || 'U'}
											</span>
										{/if}
									</div>
								</button>
								<div class="flex-1 min-w-0">
									<button
										onclick={() => goto(`/social/profile/${user.uid}`)}
										class="font-bold hover:text-primary transition-colors truncate block text-left"
									>
										{user.displayName}
									</button>
									{#if user.nickname}
										<p class="text-sm text-base-content/60 truncate">@{user.nickname}</p>
									{/if}
									<p class="text-xs text-base-content/50 mt-1">
										{user.stats?.totalWorkouts || 0} entrenamientos
									</p>
								</div>
								<button
									onclick={() => handleUnfollow(user.uid)}
									disabled={followingInProgress.has(user.uid)}
									class="px-4 py-2 rounded-xl font-medium transition-all bg-base-200 hover:bg-error hover:text-white"
								>
									{#if followingInProgress.has(user.uid)}
										<span class="loading loading-spinner loading-xs"></span>
									{:else}
										Dejar de seguir
									{/if}
								</button>
							</div>
						</div>
					{/each}
				</div>
			{/if}
		{:else}
			<!-- Search Tab -->
			<div class="space-y-4">
				<!-- Search Input -->
				<div class="relative">
					<input
						type="text"
						placeholder="Buscar por nombre o nickname..."
						class="w-full pl-12 pr-4 py-4 bg-base-100 border-0 rounded-2xl shadow-lg focus:ring-2 focus:ring-primary/30 transition-all"
						bind:value={searchQuery}
						oninput={onSearchInput}
					/>
					<svg
						xmlns="http://www.w3.org/2000/svg"
						class="h-6 w-6 absolute left-4 top-1/2 -translate-y-1/2 text-base-content/40"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
						stroke-width="2"
					>
						<path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
					</svg>
					{#if searchLoading}
						<span class="loading loading-spinner loading-sm absolute right-4 top-1/2 -translate-y-1/2 text-primary"></span>
					{/if}
				</div>

				<!-- Search Results -->
				{#if searchQuery && !searchLoading && searchResults.length === 0}
					<div class="text-center py-8">
						<div class="text-4xl mb-2">🔍</div>
						<p class="text-base-content/60">No se encontraron usuarios</p>
					</div>
				{:else if searchResults.length > 0}
					<div class="space-y-2">
						{#each searchResults as user (user.uid)}
							<div class="card bg-base-100 shadow-lg">
								<div class="p-4 flex items-center gap-4">
									<button
										onclick={() => goto(`/social/profile/${user.uid}`)}
										class="avatar placeholder flex-shrink-0"
									>
										<div class="bg-primary/10 text-primary rounded-full w-14 h-14 ring-2 ring-primary/20">
											{#if user.photoURL}
												<img src={user.photoURL} alt={user.displayName} class="object-cover rounded-full" />
											{:else}
												<span class="text-xl font-bold">
													{user.displayName?.[0]?.toUpperCase() || 'U'}
												</span>
											{/if}
										</div>
									</button>
									<div class="flex-1 min-w-0">
										<button
											onclick={() => goto(`/social/profile/${user.uid}`)}
											class="font-bold hover:text-primary transition-colors truncate block text-left"
										>
											{user.displayName}
										</button>
										{#if user.nickname}
											<p class="text-sm text-base-content/60 truncate">@{user.nickname}</p>
										{/if}
										<p class="text-xs text-base-content/50 mt-1">
											{user.stats?.totalWorkouts || 0} entrenamientos
										</p>
									</div>
									<button
										onclick={() => isFollowing(user.uid) ? handleUnfollow(user.uid) : handleFollow(user.uid)}
										disabled={followingInProgress.has(user.uid)}
										class="px-4 py-2 rounded-xl font-medium transition-all {isFollowing(user.uid) ? 'bg-base-200 hover:bg-error hover:text-white' : 'bg-primary text-white hover:shadow-lg'}"
									>
										{#if followingInProgress.has(user.uid)}
											<span class="loading loading-spinner loading-xs"></span>
										{:else if isFollowing(user.uid)}
											Siguiendo
										{:else}
											Seguir
										{/if}
									</button>
								</div>
							</div>
						{/each}
					</div>
				{:else if !searchQuery}
					<div class="text-center py-8">
						<div class="text-5xl mb-4">🔎</div>
						<h2 class="text-lg font-bold mb-2">Encuentra atletas</h2>
						<p class="text-base-content/60 text-sm">
							Busca por nombre o nickname para encontrar otros usuarios
						</p>
					</div>
				{/if}
			</div>
		{/if}
	</main>
</div>
