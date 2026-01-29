<script lang="ts">
	import { goto } from '$app/navigation';
	import { authStore } from '$lib/stores/auth.svelte';
	import { offlineStore } from '$lib/stores/offline.svelte';
	import { updateUserProfile } from '$lib/firebase/firestore';
	import {
		deleteUserAccountCompletely,
		reauthenticateWithPassword,
		reauthenticateWithGoogleProvider,
		isGoogleUser
	} from '$lib/firebase/auth';
	import Button from '$lib/components/ui/Button.svelte';

	let clearingSyncQueue = $state(false);

	// Delete account state
	let showDeleteModal = $state(false);
	let deleteStep = $state<'confirm' | 'reauth' | 'deleting' | 'error'>('confirm');
	let deletePassword = $state('');
	let deleteError = $state<string | null>(null);
	let deleteProgress = $state<string>('');
	let confirmText = $state('');

	let loading = $state(false);
	let error = $state<string | null>(null);
	let success = $state<string | null>(null);
	let activeSection = $state<'profile' | 'body' | 'app' | null>(null);
	let initialized = $state(false);

	// Form data
	let displayName = $state('');
	let nickname = $state('');
	let photoURL = $state('');
	let weight = $state<number | undefined>(undefined);
	let height = $state<number | undefined>(undefined);
	let weightUnit = $state<'kg' | 'lb'>('kg');
	let theme = $state<'light' | 'dark' | 'system'>('system');
	let restTimerDefault = $state(180);

	// Initialize form when userData loads
	$effect(() => {
		if (authStore.userData && !initialized) {
			displayName = authStore.userData.displayName || '';
			nickname = authStore.userData.nickname || '';
			photoURL = authStore.userData.photoURL || '';
			weight = authStore.userData.weight ?? undefined;
			height = authStore.userData.height ?? undefined;
			weightUnit = authStore.userData.settings?.weightUnit || 'kg';
			theme = authStore.userData.settings?.theme || 'system';
			restTimerDefault = authStore.userData.settings?.restTimerDefault || 180;
			initialized = true;
		}
	});

	// Predefined avatars
	const avatars = [
		'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix&backgroundColor=b6e3f4',
		'https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka&backgroundColor=c0aede',
		'https://api.dicebear.com/7.x/avataaars/svg?seed=Leo&backgroundColor=ffd5dc',
		'https://api.dicebear.com/7.x/avataaars/svg?seed=Max&backgroundColor=d1fae5',
		'https://api.dicebear.com/7.x/avataaars/svg?seed=Sara&backgroundColor=fef3c7',
		'https://api.dicebear.com/7.x/avataaars/svg?seed=Alex&backgroundColor=e0e7ff',
		'https://api.dicebear.com/7.x/avataaars/svg?seed=Luna&backgroundColor=fce7f3',
		'https://api.dicebear.com/7.x/avataaars/svg?seed=Zeus&backgroundColor=cffafe'
	];

	// Rest timer options
	const restTimerOptions = [
		{ value: 60, label: '1 min' },
		{ value: 90, label: '1:30' },
		{ value: 120, label: '2 min' },
		{ value: 150, label: '2:30' },
		{ value: 180, label: '3 min' },
		{ value: 240, label: '4 min' },
		{ value: 300, label: '5 min' }
	];

	// Computed BMI
	const bmi = $derived(
		weight && height ? (weight / Math.pow(height / 100, 2)).toFixed(1) : null
	);

	// Check if profile has changes
	const hasProfileChanges = $derived(
		displayName !== (authStore.userData?.displayName || '') ||
		nickname !== (authStore.userData?.nickname || '') ||
		photoURL !== (authStore.userData?.photoURL || '')
	);

	const hasBodyChanges = $derived(
		weight !== authStore.userData?.weight ||
		height !== authStore.userData?.height
	);

	const hasAppChanges = $derived(
		weightUnit !== (authStore.userData?.settings?.weightUnit || 'kg') ||
		theme !== (authStore.userData?.settings?.theme || 'system') ||
		restTimerDefault !== (authStore.userData?.settings?.restTimerDefault || 180)
	);

	function selectAvatar(url: string) {
		photoURL = url;
	}

	async function saveProfile() {
		if (!authStore.uid) return;

		loading = true;
		error = null;
		success = null;

		try {
			await updateUserProfile(authStore.uid, {
				displayName: displayName.trim() || 'Usuario',
				nickname: nickname.trim() || null,
				photoURL: photoURL || null
			});

			authStore.updateLocalUserData({
				displayName: displayName.trim() || 'Usuario',
				nickname: nickname.trim() || null,
				photoURL: photoURL || null
			});

			success = 'Perfil actualizado correctamente';
			activeSection = null;
		} catch (err) {
			console.error('Error updating profile:', err);
			error = 'Error al guardar el perfil. Intenta de nuevo.';
		} finally {
			loading = false;
		}
	}

	async function saveBodyStats() {
		if (!authStore.uid) return;

		loading = true;
		error = null;
		success = null;

		try {
			await updateUserProfile(authStore.uid, {
				weight: weight || null,
				height: height || null
			});

			authStore.updateLocalUserData({
				weight: weight || null,
				height: height || null
			});

			success = 'Medidas actualizadas correctamente';
			activeSection = null;
		} catch (err) {
			console.error('Error updating body stats:', err);
			error = 'Error al guardar las medidas. Intenta de nuevo.';
		} finally {
			loading = false;
		}
	}

	async function saveAppSettings() {
		if (!authStore.uid) return;

		loading = true;
		error = null;
		success = null;

		try {
			const settings = {
				weightUnit,
				theme,
				restTimerDefault
			};

			await updateUserProfile(authStore.uid, { settings });

			authStore.updateLocalUserData({ settings });

			success = 'Configuración guardada correctamente';
			activeSection = null;
		} catch (err) {
			console.error('Error updating settings:', err);
			error = 'Error al guardar la configuración. Intenta de nuevo.';
		} finally {
			loading = false;
		}
	}

	function cancelEdit() {
		// Reset all values
		displayName = authStore.userData?.displayName || '';
		nickname = authStore.userData?.nickname || '';
		photoURL = authStore.userData?.photoURL || '';
		weight = authStore.userData?.weight ?? undefined;
		height = authStore.userData?.height ?? undefined;
		weightUnit = authStore.userData?.settings?.weightUnit || 'kg';
		theme = authStore.userData?.settings?.theme || 'system';
		restTimerDefault = authStore.userData?.settings?.restTimerDefault || 180;
		activeSection = null;
		error = null;
	}

	// Clear messages after timeout
	$effect(() => {
		if (success) {
			const timer = setTimeout(() => {
				success = null;
			}, 3000);
			return () => clearTimeout(timer);
		}
	});

	// Delete account functions
	function openDeleteModal() {
		showDeleteModal = true;
		deleteStep = 'confirm';
		deletePassword = '';
		deleteError = null;
		deleteProgress = '';
		confirmText = '';
	}

	function closeDeleteModal() {
		showDeleteModal = false;
		deleteStep = 'confirm';
		deletePassword = '';
		deleteError = null;
		deleteProgress = '';
		confirmText = '';
	}

	async function proceedToReauth() {
		if (confirmText !== 'ELIMINAR') {
			deleteError = 'Debes escribir ELIMINAR para continuar';
			return;
		}
		deleteStep = 'reauth';
		deleteError = null;
	}

	async function handleDeleteAccount() {
		deleteError = null;
		deleteStep = 'deleting';
		deleteProgress = 'Verificando credenciales...';

		try {
			// Reauthenticate first
			if (isGoogleUser()) {
				deleteProgress = 'Verificando con Google...';
				await reauthenticateWithGoogleProvider();
			} else {
				if (!deletePassword) {
					deleteError = 'Debes ingresar tu contraseña';
					deleteStep = 'reauth';
					return;
				}
				deleteProgress = 'Verificando contraseña...';
				await reauthenticateWithPassword(deletePassword);
			}

			// Delete account
			deleteProgress = 'Eliminando archivos...';
			await new Promise(resolve => setTimeout(resolve, 300));

			deleteProgress = 'Eliminando entrenamientos y datos...';
			await new Promise(resolve => setTimeout(resolve, 300));

			deleteProgress = 'Eliminando cuenta...';
			const result = await deleteUserAccountCompletely();

			if (result.success) {
				deleteProgress = 'Cuenta eliminada correctamente';
				await new Promise(resolve => setTimeout(resolve, 1000));
				goto('/auth/login');
			} else {
				deleteError = result.error || 'Error al eliminar la cuenta';
				deleteStep = 'error';
			}
		} catch (err: unknown) {
			console.error('Delete account error:', err);
			const errorMessage = err instanceof Error ? err.message : 'Error desconocido';

			if (errorMessage.includes('wrong-password') || errorMessage.includes('invalid-credential')) {
				deleteError = 'Contraseña incorrecta';
				deleteStep = 'reauth';
			} else if (errorMessage.includes('requires-recent-login')) {
				deleteError = 'Tu sesión ha expirado. Por favor, vuelve a iniciar sesión e intenta de nuevo.';
				deleteStep = 'error';
			} else if (errorMessage.includes('popup-closed-by-user')) {
				deleteError = 'Verificación cancelada. Intenta de nuevo.';
				deleteStep = 'reauth';
			} else {
				deleteError = `Error: ${errorMessage}`;
				deleteStep = 'error';
			}
		}
	}
