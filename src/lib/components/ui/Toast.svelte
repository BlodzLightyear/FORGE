<script lang="ts">
	import { toastStore } from '$lib/stores/toast.svelte';

	const getIcon = (type: string) => {
		switch (type) {
			case 'success': return '✅';
			case 'error': return '❌';
			case 'warning': return '⚠️';
			case 'info': return 'ℹ️';
			default: return 'ℹ️';
		}
	};

	const getAlertClass = (type: string) => {
		switch (type) {
			case 'success': return 'alert-success';
			case 'error': return 'alert-error';
			case 'warning': return 'alert-warning';
			case 'info': return 'alert-info';
			default: return 'alert-info';
		}
	};
</script>

<div class="toast toast-top toast-center z-[9999] top-20">
	{#each toastStore.toasts as toast (toast.id)}
		<div
			class="alert {getAlertClass(toast.type)} shadow-2xl min-w-[320px] max-w-md animate-slide-down"
			role="alert"
		>
			<div class="flex flex-col gap-3 w-full">
				<div class="flex items-start gap-3">
					<span class="text-2xl flex-shrink-0">{getIcon(toast.type)}</span>
					<p class="font-semibold text-sm md:text-base flex-1">{toast.message}</p>
					{#if !toast.action}
						<button
							onclick={() => toastStore.dismiss(toast.id)}
							class="btn btn-sm btn-circle btn-ghost flex-shrink-0"
						>
							✕
						</button>
					{/if}
				</div>

				{#if toast.action}
					<div class="flex gap-2 justify-end mt-1">
						<button
							onclick={() => {
								if ((toast as any).cancelCallback) {
									(toast as any).cancelCallback();
								} else {
									toastStore.dismiss(toast.id);
								}
							}}
							class="btn btn-sm btn-ghost opacity-80 hover:opacity-100"
						>
							Cancelar
						</button>
						<button
							onclick={toast.action.callback}
							class="btn btn-sm btn-neutral"
						>
							{toast.action.label}
						</button>
					</div>
				{/if}
			</div>
		</div>
	{/each}
</div>

<style>
	@keyframes slideDown {
		from {
			opacity: 0;
			transform: translateY(-20px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	.animate-slide-down {
		animation: slideDown 0.3s ease-out;
	}
</style>
