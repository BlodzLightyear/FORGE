<script lang="ts">
	interface Props {
		title: string;
		value: string | number;
		icon?: string;
		trend?: {
			value: number;
			isPositive: boolean;
		};
		description?: string;
		onclick?: () => void;
		class?: string;
	}

	let { title, value, icon, trend, description, onclick, class: className = '' }: Props = $props();

	const clickable = !!onclick;
</script>

<div
	class="bg-base-200 rounded-xl p-3 sm:p-4 shadow-card transition-all duration-300 {clickable
		? 'cursor-pointer hover:shadow-card-hover hover:scale-105 active:scale-95'
		: ''} {className} tap-highlight-none"
	onclick={onclick}
	role={clickable ? 'button' : undefined}
	tabindex={clickable ? 0 : undefined}
>
	<!-- Icon -->
	{#if icon}
		<div class="flex justify-center mb-2">
			<span class="text-3xl sm:text-4xl">{icon}</span>
		</div>
	{/if}

	<!-- Title -->
	<div class="text-[10px] sm:text-xs text-center text-base-content/60 font-medium uppercase tracking-wide mb-1">
		{title}
	</div>

	<!-- Value -->
	<div class="text-xl sm:text-2xl md:text-3xl font-bold text-center text-primary mb-1">
		{value}
	</div>

	<!-- Description / Trend -->
	{#if trend}
		<div class="text-[10px] sm:text-xs text-center">
			<span class="font-semibold {trend.isPositive ? 'text-success' : 'text-error'}">
				{trend.isPositive ? '↗' : '↘'} {Math.abs(trend.value)}%
			</span>
		</div>
	{:else if description}
		<div class="text-[10px] sm:text-xs text-center text-base-content/60">
			{description}
		</div>
	{/if}
</div>
