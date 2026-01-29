<script lang="ts">
	interface Props {
		icon?: string;
		title: string;
		description?: string;
		actionLabel?: string;
		onAction?: () => void;
		class?: string;
	}

	let {
		icon = '📭',
		title,
		description,
		actionLabel,
		onAction,
		class: className = ''
	}: Props = $props();
</script>

<div class="flex flex-col items-center justify-center py-12 px-4 {className} animate-fade-in">
	<div class="text-6xl md:text-8xl mb-4 opacity-50 animate-bounce-slow">{icon}</div>
	<h3 class="text-xl md:text-2xl font-bold mb-2 text-center">{title}</h3>
	{#if description}
		<p class="text-sm md:text-base text-base-content/70 text-center max-w-md mb-6">
			{description}
		</p>
	{/if}
	{#if actionLabel && onAction}
		<button onclick={onAction} class="btn btn-primary tap-highlight-none">
			{actionLabel}
		</button>
	{/if}
</div>
