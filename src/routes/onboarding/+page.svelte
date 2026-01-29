<script lang="ts">
	import { goto } from '$app/navigation';
	import { authStore } from '$lib/stores/auth.svelte';
	import { updateUserProfile } from '$lib/firebase/firestore';
	import Button from '$lib/components/ui/Button.svelte';

	let step = $state(1);
	let loading = $state(false);
	let error = $state<string | null>(null);

	// Form data
	let displayName = $state(authStore.currentUser?.displayName || '');
	let nickname = $state('');
	let weight = $state<number | undefined>(undefined);
	let height = $state<number | undefined>(undefined);
	let photoURL = $state(authStore.currentUser?.photoURL || '');

	// Predefined avatars - Culturist/Athlete style
	const avatars = [
		// Arnold-style (classic bodybuilder)
		'https://api.dicebear.com/7.x/avataaars/svg?seed=Arnold&backgroundColor=f59e0b&hairColor=4a312c&skinColor=c68642&facialHairType=beardMedium&facialHairColor=4a312c&topType=shortHairShortFlat',
		// Stallone-style (action hero)
		'https://api.dicebear.com/7.x/avataaars/svg?seed=Rocky&backgroundColor=ef4444&hairColor=2c1810&skinColor=d08b5b&topType=shortHairShortWaved',
		// Jason Statham-style (tough guy)
		'https://api.dicebear.com/7.x/avataaars/svg?seed=Statham&backgroundColor=6b7280&hairColor=4b5563&skinColor=c68642&topType=shortHairShortRound&facialHairType=beardLight',
		// CBum-style (modern bodybuilder)
		'https://api.dicebear.com/7.x/avataaars/svg?seed=CBum&backgroundColor=8b5cf6&hairColor=2c1810&skinColor=ffdbb4&topType=shortHairShortCurly&facialHairType=beardMedium',
		// The Rock-style
		'https://api.dicebear.com/7.x/avataaars/svg?seed=Dwayne&backgroundColor=10b981&hairColor=1a1a1a&skinColor=ae5d29&topType=noHair&facialHairType=beardLight',
		// Female athlete (Crossfit style)
		'https://api.dicebear.com/7.x/avataaars/svg?seed=Tia&backgroundColor=ec4899&hairColor=4a312c&skinColor=ffdbb4&topType=longHairStraight',
		// Male athlete (runner style)
		'https://api.dicebear.com/7.x/avataaars/svg?seed=Kipchoge&backgroundColor=3b82f6&hairColor=1a1a1a&skinColor=614335&topType=shortHairShortFlat',
		// Female powerlifter
		'https://api.dicebear.com/7.x/avataaars/svg?seed=Stefi&backgroundColor=f97316&hairColor=b58143&skinColor=ffdbb4&topType=longHairBun'
	];

	function nextStep() {
		if (step < 3) step++;
	}

	function prevStep() {
		if (step > 1) step--;
	}

	function selectAvatar(url: string) {
		photoURL = url;
	}

	async function completeOnboarding() {
		if (!authStore.uid) return;

		loading = true;
		error = null;

		try {
			await updateUserProfile(authStore.uid, {
				displayName: displayName.trim() || 'Usuario',
				nickname: nickname.trim() || null,
				photoURL: photoURL || null,
				weight: weight || null,
				height: height || null,
				onboardingCompleted: true
			});

			// Refresh user data in the store before navigating
			await authStore.refreshUserData();
			goto('/');
		} catch (err) {
			console.error('Error updating profile:', err);
			error = 'Error al guardar el perfil. Intenta de nuevo.';
		} finally {
			loading = false;
		}
	}

	const canProceed = $derived({
		1: displayName.trim().length > 0,
		2: true, // Avatar is optional
		3: true  // Weight/height are optional
	}[step] ?? true);
</script>

