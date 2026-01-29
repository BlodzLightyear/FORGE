<script lang="ts">
	import type { MuscleGroup } from '$lib/types';
	import { getMuscleIcon, getMuscleLabel, getMuscleColor } from '$lib/utils/muscleIcons';

	interface Props {
		muscle: MuscleGroup;
		size?: 'xs' | 'sm' | 'md';
		showIcon?: boolean;
		showLabel?: boolean;
	}

	let {
		muscle,
		size = 'sm',
		showIcon = true,
		showLabel = true
	}: Props = $props();

	const sizeClasses = {
		xs: 'text-xs px-1.5 py-0.5 gap-0.5',
		sm: 'text-xs px-2 py-1 gap-1',
		md: 'text-sm px-3 py-1.5 gap-1.5'
	};

	const iconSizes = {
		xs: 'text-xs',
		sm: 'text-sm',
		md: 'text-base'
	};
</script>

<span
	class="inline-flex items-center rounded-full border font-medium {getMuscleColor(muscle)} {sizeClasses[size]}"
>
	{#if showIcon}
		<span class={iconSizes[size]}>{getMuscleIcon(muscle)}</span>
	{/if}
	{#if showLabel}
		<span>{getMuscleLabel(muscle)}</span>
	{/if}
</span>
