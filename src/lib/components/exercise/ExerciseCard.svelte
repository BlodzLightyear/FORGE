<script lang="ts">
	import type { Exercise } from '$lib/types';
	import Card from '$lib/components/ui/Card.svelte';

	interface Props {
		exercise: Exercise;
		onclick?: () => void;
		showMedia?: boolean;
		compact?: boolean;
		class?: string;
	}

	let { exercise, onclick, showMedia = true, compact = false, class: className = '' }: Props = $props();

	const difficultyColors = {
		beginner: 'badge-success',
		intermediate: 'badge-warning',
		advanced: 'badge-error'
	};

	const difficultyIcons = {
		beginner: '⭐',
		intermediate: '⭐⭐',
		advanced: '⭐⭐⭐'
	};
</script>

<Card variant="hover" clickable={!!onclick} {onclick} class={className}>
	<div class="card-body {compact ? 'p-3' : 'p-4'}">
		<!-- Media Thumbnail -->
		{#if showMedia && exercise.mediaUrls?.thumbnail}
			<figure class="mb-3 rounded-lg overflow-hidden bg-base-300">
				<img
					src={exercise.mediaUrls.thumbnail}
					alt={exercise.name}
					class="w-full h-40 object-cover transition-transform duration-300 hover:scale-110"
					loading="lazy"
				/>
			</figure>
		{/if}

		<!-- Exercise Name -->
		<h3 class="card-title text-base md:text-lg mb-2">
			{exercise.name}
		</h3>

		<!-- Difficulty Badge -->
		<div class="mb-3">
			<span class="badge {difficultyColors[exercise.difficulty]} gap-1">
				<span>{difficultyIcons[exercise.difficulty]}</span>
				<span class="capitalize">{exercise.difficulty}</span>
			</span>
		</div>

		<!-- Muscle Groups -->
		<div class="mb-3">
			<div class="text-xs text-base-content/60 mb-1">Músculos objetivo:</div>
			<div class="flex flex-wrap gap-1">
				{#each exercise.muscleGroups as muscle}
					<span class="badge badge-primary badge-sm capitalize">{muscle}</span>
				{/each}
			</div>
		</div>

		<!-- Equipment -->
		<div class="mb-2">
			<div class="text-xs text-base-content/60 mb-1">Equipamiento:</div>
			<div class="flex flex-wrap gap-1">
				{#each exercise.equipment as equip}
					<span class="badge badge-secondary badge-sm capitalize">{equip}</span>
				{/each}
			</div>
		</div>

		<!-- Description -->
		{#if !compact && exercise.description}
			<p class="text-xs md:text-sm text-base-content/70 mt-3 line-clamp-2">
				{exercise.description}
			</p>
		{/if}

		<!-- Media Indicators -->
		{#if exercise.mediaUrls?.video || exercise.mediaUrls?.gif}
			<div class="flex gap-2 mt-3">
				{#if exercise.mediaUrls.video}
					<span class="badge badge-accent badge-xs gap-1">
						<svg
							xmlns="http://www.w3.org/2000/svg"
							class="h-3 w-3"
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
						Video
					</span>
				{/if}
				{#if exercise.mediaUrls.gif}
					<span class="badge badge-info badge-xs gap-1">
						<svg
							xmlns="http://www.w3.org/2000/svg"
							class="h-3 w-3"
							fill="none"
							viewBox="0 0 24 24"
							stroke="currentColor"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
							/>
						</svg>
						GIF
					</span>
				{/if}
			</div>
		{/if}
	</div>
</Card>
