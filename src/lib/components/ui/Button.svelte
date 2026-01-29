<script lang="ts">
	interface Props {
		variant?: 'primary' | 'secondary' | 'accent' | 'ghost' | 'outline' | 'error' | 'success';
		size?: 'xs' | 'sm' | 'md' | 'lg';
		wide?: boolean;
		block?: boolean;
		loading?: boolean;
		disabled?: boolean;
		icon?: boolean;
		circle?: boolean;
		onclick?: () => void;
		type?: 'button' | 'submit' | 'reset';
		class?: string;
		children?: any;
	}

	let {
		variant = 'primary',
		size = 'md',
		wide = false,
		block = false,
		loading = false,
		disabled = false,
		icon = false,
		circle = false,
		onclick,
		type = 'button',
		class: className = '',
		children
	}: Props = $props();

	// Generate classes based on props
	const variantClasses = $derived({
		primary: 'btn-primary shadow-md hover:shadow-lg',
		secondary: 'btn-secondary shadow-md hover:shadow-lg',
		accent: 'btn-accent shadow-md hover:shadow-lg',
		ghost: 'btn-ghost hover:bg-base-content/10',
		outline: 'btn-outline hover:shadow-md',
		error: 'btn-error shadow-md hover:shadow-lg',
		success: 'btn-success shadow-md hover:shadow-lg'
	}[variant]);

	const sizeClasses = $derived({
		xs: 'btn-xs',
		sm: 'btn-sm',
		md: 'btn-md',
		lg: 'btn-lg'
	}[size]);
</script>

<button
	{type}
	class="btn {variantClasses} {sizeClasses} {wide ? 'btn-wide' : ''} {block ? 'btn-block' : ''} {icon ? 'btn-square' : ''} {circle ? 'btn-circle' : ''} {loading ? 'loading loading-spinner' : ''} {className} tap-highlight-none transition-all duration-200 hover:scale-[1.02] active:scale-95 inline-flex items-center justify-center gap-2 font-semibold"
	disabled={disabled || loading}
	onclick={onclick}
>
	{@render children?.()}
</button>
