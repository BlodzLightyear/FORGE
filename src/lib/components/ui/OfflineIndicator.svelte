<script lang="ts">
	import { offlineStore } from '$lib/stores/offline.svelte';
</script>

{#if !offlineStore.isOnline}
	<div class="alert alert-warning shadow-lg fixed top-0 left-0 right-0 z-50 rounded-none">
		<svg
			xmlns="http://www.w3.org/2000/svg"
			class="stroke-current shrink-0 h-6 w-6"
			fill="none"
			viewBox="0 0 24 24"
		>
			<path
				stroke-linecap="round"
				stroke-linejoin="round"
				stroke-width="2"
				d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
			/>
		</svg>
		<span>Sin conexión - Los cambios se sincronizarán cuando vuelvas a estar en línea</span>
	</div>
{:else if offlineStore.pendingSyncCount > 0}
	<div class="toast toast-top toast-end z-50">
		<div class="alert alert-info">
			<span class="loading loading-spinner loading-sm"></span>
			<span>Sincronizando {offlineStore.pendingSyncCount} cambios...</span>
		</div>
	</div>
{/if}
