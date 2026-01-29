<script lang="ts">
	import { page } from '$app/stores';
	import { workoutStore } from '$lib/stores/workout.svelte';
	import { authStore } from '$lib/stores/auth.svelte';
	import { signOut } from '$lib/firebase/auth';
	import { goto } from '$app/navigation';

	let isOpen = $state(false);

	const navItems = [
		{ href: '/', label: 'Inicio', icon: '🏠', description: 'Panel principal' },
		{ href: '/workout/new', label: 'Nuevo Entrenamiento', icon: '➕', description: 'Empezar a entrenar' },
		{ href: '/exercises', label: 'Ejercicios', icon: '📚', description: 'Biblioteca completa' },
		{ href: '/progress', label: 'Mi Progreso', icon: '📊', description: 'Estadísticas y récords' },
		{ href: '/social', label: 'Comunidad', icon: '👥', description: 'Descubre atletas' }
	];

	let currentPath = $derived($page.url.pathname);
	let hasActiveWorkout = $derived(workoutStore.isActive);

	function toggleMenu() {
		isOpen = !isOpen;
	}

	function closeMenu() {
		isOpen = false;
	}

	function handleNavClick(href: string) {
		closeMenu();
		goto(href);
	}

	async function handleLogout() {
		closeMenu();
		await signOut();
		goto('/auth/login');
	}

	const userName = $derived(
		authStore.userData?.nickname ||
		authStore.userData?.displayName?.split(' ')[0] ||
		authStore.currentUser?.displayName?.split(' ')[0] ||
		'Forger'
	);
	const userPhoto = $derived(authStore.userData?.photoURL || authStore.currentUser?.photoURL);
</script>

<!-- Hamburger Button (Mobile) -->
<button
	onclick={toggleMenu}
	class="lg:hidden fixed top-4 left-4 z-[1001] btn btn-circle btn-ghost bg-base-200/90 backdrop-blur-sm shadow-lg border border-base-300 hover:bg-primary hover:text-primary-content transition-all duration-300"
	aria-label="Abrir menú"
>
	<svg
		xmlns="http://www.w3.org/2000/svg"
		class="h-6 w-6"
		fill="none"
		viewBox="0 0 24 24"
		stroke="currentColor"
	>
		<path
			stroke-linecap="round"
			stroke-linejoin="round"
			stroke-width="2"
			d="M4 6h16M4 12h16M4 18h16"
		/>
	</svg>
</button>

