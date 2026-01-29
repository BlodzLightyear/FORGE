<script lang="ts">
	import { formatDuration } from '$lib/utils/helpers';

	interface Props {
		timeRemaining: number;
		totalTime: number;
		isActive: boolean;
		onStop: () => void;
		onReset: (time?: number) => void;
		class?: string;
	}

	let { timeRemaining, totalTime, isActive, onStop, onReset, class: className = '' }: Props = $props();

	const progress = $derived(totalTime > 0 ? ((totalTime - timeRemaining) / totalTime) * 100 : 0);
	const circumference = 2 * Math.PI * 45; // radius = 45
	const dashOffset = $derived(circumference - (progress / 100) * circumference);

	const isWarning = $derived(timeRemaining <= 10 && timeRemaining > 0);
	const isComplete = $derived(timeRemaining === 0 && isActive);
</script>

<div
	class="card bg-gradient-to-br from-base-200 to-base-300 shadow-card-hover border border-base-content/10 {isWarning
		? 'workout-active-pulse'
		: ''} {className} animate-scale-in"
>
	<div class="card-body items-center text-center p-6">
		<h3 class="text-xl font-bold mb-5 flex items-center gap-2 justify-center">
			{#if isComplete}
				<span class="text-2xl">💪</span>
				<span>¡Descanso completado!</span>
			{:else if isActive}
				<span class="text-2xl">⏱️</span>
				<span>Descansando...</span>
			{:else}
				<span class="text-2xl">⏱️</span>
				<span>Timer de descanso</span>
			{/if}
		</h3>

		<!-- Circular Progress -->
		<div class="relative mb-4">
			<svg class="w-40 h-40 transform -rotate-90" viewBox="0 0 100 100">
				<!-- Background circle -->
				<circle
					cx="50"
					cy="50"
					r="45"
					stroke="currentColor"
					stroke-width="8"
					fill="none"
					class="text-base-300"
				/>
				<!-- Progress circle -->
				<circle
					cx="50"
					cy="50"
					r="45"
					stroke="currentColor"
					stroke-width="8"
					fill="none"
					class={isWarning ? 'text-error' : 'text-primary'}
					style="stroke-dasharray: {circumference}; stroke-dashoffset: {dashOffset}; transition: stroke-dashoffset 1s linear;"
					stroke-linecap="round"
				/>
			</svg>
			<!-- Time Display -->
			<div
				class="absolute inset-0 flex items-center justify-center text-4xl font-bold {isWarning
					? 'text-error animate-pulse'
					: 'text-primary'}"
			>
				{formatDuration(timeRemaining)}
			</div>
		</div>

		<!-- Controls -->
		<div class="flex gap-3 w-full">
			{#if isActive}
				<button onclick={onStop} class="btn btn-error btn-lg flex-1 tap-highlight-none shadow-md gap-2">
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
							d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z"
						/>
					</svg>
					Detener
				</button>
			{/if}
			{#if !isActive || isComplete}
				<button onclick={() => onReset()} class="btn btn-primary btn-lg flex-1 tap-highlight-none shadow-md gap-2">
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
							d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
						/>
					</svg>
					Reiniciar
				</button>
			{/if}
		</div>

		<!-- Quick Time Buttons -->
		{#if !isActive}
			<div class="divider text-xs text-base-content/50">Tiempos rápidos</div>
			<div class="grid grid-cols-4 gap-2 w-full">
				<button onclick={() => onReset(30)} class="btn btn-sm btn-outline tap-highlight-none hover:btn-primary">30s</button>
				<button onclick={() => onReset(60)} class="btn btn-sm btn-outline tap-highlight-none hover:btn-primary">1m</button>
				<button onclick={() => onReset(90)} class="btn btn-sm btn-outline tap-highlight-none hover:btn-primary">1.5m</button>
				<button onclick={() => onReset(120)} class="btn btn-sm btn-outline tap-highlight-none hover:btn-primary">2m</button>
			</div>
		{/if}
	</div>
</div>
