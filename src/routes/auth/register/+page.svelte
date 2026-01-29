<script lang="ts">
	import { registerWithEmail, signInWithGoogle } from '$lib/firebase/auth';
	import { goto } from '$app/navigation';

	let displayName = $state('');
	let email = $state('');
	let password = $state('');
	let confirmPassword = $state('');
	let loading = $state(false);
	let error = $state('');

	// Password strength calculation
	let passwordStrength = $derived(() => {
		if (!password) return { score: 0, label: '', color: '' };
		let score = 0;
		if (password.length >= 6) score++;
		if (password.length >= 10) score++;
		if (/[A-Z]/.test(password)) score++;
		if (/[0-9]/.test(password)) score++;
		if (/[^A-Za-z0-9]/.test(password)) score++;

		if (score <= 1) return { score: 1, label: 'Débil', color: 'bg-error' };
		if (score <= 2) return { score: 2, label: 'Regular', color: 'bg-warning' };
		if (score <= 3) return { score: 3, label: 'Buena', color: 'bg-info' };
		return { score: 4, label: 'Fuerte', color: 'bg-success' };
	});

	async function handleRegister() {
		if (!displayName || !email || !password || !confirmPassword) {
			error = 'Por favor completa todos los campos';
			return;
		}

		if (password !== confirmPassword) {
			error = 'Las contraseñas no coinciden';
			return;
		}

		if (password.length < 6) {
			error = 'La contraseña debe tener al menos 6 caracteres';
			return;
		}

		loading = true;
		error = '';

		try {
			await registerWithEmail(email, password, displayName);
			goto('/onboarding');
		} catch (err: any) {
			error = err.message || 'Error al registrarse';
		} finally {
			loading = false;
		}
	}

	async function handleGoogleSignup() {
		loading = true;
		error = '';

		try {
			const user = await signInWithGoogle();
			goto('/onboarding');
		} catch (err: any) {
			error = err.message || 'Error al registrarse con Google';
		} finally {
			loading = false;
		}
	}
</script>

