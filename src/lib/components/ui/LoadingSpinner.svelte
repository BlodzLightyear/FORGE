<script lang="ts">
	interface Props {
		size?: 'xs' | 'sm' | 'md' | 'lg';
		fullscreen?: boolean;
		text?: string;
		class?: string;
	}

	let { size = 'md', fullscreen = false, text, class: className = '' }: Props = $props();

	const sizeClasses = {
		xs: 'loading-xs',
		sm: 'loading-sm',
		md: 'loading-md',
		lg: 'loading-lg'
	};

	const containerClass = fullscreen
		? 'fixed inset-0 flex flex-col items-center justify-center bg-base-100/80 backdrop-blur-sm z-50'
		: 'flex flex-col items-center justify-center p-8';
</script>

<div class="{containerClass} {className} animate-fade-in">
	<span class="loading loading-spinner {sizeClasses[size]} text-primary"></span>
	{#if text}
		<p class="mt-4 text-sm md:text-base text-base-content/70 animate-pulse">{text}</p>
	{/if}
</div>
