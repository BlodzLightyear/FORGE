<script lang="ts">
	import '../app.css';
	import { authStore } from '$lib/stores/auth.svelte';
	import { page } from '$app/stores';
	import { goto } from '$app/navigation';
	import Sidebar from '$lib/components/ui/Sidebar.svelte';
	import OfflineIndicator from '$lib/components/ui/OfflineIndicator.svelte';
	import LoadingSpinner from '$lib/components/ui/LoadingSpinner.svelte';
	import Toast from '$lib/components/ui/Toast.svelte';
	import type { Snippet } from 'svelte';

	interface Props {
		children: Snippet;
	}

	let { children }: Props = $props();

	// Check if current route is auth page or onboarding
	let isAuthPage = $derived($page.url.pathname.startsWith('/auth'));
	let isOnboardingPage = $derived($page.url.pathname.startsWith('/onboarding'));

	// Redirect to login if not authenticated and not on auth page
	$effect(() => {
		if (!authStore.loading && !authStore.isAuthenticated && !isAuthPage) {
			goto('/auth/login');
		}
	});

	// Redirect to home or onboarding if authenticated and on auth page
	$effect(() => {
		if (authStore.isAuthenticated && isAuthPage) {
			// Wait until userData is loaded before deciding where to redirect
			if (authStore.userData === null) return;

			// Check if onboarding is needed
			if (!authStore.userData.onboardingCompleted) {
				goto('/onboarding');
			} else {
				goto('/');
			}
		}
	});

	// Redirect to onboarding if needed
	$effect(() => {
		if (
			authStore.isAuthenticated &&
			authStore.userData &&
			!authStore.userData.onboardingCompleted &&
			!isOnboardingPage &&
			!isAuthPage
		) {
			goto('/onboarding');
		}
	});

	// Redirect from onboarding to home if already completed
	$effect(() => {
		if (
			authStore.isAuthenticated &&
			authStore.userData &&
			authStore.userData.onboardingCompleted &&
			isOnboardingPage
		) {
			goto('/');
		}
	});
</script>

<!-- Offline Indicator always visible -->
<OfflineIndicator />

<!-- Toast Notifications -->
<Toast />

<!-- Main App Container -->
<div class="min-h-screen bg-base-100">
	{#if authStore.loading}
		<LoadingSpinner fullscreen text="Cargando FORGE..." />
	{:else}
		<!-- Sidebar Navigation (only for authenticated users, not on onboarding) -->
		{#if authStore.isAuthenticated && !isAuthPage && !isOnboardingPage}
			<Sidebar />
		{/if}

		<!-- Content with margin for sidebar on desktop -->
		<main class="min-h-screen transition-all duration-300 {authStore.isAuthenticated && !isAuthPage && !isOnboardingPage ? 'lg:ml-64 xl:ml-72' : ''}">
			{@render children()}
		</main>
	{/if}
</div>
