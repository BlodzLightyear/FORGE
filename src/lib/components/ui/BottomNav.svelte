<script lang="ts">
	import { page } from '$app/stores';
	import { workoutStore } from '$lib/stores/workout.svelte';

	const navItems = [
		{ href: '/', label: 'Inicio', icon: '🏠' },
		{ href: '/workout', label: 'Entrenar', icon: '💪', highlight: true },
		{ href: '/exercises', label: 'Ejercicios', icon: '📚' },
		{ href: '/progress', label: 'Progreso', icon: '📊' }
	];

	let currentPath = $derived($page.url.pathname);
	let hasActiveWorkout = $derived(workoutStore.isActive);
</script>

<nav class="fixed bottom-0 left-0 right-0 z-[1000] bg-base-200/95 backdrop-blur-xl border-t-2 border-base-300 shadow-2xl pb-safe">
	<div class="grid grid-cols-4 max-w-screen-xl mx-auto h-20">
		{#each navItems as item}
			{@const isActive = currentPath === item.href || (item.href !== '/' && currentPath.startsWith(item.href + '/'))}
			<a
				href={item.href}
				class="relative flex flex-col items-center justify-center gap-1 transition-all duration-200 tap-highlight-none {isActive ? 'nav-active' : 'nav-inactive'} {item.highlight && hasActiveWorkout ? 'workout-pulse' : ''}"
			>
				<!-- Active Indicator Bar -->
				{#if isActive}
					<div class="absolute top-0 left-1/2 -translate-x-1/2 w-16 h-1 bg-gradient-to-r from-primary to-accent rounded-b-full shadow-glow"></div>
				{/if}

				<!-- Icon -->
				<span class="text-3xl transition-all duration-200 {isActive ? 'scale-110' : 'scale-100 hover:scale-105'}">
					{item.icon}
				</span>

				<!-- Label -->
				<span class="text-[10px] font-bold tracking-wide uppercase {isActive ? 'text-primary' : 'text-base-content/60'}">
					{item.label}
				</span>

				<!-- Active Workout Dot -->
				{#if item.href === '/workout' && hasActiveWorkout}
					<div class="absolute top-3 right-6 w-2.5 h-2.5 bg-error rounded-full shadow-glow animate-pulse"></div>
				{/if}
			</a>
		{/each}
	</div>
</nav>

<style>
	.pb-safe {
		padding-bottom: max(env(safe-area-inset-bottom, 0), 0.5rem);
	}

	.nav-active {
		background: linear-gradient(to top, rgba(255, 107, 53, 0.15), transparent);
	}

	.nav-inactive:hover {
		background: rgba(255, 107, 53, 0.05);
	}

	.nav-inactive:active {
		transform: scale(0.95);
	}

	.workout-pulse {
		animation: pulse-glow 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
	}

	@keyframes pulse-glow {
		0%, 100% {
			box-shadow: 0 0 0 0 rgba(239, 71, 111, 0.4);
		}
		50% {
			box-shadow: 0 0 15px 5px rgba(239, 71, 111, 0.1);
		}
	}
</style>