<div class="min-h-screen bg-gradient-to-br from-base-300 via-base-100 to-base-300 flex items-center justify-center p-4">
	<div class="w-full max-w-md">
		<!-- Progress Steps -->
		<div class="flex items-center justify-center gap-2 mb-8">
			{#each [1, 2, 3] as s}
				<div class="flex items-center">
					<div class="w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all duration-300 {step >= s ? 'bg-primary text-primary-content shadow-lg shadow-primary/30' : 'bg-base-300 text-base-content/50'}">
						{#if step > s}
							<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
								<path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
							</svg>
						{:else}
							{s}
						{/if}
					</div>
					{#if s < 3}
						<div class="w-12 h-1 mx-1 rounded-full transition-all duration-300 {step > s ? 'bg-primary' : 'bg-base-300'}"></div>
					{/if}
				</div>
			{/each}
		</div>

		<!-- Card -->
		<div class="card bg-base-100 shadow-2xl">
			<div class="card-body p-6 md:p-8">
				<!-- Step 1: Name -->
				{#if step === 1}
					<div class="text-center mb-6 animate-fade-in">
						<div class="text-5xl mb-4">👋</div>
						<h1 class="text-2xl font-bold mb-2">¡Bienvenido a FORGE!</h1>
						<p class="text-base-content/70">Vamos a configurar tu perfil</p>
					</div>

					<div class="space-y-4">
						<div>
							<label class="block text-sm font-medium mb-2" for="displayName">
								¿Cómo te llamas?
							</label>
							<input
								id="displayName"
								type="text"
								placeholder="Tu nombre"
								class="w-full px-4 py-3 text-lg bg-base-200 border-0 rounded-xl focus:ring-2 focus:ring-primary/30 focus:bg-base-100 transition-all"
								bind:value={displayName}
							/>
						</div>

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
					</div>

				<!-- Step 2: Avatar -->
				{:else if step === 2}
					<div class="text-center mb-6 animate-fade-in">
						<div class="text-5xl mb-4">📸</div>
						<h1 class="text-2xl font-bold mb-2">Elige tu avatar</h1>
						<p class="text-base-content/70">Puedes cambiarlo después</p>
					</div>

					<!-- Current Selection -->
					<div class="flex justify-center mb-6">
						<div class="relative">
							<div class="w-24 h-24 rounded-full overflow-hidden border-4 border-primary shadow-lg shadow-primary/30">
								{#if photoURL}
									<img src={photoURL} alt="Avatar" class="w-full h-full object-cover" />
								{:else}
									<div class="w-full h-full bg-base-300 flex items-center justify-center text-4xl">
										👤
									</div>
								{/if}
							</div>
						</div>
					</div>

					<!-- Avatar Grid -->
					<div class="grid grid-cols-4 gap-3">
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
						class="w-full mt-4 py-2 text-sm text-base-content/60 hover:text-base-content transition-colors"
					>
						Usar sin avatar
					</button>

				<!-- Step 3: Body Stats -->
				{:else if step === 3}
					<div class="text-center mb-6 animate-fade-in">
						<div class="text-5xl mb-4">📊</div>
						<h1 class="text-2xl font-bold mb-2">Tus medidas</h1>
						<p class="text-base-content/70">Para seguir tu progreso</p>
					</div>

					<div class="space-y-4">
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

						{#if weight && height}
							<div class="bg-primary/10 rounded-xl p-4 text-center">
								<p class="text-sm text-base-content/70 mb-1">Tu IMC</p>
								<p class="text-2xl font-bold text-primary">
									{(weight / Math.pow(height / 100, 2)).toFixed(1)}
								</p>
							</div>
						{/if}
					</div>
				{/if}

				<!-- Error Message -->
				{#if error}
					<div class="alert alert-error mt-4">
						<span>{error}</span>
					</div>
				{/if}

				<!-- Navigation Buttons -->
				<div class="flex gap-3 mt-8">
					{#if step > 1}
						<button
							onclick={prevStep}
							class="flex-1 py-3 text-base-content/70 hover:text-base-content hover:bg-base-200 rounded-xl transition-all"
						>
							Atrás
						</button>
					{/if}

					{#if step < 3}
						<button
							onclick={nextStep}
							disabled={!canProceed}
							class="flex-1 py-3 font-bold text-white bg-gradient-to-r from-primary to-secondary rounded-xl shadow-lg shadow-primary/25 hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
						>
							Continuar
						</button>
					{:else}
						<button
							onclick={completeOnboarding}
							disabled={loading}
							class="flex-1 py-3 font-bold text-white bg-gradient-to-r from-success to-primary rounded-xl shadow-lg shadow-success/25 hover:shadow-xl transition-all disabled:opacity-50"
						>
							{#if loading}
								<span class="loading loading-spinner loading-sm"></span>
							{:else}
								¡Empezar a entrenar!
							{/if}
						</button>
					{/if}
				</div>

				<!-- Skip Option -->
				{#if step < 3}
					<button
						onclick={() => step = 3}
						class="w-full mt-2 py-2 text-sm text-base-content/50 hover:text-base-content transition-colors"
					>
						Saltar configuración
					</button>
				{/if}
			</div>
		</div>

		<!-- Brand -->
		<p class="text-center text-base-content/40 text-sm mt-6">
			FORGE - Forja tu mejor versión
		</p>
	</div>
</div>

<style>
	@keyframes fade-in {
		from { opacity: 0; transform: translateY(10px); }
		to { opacity: 1; transform: translateY(0); }
	}
	.animate-fade-in {
		animation: fade-in 0.3s ease-out;
	}
</style>
