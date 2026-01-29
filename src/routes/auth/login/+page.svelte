<script lang="ts">
	import { signInWithEmail, signInWithGoogle } from '$lib/firebase/auth';
	import { goto } from '$app/navigation';

	let email = $state('');
	let password = $state('');
	let loading = $state(false);
	let error = $state('');
	let focusedField = $state<string | null>(null);

	async function handleEmailLogin() {
		if (!email || !password) {
			error = 'Por favor completa todos los campos';
			return;
		}

		loading = true;
		error = '';

		try {
			await signInWithEmail(email, password);
			goto('/');
		} catch (err: any) {
			error = err.message || 'Error al iniciar sesión';
		} finally {
			loading = false;
		}
	}

	async function handleGoogleLogin() {
		loading = true;
		error = '';

		try {
			await signInWithGoogle();
			goto('/');
		} catch (err: any) {
			error = err.message || 'Error al iniciar sesión con Google';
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
		<div class="absolute top-1/4 -left-20 w-96 h-96 bg-primary/30 rounded-full blur-[128px] animate-pulse-slow"></div>
		<div class="absolute bottom-1/4 -right-20 w-80 h-80 bg-secondary/30 rounded-full blur-[128px] animate-pulse-slow animation-delay-2000"></div>
		<div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[150px]"></div>

		<!-- Scan Lines -->
		<div class="absolute inset-0 bg-scanlines opacity-[0.02] pointer-events-none"></div>
	</div>

	<!-- Content -->
	<div class="relative z-10 min-h-screen flex items-center justify-center px-4 py-8">
		<div class="w-full max-w-md">
			<!-- Logo & Title -->
			<div class="text-center mb-8 animate-fade-in-down">
				<!-- Animated Logo -->
				<div class="relative inline-block mb-6">
					<div class="absolute inset-0 bg-primary/50 blur-2xl rounded-full animate-pulse-slow"></div>
					<div class="relative w-20 h-20 mx-auto bg-gradient-to-br from-primary via-secondary to-accent rounded-2xl flex items-center justify-center shadow-2xl shadow-primary/30 rotate-3 hover:rotate-0 transition-transform duration-500">
						<span class="text-4xl font-black text-white drop-shadow-lg">F</span>
					</div>
				</div>

				<h1 class="text-4xl font-black tracking-tight mb-2">
					<span class="bg-gradient-to-r from-primary via-white to-secondary bg-clip-text text-transparent">
						FORGE
					</span>
				</h1>
				<p class="text-base-content/50 text-sm tracking-[0.3em] uppercase">Forja tu mejor versión</p>
			</div>

			<!-- Login Card -->
			<div class="relative group animate-fade-in-up">
				<!-- Glow Effect -->
				<div class="absolute -inset-1 bg-gradient-to-r from-primary via-secondary to-primary rounded-3xl blur-lg opacity-30 group-hover:opacity-50 transition-opacity duration-500"></div>

				<!-- Card -->
				<div class="relative bg-base-100/80 backdrop-blur-xl rounded-3xl border border-white/10 shadow-2xl overflow-hidden">
					<!-- Top Accent Line -->
					<div class="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent"></div>

					<div class="p-8">
						<!-- Error Alert -->
						{#if error}
							<div class="mb-6 p-4 bg-error/10 border border-error/30 rounded-xl backdrop-blur-sm animate-shake">
								<div class="flex items-center gap-3">
									<div class="w-10 h-10 rounded-full bg-error/20 flex items-center justify-center flex-shrink-0">
										<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-error" fill="none" viewBox="0 0 24 24" stroke="currentColor">
											<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
										</svg>
									</div>
									<span class="text-sm text-error">{error}</span>
								</div>
							</div>
						{/if}

						<!-- Form -->
						<form onsubmit={(e) => { e.preventDefault(); handleEmailLogin(); }} class="space-y-5">
							<!-- Email Field -->
							<div class="relative">
								<label class="block text-xs font-semibold text-base-content/50 uppercase tracking-wider mb-2" for="email">
									Correo Electrónico
								</label>
								<div class="relative group/input">
									<div class="absolute inset-0 bg-gradient-to-r from-primary/50 to-secondary/50 rounded-xl blur opacity-0 group-focus-within/input:opacity-30 transition-opacity duration-300"></div>
									<div class="relative flex items-center">
										<div class="absolute left-4 text-base-content/30 group-focus-within/input:text-primary transition-colors">
											<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
												<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
											</svg>
										</div>
										<input
											id="email"
											type="email"
											placeholder="tu@correo.com"
											class="w-full pl-12 pr-4 py-4 bg-base-200/50 border border-white/5 rounded-xl text-base-content placeholder:text-base-content/30 focus:outline-none focus:border-primary/50 focus:bg-base-200 transition-all duration-300"
											bind:value={email}
											disabled={loading}
											onfocus={() => focusedField = 'email'}
											onblur={() => focusedField = null}
										/>
									</div>
								</div>
							</div>

							<!-- Password Field -->
							<div class="relative">
								<label class="block text-xs font-semibold text-base-content/50 uppercase tracking-wider mb-2" for="password">
									Contraseña
								</label>
								<div class="relative group/input">
									<div class="absolute inset-0 bg-gradient-to-r from-primary/50 to-secondary/50 rounded-xl blur opacity-0 group-focus-within/input:opacity-30 transition-opacity duration-300"></div>
									<div class="relative flex items-center">
										<div class="absolute left-4 text-base-content/30 group-focus-within/input:text-primary transition-colors">
											<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
												<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
											</svg>
										</div>
										<input
											id="password"
											type="password"
											placeholder="••••••••"
											class="w-full pl-12 pr-4 py-4 bg-base-200/50 border border-white/5 rounded-xl text-base-content placeholder:text-base-content/30 focus:outline-none focus:border-primary/50 focus:bg-base-200 transition-all duration-300"
											bind:value={password}
											disabled={loading}
											onfocus={() => focusedField = 'password'}
											onblur={() => focusedField = null}
										/>
									</div>
								</div>
							</div>

							<!-- Submit Button -->
							<button
								type="submit"
								disabled={loading}
								class="relative w-full group/btn overflow-hidden"
							>
								<div class="absolute inset-0 bg-gradient-to-r from-primary via-secondary to-primary bg-[length:200%_100%] animate-gradient-x rounded-xl"></div>
								<div class="relative flex items-center justify-center gap-3 py-4 px-6 font-bold text-white rounded-xl transition-all duration-300">
									{#if loading}
										<div class="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
										<span>Conectando...</span>
									{:else}
										<span>Iniciar Sesión</span>
										<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 group-hover/btn:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
											<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7l5 5m0 0l-5 5m5-5H6" />
										</svg>
									{/if}
								</div>
							</button>
						</form>

						<!-- Divider -->
						<div class="relative my-8">
							<div class="absolute inset-0 flex items-center">
								<div class="w-full border-t border-white/10"></div>
							</div>
							<div class="relative flex justify-center">
								<span class="px-4 bg-base-100/80 text-xs text-base-content/40 uppercase tracking-wider">O continúa con</span>
							</div>
						</div>

						<!-- Google Button -->
						<button
							onclick={handleGoogleLogin}
							disabled={loading}
							class="relative w-full group/google overflow-hidden bg-base-200/50 hover:bg-base-200 border border-white/5 hover:border-white/20 rounded-xl transition-all duration-300"
						>
							<div class="flex items-center justify-center gap-3 py-4 px-6">
								<svg class="w-5 h-5" viewBox="0 0 24 24">
									<path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
									<path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
									<path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
									<path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
								</svg>
								<span class="font-semibold text-base-content/80 group-hover/google:text-base-content transition-colors">Google</span>
							</div>
						</button>

						<!-- Register Link -->
						<p class="text-center mt-8 text-sm text-base-content/50">
							¿No tienes una cuenta?
							<a href="/auth/register" class="text-primary hover:text-primary-focus font-semibold hover:underline transition-colors ml-1">
								Regístrate
							</a>
						</p>
					</div>

					<!-- Bottom Decoration -->
					<div class="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-primary/5 to-transparent pointer-events-none"></div>
				</div>
			</div>

			<!-- Footer -->
			<p class="text-center text-base-content/20 text-xs mt-8 tracking-wider">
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