<div class="min-h-screen relative overflow-hidden bg-[#0a0a0f]">
	<!-- Animated Background -->
	<div class="absolute inset-0">
		<!-- Grid Pattern -->
		<div class="absolute inset-0 bg-grid-pattern opacity-20"></div>

		<!-- Floating Orbs -->
		<div class="absolute top-1/4 -right-20 w-96 h-96 bg-secondary/30 rounded-full blur-[128px] animate-pulse-slow"></div>
		<div class="absolute bottom-1/4 -left-20 w-80 h-80 bg-primary/30 rounded-full blur-[128px] animate-pulse-slow animation-delay-2000"></div>
		<div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-accent/10 rounded-full blur-[150px]"></div>

		<!-- Scan Lines -->
		<div class="absolute inset-0 bg-scanlines opacity-[0.02] pointer-events-none"></div>
	</div>

	<!-- Content -->
	<div class="relative z-10 min-h-screen flex items-center justify-center px-4 py-8">
		<div class="w-full max-w-md">
			<!-- Logo & Title -->
			<div class="text-center mb-6 animate-fade-in-down">
				<!-- Animated Logo -->
				<div class="relative inline-block mb-4">
					<div class="absolute inset-0 bg-secondary/50 blur-2xl rounded-full animate-pulse-slow"></div>
					<div class="relative w-16 h-16 mx-auto bg-gradient-to-br from-secondary via-primary to-accent rounded-2xl flex items-center justify-center shadow-2xl shadow-secondary/30 -rotate-3 hover:rotate-0 transition-transform duration-500">
						<span class="text-3xl font-black text-white drop-shadow-lg">F</span>
					</div>
				</div>

				<h1 class="text-3xl font-black tracking-tight mb-1">
					<span class="bg-gradient-to-r from-secondary via-white to-primary bg-clip-text text-transparent">
						Únete a FORGE
					</span>
				</h1>
				<p class="text-base-content/50 text-sm tracking-[0.2em] uppercase">Comienza tu transformación</p>
			</div>

			<!-- Register Card -->
			<div class="relative group animate-fade-in-up">
				<!-- Glow Effect -->
				<div class="absolute -inset-1 bg-gradient-to-r from-secondary via-primary to-secondary rounded-3xl blur-lg opacity-30 group-hover:opacity-50 transition-opacity duration-500"></div>

				<!-- Card -->
				<div class="relative bg-base-100/80 backdrop-blur-xl rounded-3xl border border-white/10 shadow-2xl overflow-hidden">
					<!-- Top Accent Line -->
					<div class="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-secondary to-transparent"></div>

					<div class="p-6 md:p-8">
						<!-- Error Alert -->
						{#if error}
							<div class="mb-5 p-3 bg-error/10 border border-error/30 rounded-xl backdrop-blur-sm animate-shake">
								<div class="flex items-center gap-3">
									<div class="w-8 h-8 rounded-full bg-error/20 flex items-center justify-center flex-shrink-0">
										<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-error" fill="none" viewBox="0 0 24 24" stroke="currentColor">
											<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
										</svg>
									</div>
									<span class="text-sm text-error">{error}</span>
								</div>
							</div>
						{/if}

						<!-- Form -->
						<form onsubmit={(e) => { e.preventDefault(); handleRegister(); }} class="space-y-4">
							<!-- Display Name Field -->
							<div class="relative">
								<label class="block text-xs font-semibold text-base-content/50 uppercase tracking-wider mb-1.5" for="displayName">
									Nombre
								</label>
								<div class="relative group/input">
									<div class="absolute inset-0 bg-gradient-to-r from-secondary/50 to-primary/50 rounded-xl blur opacity-0 group-focus-within/input:opacity-30 transition-opacity duration-300"></div>
									<div class="relative flex items-center">
										<div class="absolute left-4 text-base-content/30 group-focus-within/input:text-secondary transition-colors">
											<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
												<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
											</svg>
										</div>
										<input
											id="displayName"
											type="text"
											placeholder="Tu nombre"
											class="w-full pl-12 pr-4 py-3.5 bg-base-200/50 border border-white/5 rounded-xl text-base-content placeholder:text-base-content/30 focus:outline-none focus:border-secondary/50 focus:bg-base-200 transition-all duration-300"
											bind:value={displayName}
											disabled={loading}
										/>
									</div>
								</div>
							</div>

							<!-- Email Field -->
							<div class="relative">
								<label class="block text-xs font-semibold text-base-content/50 uppercase tracking-wider mb-1.5" for="email">
									Correo Electrónico
								</label>
								<div class="relative group/input">
									<div class="absolute inset-0 bg-gradient-to-r from-secondary/50 to-primary/50 rounded-xl blur opacity-0 group-focus-within/input:opacity-30 transition-opacity duration-300"></div>
									<div class="relative flex items-center">
										<div class="absolute left-4 text-base-content/30 group-focus-within/input:text-secondary transition-colors">
											<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
												<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
											</svg>
										</div>
										<input
											id="email"
											type="email"
											placeholder="tu@correo.com"
											class="w-full pl-12 pr-4 py-3.5 bg-base-200/50 border border-white/5 rounded-xl text-base-content placeholder:text-base-content/30 focus:outline-none focus:border-secondary/50 focus:bg-base-200 transition-all duration-300"
											bind:value={email}
											disabled={loading}
										/>
									</div>
								</div>
							</div>

							<!-- Password Field -->
							<div class="relative">
								<label class="block text-xs font-semibold text-base-content/50 uppercase tracking-wider mb-1.5" for="password">
									Contraseña
								</label>
								<div class="relative group/input">
									<div class="absolute inset-0 bg-gradient-to-r from-secondary/50 to-primary/50 rounded-xl blur opacity-0 group-focus-within/input:opacity-30 transition-opacity duration-300"></div>
									<div class="relative flex items-center">
										<div class="absolute left-4 text-base-content/30 group-focus-within/input:text-secondary transition-colors">
											<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
												<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
											</svg>
										</div>
										<input
											id="password"
											type="password"
											placeholder="••••••••"
											class="w-full pl-12 pr-4 py-3.5 bg-base-200/50 border border-white/5 rounded-xl text-base-content placeholder:text-base-content/30 focus:outline-none focus:border-secondary/50 focus:bg-base-200 transition-all duration-300"
											bind:value={password}
											disabled={loading}
										/>
									</div>
								</div>
								<!-- Password Strength Indicator -->
								{#if password}
									<div class="mt-2 flex items-center gap-2">
										<div class="flex-1 h-1.5 bg-base-300 rounded-full overflow-hidden flex gap-0.5">
											{#each Array(4) as _, i}
												<div
													class="flex-1 h-full rounded-full transition-all duration-300 {i < passwordStrength().score ? passwordStrength().color : 'bg-base-300'}"
												></div>
											{/each}
										</div>
										<span class="text-xs font-medium {passwordStrength().color.replace('bg-', 'text-')}">{passwordStrength().label}</span>
									</div>
								{/if}
							</div>

							<!-- Confirm Password Field -->
							<div class="relative">
								<label class="block text-xs font-semibold text-base-content/50 uppercase tracking-wider mb-1.5" for="confirmPassword">
									Confirmar Contraseña
								</label>
								<div class="relative group/input">
									<div class="absolute inset-0 bg-gradient-to-r from-secondary/50 to-primary/50 rounded-xl blur opacity-0 group-focus-within/input:opacity-30 transition-opacity duration-300"></div>
									<div class="relative flex items-center">
										<div class="absolute left-4 text-base-content/30 group-focus-within/input:text-secondary transition-colors">
											<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
												<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
											</svg>
										</div>
										<input
											id="confirmPassword"
											type="password"
											placeholder="••••••••"
											class="w-full pl-12 pr-4 py-3.5 bg-base-200/50 border border-white/5 rounded-xl text-base-content placeholder:text-base-content/30 focus:outline-none focus:border-secondary/50 focus:bg-base-200 transition-all duration-300"
											bind:value={confirmPassword}
											disabled={loading}
										/>
										<!-- Match Indicator -->
										{#if confirmPassword}
											<div class="absolute right-4">
												{#if password === confirmPassword}
													<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor">
														<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
													</svg>
												{:else}
													<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-error" fill="none" viewBox="0 0 24 24" stroke="currentColor">
														<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
													</svg>
												{/if}
											</div>
										{/if}
									</div>
								</div>
							</div>

							<!-- Submit Button -->
							<button
								type="submit"
								disabled={loading}
								class="relative w-full group/btn overflow-hidden mt-6"
							>
								<div class="absolute inset-0 bg-gradient-to-r from-secondary via-primary to-secondary bg-[length:200%_100%] animate-gradient-x rounded-xl"></div>
								<div class="relative flex items-center justify-center gap-3 py-4 px-6 font-bold text-white rounded-xl transition-all duration-300">
									{#if loading}
										<div class="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
										<span>Creando cuenta...</span>
									{:else}
										<span>Crear Cuenta</span>
										<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 group-hover/btn:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
											<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7l5 5m0 0l-5 5m5-5H6" />
										</svg>
									{/if}
								</div>
							</button>
						</form>

						<!-- Divider -->
						<div class="relative my-6">
							<div class="absolute inset-0 flex items-center">
								<div class="w-full border-t border-white/10"></div>
							</div>
							<div class="relative flex justify-center">
								<span class="px-4 bg-base-100/80 text-xs text-base-content/40 uppercase tracking-wider">O regístrate con</span>
							</div>
						</div>

						<!-- Google Button -->
						<button
							onclick={handleGoogleSignup}
							disabled={loading}
							class="relative w-full group/google overflow-hidden bg-base-200/50 hover:bg-base-200 border border-white/5 hover:border-white/20 rounded-xl transition-all duration-300"
						>
							<div class="flex items-center justify-center gap-3 py-3.5 px-6">
								<svg class="w-5 h-5" viewBox="0 0 24 24">
									<path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
									<path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
									<path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
									<path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
								</svg>
								<span class="font-semibold text-base-content/80 group-hover/google:text-base-content transition-colors">Google</span>
							</div>
						</button>

						<!-- Login Link -->
						<p class="text-center mt-6 text-sm text-base-content/50">
							¿Ya tienes una cuenta?
							<a href="/auth/login" class="text-secondary hover:text-secondary-focus font-semibold hover:underline transition-colors ml-1">
								Inicia sesión
							</a>
						</p>
					</div>

					<!-- Bottom Decoration -->
					<div class="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-secondary/5 to-transparent pointer-events-none"></div>
				</div>
			</div>

			<!-- Footer -->
			<p class="text-center text-base-content/20 text-xs mt-6 tracking-wider">
				POWERED BY IRON WILL
			</p>
		</div>
	</div>
</div>

<style>
	/* Grid Pattern */
	.bg-grid-pattern {
		background-image:
			linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
			linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px);
		background-size: 50px 50px;
	}

	/* Scanlines */
	.bg-scanlines {
		background: repeating-linear-gradient(
			0deg,
			transparent,
			transparent 2px,
			rgba(255,255,255,0.1) 2px,
			rgba(255,255,255,0.1) 4px
		);
	}

	/* Animations */
	@keyframes fade-in-down {
		from {
			opacity: 0;
			transform: translateY(-20px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	@keyframes fade-in-up {
		from {
			opacity: 0;
			transform: translateY(20px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	@keyframes pulse-slow {
		0%, 100% {
			opacity: 0.3;
			transform: scale(1);
		}
		50% {
			opacity: 0.5;
			transform: scale(1.05);
		}
	}

	@keyframes gradient-x {
		0% {
			background-position: 0% 50%;
		}
		50% {
			background-position: 100% 50%;
		}
		100% {
			background-position: 0% 50%;
		}
	}

	@keyframes shake {
		0%, 100% { transform: translateX(0); }
		10%, 30%, 50%, 70%, 90% { transform: translateX(-4px); }
		20%, 40%, 60%, 80% { transform: translateX(4px); }
	}

	.animate-fade-in-down {
		animation: fade-in-down 0.6s ease-out;
	}

	.animate-fade-in-up {
		animation: fade-in-up 0.6s ease-out 0.2s both;
	}

	.animate-pulse-slow {
		animation: pulse-slow 4s ease-in-out infinite;
	}

	.animate-gradient-x {
		animation: gradient-x 3s ease infinite;
	}

	.animate-shake {
		animation: shake 0.5s ease-in-out;
	}

	.animation-delay-2000 {
		animation-delay: 2s;
	}
</style>
