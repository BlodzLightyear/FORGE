<script lang="ts">
	import { goto } from '$app/navigation';

	interface Props {
		title: string;
		subtitle?: string;
		showBack?: boolean;
		action?: {
			label: string;
			icon?: string;
			onclick: () => void;
		};
		class?: string;
	}

	let { title, subtitle, showBack = false, action, class: className = '' }: Props = $props();
</script>

<div class="sticky top-0 z-20 bg-base-100/95 backdrop-blur-lg border-b border-base-300 shadow-sm safe-area-top {className} animate-slide-down">
	<div class="navbar px-4 py-3 max-w-screen-xl mx-auto">
		<div class="navbar-start min-w-[60px]">
			{#if showBack}
				<button onclick={() => history.back()} class="btn btn-ghost btn-sm btn-circle tap-highlight-none hover:bg-primary/10">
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
							stroke-width="2.5"
							d="M15 19l-7-7 7-7"
						/>
					</svg>
				</button>
			{/if}
		</div>

		<div class="navbar-center flex-col gap-1">
			<h1 class="text-xl md:text-2xl font-bold">{title}</h1>
			{#if subtitle}
				<p class="text-xs md:text-sm text-base-content/60 font-medium">{subtitle}</p>
			{/if}
		</div>

		<div class="navbar-end min-w-[60px]">
			{#if action}
				<button onclick={action.onclick} class="btn btn-ghost btn-sm tap-highlight-none hover:bg-error/10 text-error gap-1">
					{#if action.icon}
						<span class="text-lg">{action.icon}</span>
					{/if}
					<span class="hidden sm:inline font-semibold">{action.label}</span>
				</button>
			{/if}
		</div>
	</div>
</div>
