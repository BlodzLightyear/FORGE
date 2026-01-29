<script lang="ts">
	interface Props {
		variant?: 'default' | 'hover' | 'bordered' | 'glass';
		compact?: boolean;
		clickable?: boolean;
		onclick?: () => void;
		class?: string;
		children?: any;
	}

	let {
		variant = 'default',
		compact = false,
		clickable = false,
		onclick,
		class: className = '',
		children
	}: Props = $props();

	const baseClasses = 'card bg-base-200 shadow-card transition-all duration-300';
	const variantClasses = {
		default: '',
		hover: 'hover:shadow-card-hover hover:-translate-y-1',
		bordered: 'border border-base-300',
		glass: 'glass-effect'
	};
	const compactClass = compact ? 'card-compact' : '';
	const clickableClass = clickable ? 'cursor-pointer hover:bg-base-300' : '';
</script>

<div
	class="{baseClasses} {variantClasses[variant]} {compactClass} {clickableClass} {className} animate-fade-in"
	onclick={onclick}
	role={clickable ? 'button' : undefined}
	tabindex={clickable ? 0 : undefined}
	onkeypress={(e) => {
		if (clickable && onclick && (e.key === 'Enter' || e.key === ' ')) {
			onclick();
		}
	}}
>
	{@render children?.()}
</div>