<!-- Overlay (Mobile) -->
{#if isOpen}
	<div
		class="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-[1002] transition-opacity duration-300"
		onclick={closeMenu}
		role="button"
		tabindex="-1"
		aria-label="Cerrar menú"
	></div>
{/if}

<!-- Sidebar -->
<aside
	class="fixed top-0 left-0 h-full bg-base-200 border-r border-base-300 z-[1003] transition-transform duration-300 ease-out
		w-72 lg:w-64 xl:w-72
		{isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
		flex flex-col shadow-2xl lg:shadow-xl"
>
	<!-- Header -->
	<div class="p-4 border-b border-base-300">
		<div class="flex items-center justify-between">
			<div class="flex items-center gap-3">
				<div class="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-glow">
					<span class="text-xl font-bold text-white">F</span>
				</div>
				<div>
					<h1 class="text-lg font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
						FORGE
					</h1>
					<p class="text-xs text-base-content/60">Forja tu mejor versión</p>
				</div>
			</div>

			<!-- Close Button (Mobile) -->
			<button
				onclick={closeMenu}
				class="lg:hidden btn btn-circle btn-ghost btn-sm hover:bg-error hover:text-error-content transition-all"
				aria-label="Cerrar menú"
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
						d="M6 18L18 6M6 6l12 12"
					/>
				</svg>
			</button>
		</div>
	</div>

	<!-- User Info -->
	<div class="p-4 border-b border-base-300 bg-base-300/30">
		<div class="flex items-center gap-3">
			<div class="avatar placeholder">
				<div class="bg-primary text-primary-content rounded-full w-12 h-12 ring-2 ring-primary ring-offset-base-100 ring-offset-2">
					{#if authStore.userData?.photoURL}
						<img src={authStore.userData.photoURL} alt="Perfil" />
					{:else}
						<span class="text-lg font-bold">{userName[0]}</span>
					{/if}
				</div>
			</div>
			<div class="flex-1 min-w-0">
				<p class="font-bold truncate">{userName}</p>
				<p class="text-xs text-base-content/60 truncate">{authStore.userData?.email}</p>
			</div>
		</div>
	</div>

	<!-- Navigation -->
	<nav class="flex-1 overflow-y-auto py-4 px-3">
		<ul class="space-y-1">
			{#each navItems as item}
				{@const isActive = currentPath === item.href || (item.href !== '/' && currentPath.startsWith(item.href + '/'))}
				<li>
						<button
							onclick={() => handleNavClick(item.href)}
							class="w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 tap-highlight-none group
								{isActive
									? 'bg-primary text-primary-content shadow-glow'
									: 'hover:bg-base-300 text-base-content'}"
						>
							<span class="text-2xl transition-transform duration-200 group-hover:scale-110">
								{item.icon}
							</span>
							<div class="flex-1 text-left">
								<p class="font-semibold text-sm">{item.label}</p>
								<p class="text-xs {isActive ? 'text-primary-content/70' : 'text-base-content/50'}">
									{item.description}
								</p>
							</div>

							{#if isActive}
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
										d="M9 5l7 7-7 7"
									/>
								</svg>
							{/if}
						</button>
				</li>
			{/each}
		</ul>

		<!-- Active Workout Banner -->
		{#if hasActiveWorkout}
			<div class="mt-4 mx-1">
				<button
					onclick={() => handleNavClick('/workout')}
					class="w-full p-4 rounded-xl bg-gradient-to-r from-error to-orange-500 text-white shadow-glow transition-all hover:scale-[1.02] active:scale-100"
				>
					<div class="flex items-center gap-3">
						<div class="text-3xl animate-pulse">🔥</div>
						<div class="flex-1 text-left">
							<p class="font-bold text-sm">Entrenamiento Activo</p>
							<p class="text-xs opacity-80">Toca para continuar</p>
						</div>
						<svg
							xmlns="http://www.w3.org/2000/svg"
							class="h-6 w-6"
							fill="none"
							viewBox="0 0 24 24"
							stroke="currentColor"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
							/>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
							/>
						</svg>
					</div>
				</button>
			</div>
		{/if}
	</nav>

	<!-- User Profile & Footer -->
	<div class="p-4 border-t border-base-300 space-y-3">
		<!-- User Profile -->
		<button
			onclick={() => handleNavClick('/settings')}
			class="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-base-300 transition-all tap-highlight-none group"
		>
			<div class="w-10 h-10 rounded-full overflow-hidden bg-base-300 flex-shrink-0 ring-2 ring-primary/20 group-hover:ring-primary/40 transition-all">
				{#if userPhoto}
					<img src={userPhoto} alt={userName} class="w-full h-full object-cover" />
				{:else}
					<div class="w-full h-full flex items-center justify-center text-lg font-bold text-base-content/50">
						{userName.charAt(0).toUpperCase()}
					</div>
				{/if}
			</div>
			<div class="flex-1 text-left min-w-0">
				<p class="font-semibold text-sm truncate">{userName}</p>
				<p class="text-xs text-base-content/50 truncate">{authStore.userData?.email || authStore.currentUser?.email}</p>
			</div>
			<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-base-content/40 group-hover:text-base-content transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
				<path stroke-linecap="round" stroke-linejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
				<path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
			</svg>
		</button>

		<!-- Logout -->
		<button
			onclick={handleLogout}
			class="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-error/80 hover:text-error hover:bg-error/10 transition-all tap-highlight-none"
		>
			<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
				<path stroke-linecap="round" stroke-linejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
			</svg>
			<span class="font-medium text-sm">Cerrar Sesión</span>
		</button>
	</div>
</aside>

<style>
	aside {
		scrollbar-width: thin;
		scrollbar-color: hsl(var(--p)) transparent;
	}

	aside::-webkit-scrollbar {
		width: 4px;
	}

	aside::-webkit-scrollbar-track {
		background: transparent;
	}

	aside::-webkit-scrollbar-thumb {
		background: hsl(var(--p));
		border-radius: 10px;
	}
</style>