</script>

<div class="min-h-screen bg-gradient-to-b from-base-200 to-base-100">
	<!-- Header -->
	<header class="sticky top-0 z-40 bg-base-200/95 backdrop-blur-sm border-b border-base-300 pt-12 lg:pt-0">
		<div class="max-w-2xl mx-auto px-4 py-4">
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
					<h1 class="text-xl font-bold">Configuración</h1>
					<p class="text-xs text-base-content/60">Personaliza tu experiencia</p>
				</div>
			</div>
		</div>
	</header>

	<main class="max-w-2xl mx-auto px-4 py-6 space-y-4">
		<!-- Success/Error Messages -->
		{#if success}
			<div class="alert alert-success shadow-lg animate-fade-in">
				<svg xmlns="http://www.w3.org/2000/svg" class="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
				</svg>
				<span>{success}</span>
			</div>
		{/if}

		{#if error}
			<div class="alert alert-error shadow-lg">
				<svg xmlns="http://www.w3.org/2000/svg" class="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
				</svg>
				<span>{error}</span>
			</div>
		{/if}

		<!-- Profile Section -->
		<section class="card bg-base-100 shadow-lg overflow-hidden">
			<button
				onclick={() => activeSection = activeSection === 'profile' ? null : 'profile'}
				class="w-full p-5 flex items-center gap-4 hover:bg-base-200/50 transition-colors"
			>
				<div class="avatar placeholder flex-shrink-0">
					<div class="bg-primary/10 text-primary rounded-full w-14 h-14 ring-2 ring-primary/30">
						{#if photoURL}
							<img src={photoURL} alt="Avatar" class="object-cover" />
						{:else}
							<span class="text-2xl">{displayName?.[0]?.toUpperCase() || '👤'}</span>
						{/if}
					</div>
				</div>
				<div class="flex-1 text-left">
					<h2 class="font-bold text-lg">Perfil</h2>
					<p class="text-sm text-base-content/60">
						{displayName || 'Sin nombre'} {nickname ? `(@${nickname})` : ''}
					</p>
				</div>
				<svg
					xmlns="http://www.w3.org/2000/svg"
					class="h-5 w-5 text-base-content/40 transition-transform duration-200 {activeSection === 'profile' ? 'rotate-180' : ''}"
					fill="none"
					viewBox="0 0 24 24"
					stroke="currentColor"
					stroke-width="2"
				>
					<path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
				</svg>
			</button>

			{#if activeSection === 'profile'}
				<div class="px-5 pb-5 space-y-4 border-t border-base-200 pt-4 animate-fade-in">
					<!-- Avatar Selection -->
					<div>
						<label class="block text-sm font-medium mb-3">Avatar</label>
						<div class="flex justify-center mb-4">
							<div class="w-20 h-20 rounded-full overflow-hidden border-4 border-primary shadow-lg">
								{#if photoURL}
									<img src={photoURL} alt="Avatar" class="w-full h-full object-cover" />
								{:else}
									<div class="w-full h-full bg-base-300 flex items-center justify-center text-3xl">
										👤
									</div>
								{/if}
							</div>
						</div>
						<div class="grid grid-cols-4 gap-2">
							{#each avatars as avatar}
								<button
									onclick={() => selectAvatar(avatar)}
									class="aspect-square rounded-xl overflow-hidden border-2 transition-all duration-200 hover:scale-105 {photoURL === avatar ? 'border-primary ring-2 ring-primary/30' : 'border-base-300 hover:border-primary/50'}"
								>
									<img src={avatar} alt="Avatar option" class="w-full h-full" />
								</button>
							{/each}
						</div>
						<button
							onclick={() => photoURL = ''}
							class="w-full mt-3 py-2 text-sm text-base-content/60 hover:text-base-content transition-colors"
						>
							Usar sin avatar
						</button>
					</div>

					<!-- Name -->
					<div>
						<label class="block text-sm font-medium mb-2" for="displayName">
							Nombre
						</label>
						<input
							id="displayName"
							type="text"
							placeholder="Tu nombre"
							class="w-full px-4 py-3 bg-base-200 border-0 rounded-xl focus:ring-2 focus:ring-primary/30 focus:bg-base-100 transition-all"
							bind:value={displayName}
						/>
					</div>

					<!-- Nickname -->
					<div>
						<label class="block text-sm font-medium mb-2" for="nickname">
							Nickname <span class="text-base-content/50">(opcional)</span>
						</label>
						<input
							id="nickname"
							type="text"
							placeholder="@tunickname"
							class="w-full px-4 py-3 bg-base-200 border-0 rounded-xl focus:ring-2 focus:ring-primary/30 focus:bg-base-100 transition-all"
							bind:value={nickname}
						/>
					</div>

					<!-- Action Buttons -->
					<div class="flex gap-3 pt-2">
						<button
							onclick={cancelEdit}
							class="flex-1 py-3 text-base-content/70 hover:text-base-content hover:bg-base-200 rounded-xl transition-all"
						>
							Cancelar
						</button>
						<button
							onclick={saveProfile}
							disabled={loading || !hasProfileChanges}
							class="flex-1 py-3 font-bold text-white bg-gradient-to-r from-primary to-secondary rounded-xl shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
						>
							{#if loading}
								<span class="loading loading-spinner loading-sm"></span>
							{:else}
								Guardar
							{/if}
						</button>
					</div>
				</div>
			{/if}
		</section>

		<!-- Body Stats Section -->
		<section class="card bg-base-100 shadow-lg overflow-hidden">
			<button
				onclick={() => activeSection = activeSection === 'body' ? null : 'body'}
				class="w-full p-5 flex items-center gap-4 hover:bg-base-200/50 transition-colors"
			>
				<div class="w-14 h-14 rounded-full bg-success/10 text-success flex items-center justify-center text-2xl flex-shrink-0">
					📊
				</div>
				<div class="flex-1 text-left">
					<h2 class="font-bold text-lg">Medidas Corporales</h2>
					<p class="text-sm text-base-content/60">
						{#if weight || height}
							{weight ? `${weight} kg` : ''}{weight && height ? ' · ' : ''}{height ? `${height} cm` : ''}
						{:else}
							Sin configurar
						{/if}
					</p>
				</div>
				<svg
					xmlns="http://www.w3.org/2000/svg"
					class="h-5 w-5 text-base-content/40 transition-transform duration-200 {activeSection === 'body' ? 'rotate-180' : ''}"
					fill="none"
					viewBox="0 0 24 24"
					stroke="currentColor"
					stroke-width="2"
				>
					<path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
				</svg>
			</button>

			{#if activeSection === 'body'}
				<div class="px-5 pb-5 space-y-4 border-t border-base-200 pt-4 animate-fade-in">
					<!-- Weight -->
					<div>
						<label class="block text-sm font-medium mb-2" for="weight">
							Peso actual <span class="text-base-content/50">(kg)</span>
						</label>
						<input
							id="weight"
							type="number"
							step="0.1"
							min="30"
							max="300"
							placeholder="70"
							class="w-full px-4 py-3 text-lg bg-base-200 border-0 rounded-xl focus:ring-2 focus:ring-primary/30 focus:bg-base-100 transition-all"
							bind:value={weight}
						/>
					</div>

					<!-- Height -->
					<div>
						<label class="block text-sm font-medium mb-2" for="height">
							Altura <span class="text-base-content/50">(cm)</span>
						</label>
						<input
							id="height"
							type="number"
							min="100"
							max="250"
							placeholder="175"
							class="w-full px-4 py-3 text-lg bg-base-200 border-0 rounded-xl focus:ring-2 focus:ring-primary/30 focus:bg-base-100 transition-all"
							bind:value={height}
						/>
					</div>

					<!-- BMI Display -->
					{#if bmi}
						<div class="bg-primary/10 rounded-xl p-4 text-center">
							<p class="text-sm text-base-content/70 mb-1">Tu IMC</p>
							<p class="text-2xl font-bold text-primary">{bmi}</p>
							<p class="text-xs text-base-content/50 mt-1">
								{#if Number(bmi) < 18.5}
									Bajo peso
								{:else if Number(bmi) < 25}
									Peso normal
								{:else if Number(bmi) < 30}
									Sobrepeso
								{:else}
									Obesidad
								{/if}
							</p>
						</div>
					{/if}

					<!-- Action Buttons -->
					<div class="flex gap-3 pt-2">
						<button
							onclick={cancelEdit}
							class="flex-1 py-3 text-base-content/70 hover:text-base-content hover:bg-base-200 rounded-xl transition-all"
						>
							Cancelar
						</button>
						<button
							onclick={saveBodyStats}
							disabled={loading || !hasBodyChanges}
							class="flex-1 py-3 font-bold text-white bg-gradient-to-r from-success to-primary rounded-xl shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
						>
							{#if loading}
								<span class="loading loading-spinner loading-sm"></span>
							{:else}
								Guardar
							{/if}
						</button>
					</div>
				</div>
			{/if}
		</section>

		<!-- App Settings Section -->
		<section class="card bg-base-100 shadow-lg overflow-hidden">
			<button
				onclick={() => activeSection = activeSection === 'app' ? null : 'app'}
				class="w-full p-5 flex items-center gap-4 hover:bg-base-200/50 transition-colors"
			>
				<div class="w-14 h-14 rounded-full bg-accent/10 text-accent flex items-center justify-center text-2xl flex-shrink-0">
					⚙️
				</div>
				<div class="flex-1 text-left">
					<h2 class="font-bold text-lg">Configuración de la App</h2>
					<p class="text-sm text-base-content/60">
						Unidades, tema y temporizador
					</p>
				</div>
				<svg
					xmlns="http://www.w3.org/2000/svg"
					class="h-5 w-5 text-base-content/40 transition-transform duration-200 {activeSection === 'app' ? 'rotate-180' : ''}"
					fill="none"
					viewBox="0 0 24 24"
					stroke="currentColor"
					stroke-width="2"
				>
					<path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
				</svg>
			</button>

			{#if activeSection === 'app'}
				<div class="px-5 pb-5 space-y-5 border-t border-base-200 pt-4 animate-fade-in">
					<!-- Weight Unit -->
					<div>
						<label class="block text-sm font-medium mb-3">Unidad de peso</label>
						<div class="flex gap-2">
							<button
								onclick={() => weightUnit = 'kg'}
								class="flex-1 py-3 rounded-xl font-medium transition-all {weightUnit === 'kg' ? 'bg-primary text-white shadow-lg' : 'bg-base-200 hover:bg-base-300'}"
							>
								Kilogramos (kg)
							</button>
							<button
								onclick={() => weightUnit = 'lb'}
								class="flex-1 py-3 rounded-xl font-medium transition-all {weightUnit === 'lb' ? 'bg-primary text-white shadow-lg' : 'bg-base-200 hover:bg-base-300'}"
							>
								Libras (lb)
							</button>
						</div>
					</div>

					<!-- Theme -->
					<div>
						<label class="block text-sm font-medium mb-3">Tema</label>
						<div class="flex gap-2">
							<button
								onclick={() => theme = 'light'}
								class="flex-1 py-3 rounded-xl font-medium transition-all flex items-center justify-center gap-2 {theme === 'light' ? 'bg-primary text-white shadow-lg' : 'bg-base-200 hover:bg-base-300'}"
							>
								<span>☀️</span> Claro
							</button>
							<button
								onclick={() => theme = 'dark'}
								class="flex-1 py-3 rounded-xl font-medium transition-all flex items-center justify-center gap-2 {theme === 'dark' ? 'bg-primary text-white shadow-lg' : 'bg-base-200 hover:bg-base-300'}"
							>
								<span>🌙</span> Oscuro
							</button>
							<button
								onclick={() => theme = 'system'}
								class="flex-1 py-3 rounded-xl font-medium transition-all flex items-center justify-center gap-2 {theme === 'system' ? 'bg-primary text-white shadow-lg' : 'bg-base-200 hover:bg-base-300'}"
							>
								<span>🖥️</span> Auto
							</button>
						</div>
					</div>

					<!-- Rest Timer -->
					<div>
						<label class="block text-sm font-medium mb-3">
							Tiempo de descanso predeterminado
						</label>
						<div class="grid grid-cols-4 gap-2">
							{#each restTimerOptions as option}
								<button
									onclick={() => restTimerDefault = option.value}
									class="py-3 rounded-xl font-medium transition-all {restTimerDefault === option.value ? 'bg-primary text-white shadow-lg' : 'bg-base-200 hover:bg-base-300'}"
								>
									{option.label}
								</button>
							{/each}
						</div>
					</div>

					<!-- Action Buttons -->
					<div class="flex gap-3 pt-2">
						<button
							onclick={cancelEdit}
							class="flex-1 py-3 text-base-content/70 hover:text-base-content hover:bg-base-200 rounded-xl transition-all"
						>
							Cancelar
						</button>
						<button
							onclick={saveAppSettings}
							disabled={loading || !hasAppChanges}
							class="flex-1 py-3 font-bold text-white bg-gradient-to-r from-accent to-primary rounded-xl shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
						>
							{#if loading}
								<span class="loading loading-spinner loading-sm"></span>
							{:else}
								Guardar
							{/if}
						</button>
					</div>
				</div>
			{/if}
		</section>

		<!-- Account Info Section -->
		<section class="card bg-base-100 shadow-lg overflow-hidden">
			<div class="p-5">
				<div class="flex items-center gap-4 mb-4">
					<div class="w-14 h-14 rounded-full bg-info/10 text-info flex items-center justify-center text-2xl flex-shrink-0">
						👤
					</div>
					<div class="flex-1">
						<h2 class="font-bold text-lg">Información de la Cuenta</h2>
						<p class="text-sm text-base-content/60">Datos de tu cuenta</p>
					</div>
				</div>

				<div class="space-y-3 pl-[4.5rem]">
					<div>
						<p class="text-xs text-base-content/50 uppercase tracking-wide">Email</p>
						<p class="font-medium">{authStore.userData?.email || authStore.currentUser?.email}</p>
					</div>
					<div>
						<p class="text-xs text-base-content/50 uppercase tracking-wide">UID</p>
						<p class="font-mono text-sm text-base-content/70 break-all">{authStore.uid}</p>
					</div>
					<div>
						<p class="text-xs text-base-content/50 uppercase tracking-wide">Miembro desde</p>
						<p class="font-medium">
							{#if authStore.userData?.createdAt}
								{new Date(authStore.userData.createdAt.seconds * 1000).toLocaleDateString('es-ES', {
									year: 'numeric',
									month: 'long',
									day: 'numeric'
								})}
							{:else}
								-
							{/if}
						</p>
					</div>
				</div>
			</div>
		</section>

		<!-- Sync Status Section -->
		{#if offlineStore.pendingSyncCount > 0}
			<section class="card bg-base-100 shadow-lg overflow-hidden border border-warning/20">
				<div class="p-5">
					<div class="flex items-center gap-4 mb-4">
						<div class="w-14 h-14 rounded-full bg-warning/10 text-warning flex items-center justify-center text-2xl flex-shrink-0">
							🔄
						</div>
						<div class="flex-1">
							<h2 class="font-bold text-lg">Sincronización Pendiente</h2>
							<p class="text-sm text-base-content/60">
								{offlineStore.pendingSyncCount} cambio{offlineStore.pendingSyncCount !== 1 ? 's' : ''} por sincronizar
							</p>
						</div>
					</div>

					<div class="space-y-2">
						<button
							onclick={async () => {
								await offlineStore.syncNow();
							}}
							disabled={offlineStore.isSyncing}
							class="w-full py-3 px-4 rounded-xl bg-primary text-white hover:bg-primary/80 transition-all font-medium flex items-center justify-center gap-2"
						>
							{#if offlineStore.isSyncing}
								<span class="loading loading-spinner loading-sm"></span>
								Sincronizando...
							{:else}
								<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
									<path stroke-linecap="round" stroke-linejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
								</svg>
								Reintentar sincronización
							{/if}
						</button>
						<button
							onclick={async () => {
								clearingSyncQueue = true;
								await offlineStore.forceClearPendingSyncs();
								clearingSyncQueue = false;
								success = 'Cola de sincronización limpiada';
							}}
							disabled={clearingSyncQueue}
							class="w-full py-3 px-4 rounded-xl border border-warning/30 text-warning hover:bg-warning hover:text-white transition-all font-medium"
						>
							{#if clearingSyncQueue}
								<span class="loading loading-spinner loading-sm"></span>
							{:else}
								Limpiar cola (descartar cambios pendientes)
							{/if}
						</button>
					</div>
				</div>
			</section>
		{/if}

		<!-- Danger Zone -->
		<section class="card bg-base-100 shadow-lg overflow-hidden border border-error/20">
			<div class="p-5">
				<h2 class="font-bold text-lg text-error mb-4">Zona de Peligro</h2>
				<p class="text-sm text-base-content/60 mb-4">
					Estas acciones son irreversibles. Procede con precaución.
				</p>
				<div class="space-y-2">
					<button
						class="w-full py-3 px-4 rounded-xl border border-error/30 text-error hover:bg-error hover:text-white transition-all text-left font-medium"
						disabled
					>
						Exportar mis datos (próximamente)
					</button>
					<button
						onclick={openDeleteModal}
						class="w-full py-3 px-4 rounded-xl border border-error/30 text-error hover:bg-error hover:text-white transition-all text-left font-medium flex items-center gap-3"
					>
						<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
							<path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
						</svg>
						Eliminar mi cuenta permanentemente
					</button>
				</div>
			</div>
		</section>

		<!-- Delete Account Modal -->
		{#if showDeleteModal}
			<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
				<div class="bg-base-100 rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">
					<!-- Modal Header -->
					<div class="bg-error/10 p-6 border-b border-error/20">
						<div class="flex items-center gap-4">
							<div class="w-12 h-12 rounded-full bg-error/20 flex items-center justify-center">
								<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-error" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
									<path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
								</svg>
							</div>
							<div>
								<h3 class="text-xl font-bold text-error">Eliminar cuenta</h3>
								<p class="text-sm text-base-content/60">Esta acción es irreversible</p>
							</div>
						</div>
					</div>

					<!-- Modal Body -->
					<div class="p-6">
						{#if deleteStep === 'confirm'}
							<div class="space-y-4">
								<div class="bg-error/5 border border-error/20 rounded-xl p-4">
									<p class="text-sm font-medium text-error mb-2">Al eliminar tu cuenta se borrarán:</p>
									<ul class="text-sm text-base-content/70 space-y-1">
										<li class="flex items-center gap-2">
											<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-error" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
												<path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
											</svg>
											Todos tus entrenamientos
										</li>
										<li class="flex items-center gap-2">
											<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-error" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
												<path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
											</svg>
											Tus plantillas personalizadas
										</li>
										<li class="flex items-center gap-2">
											<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-error" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
												<path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
											</svg>
											Tu progreso y estadísticas
										</li>
										<li class="flex items-center gap-2">
											<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-error" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
												<path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
											</svg>
											Tus fotos y archivos
										</li>
										<li class="flex items-center gap-2">
											<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-error" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
												<path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
											</svg>
											Tus mensajes y conexiones sociales
										</li>
									</ul>
								</div>

								<div>
									<label class="block text-sm font-medium mb-2">
										Escribe <span class="font-bold text-error">ELIMINAR</span> para confirmar:
									</label>
									<input
										type="text"
										bind:value={confirmText}
										placeholder="ELIMINAR"
										class="w-full px-4 py-3 bg-base-200 border-0 rounded-xl focus:ring-2 focus:ring-error/30 transition-all"
									/>
								</div>

								{#if deleteError}
									<div class="text-error text-sm">{deleteError}</div>
								{/if}
							</div>

						{:else if deleteStep === 'reauth'}
							<div class="space-y-4">
								<p class="text-sm text-base-content/70">
									Por seguridad, debes verificar tu identidad para eliminar tu cuenta.
								</p>

								{#if isGoogleUser()}
									<button
										onclick={handleDeleteAccount}
										class="w-full py-3 px-4 bg-base-200 hover:bg-base-300 rounded-xl font-medium flex items-center justify-center gap-3 transition-all"
									>
										<svg class="w-5 h-5" viewBox="0 0 24 24">
											<path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
											<path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
											<path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
											<path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
										</svg>
										Verificar con Google
									</button>
								{:else}
									<div>
										<label class="block text-sm font-medium mb-2">
											Ingresa tu contraseña:
										</label>
										<input
											type="password"
											bind:value={deletePassword}
											placeholder="Tu contraseña"
											class="w-full px-4 py-3 bg-base-200 border-0 rounded-xl focus:ring-2 focus:ring-error/30 transition-all"
										/>
									</div>
								{/if}

								{#if deleteError}
									<div class="text-error text-sm bg-error/10 p-3 rounded-xl">{deleteError}</div>
								{/if}
							</div>

						{:else if deleteStep === 'deleting'}
							<div class="text-center py-8">
								<span class="loading loading-spinner loading-lg text-error"></span>
								<p class="mt-4 text-base-content/70">{deleteProgress}</p>
							</div>

						{:else if deleteStep === 'error'}
							<div class="space-y-4">
								<div class="bg-error/10 border border-error/20 rounded-xl p-4 text-center">
									<svg xmlns="http://www.w3.org/2000/svg" class="h-12 w-12 mx-auto text-error mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
										<path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
									</svg>
									<p class="text-error font-medium">Error al eliminar la cuenta</p>
									<p class="text-sm text-base-content/70 mt-2">{deleteError}</p>
								</div>
							</div>
						{/if}
					</div>

					<!-- Modal Footer -->
					<div class="p-6 pt-0 flex gap-3">
						{#if deleteStep === 'confirm'}
							<button
								onclick={closeDeleteModal}
								class="flex-1 py-3 text-base-content/70 hover:text-base-content hover:bg-base-200 rounded-xl transition-all font-medium"
							>
								Cancelar
							</button>
							<button
								onclick={proceedToReauth}
								disabled={confirmText !== 'ELIMINAR'}
								class="flex-1 py-3 bg-error text-white rounded-xl font-medium hover:bg-error/80 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
							>
								Continuar
							</button>

						{:else if deleteStep === 'reauth'}
							<button
								onclick={() => { deleteStep = 'confirm'; deleteError = null; }}
								class="flex-1 py-3 text-base-content/70 hover:text-base-content hover:bg-base-200 rounded-xl transition-all font-medium"
							>
								Volver
							</button>
							{#if !isGoogleUser()}
								<button
									onclick={handleDeleteAccount}
									disabled={!deletePassword}
									class="flex-1 py-3 bg-error text-white rounded-xl font-medium hover:bg-error/80 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
								>
									Eliminar cuenta
								</button>
							{/if}

						{:else if deleteStep === 'deleting'}
							<!-- No buttons during deletion -->

						{:else if deleteStep === 'error'}
							<button
								onclick={closeDeleteModal}
								class="flex-1 py-3 text-base-content/70 hover:text-base-content hover:bg-base-200 rounded-xl transition-all font-medium"
							>
								Cerrar
							</button>
							<button
								onclick={() => { deleteStep = 'reauth'; deleteError = null; }}
								class="flex-1 py-3 bg-error text-white rounded-xl font-medium hover:bg-error/80 transition-all"
							>
								Reintentar
							</button>
						{/if}
					</div>
				</div>
			</div>
		{/if}

		<!-- App Version -->
		<div class="text-center py-6">
			<p class="text-xs text-base-content/40">
				FORGE v1.0.0 - Forja tu mejor versión
			</p>
		</div>
	</main>
</div>

<style>
	@keyframes fade-in {
		from { opacity: 0; transform: translateY(-10px); }
		to { opacity: 1; transform: translateY(0); }
	}
	.animate-fade-in {
		animation: fade-in 0.2s ease-out;
	}
</style>
