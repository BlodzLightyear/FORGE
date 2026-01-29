<script lang="ts">
	import { goto } from '$app/navigation';
	import { authStore } from '$lib/stores/auth.svelte';
	import { getUserChats } from '$lib/firebase/firestore';
	import type { Chat } from '$lib/types';
	import { onMount } from 'svelte';

	let chats = $state<Chat[]>([]);
	let loading = $state(true);

	onMount(async () => {
		if (authStore.uid) {
			try {
				chats = await getUserChats(authStore.uid);
			} catch (err) {
				console.error('Error loading chats:', err);
			} finally {
				loading = false;
			}
		} else {
			loading = false;
		}
	});

	function getOtherParticipantId(chat: Chat): string {
		return chat.participants.find(p => p !== authStore.uid) || '';
	}

	function getOtherParticipantName(chat: Chat): string {
		const otherId = getOtherParticipantId(chat);
		return chat.participantNames?.[otherId] || 'Usuario';
	}

	function getOtherParticipantPhoto(chat: Chat): string | null {
		const otherId = getOtherParticipantId(chat);
		return chat.participantPhotos?.[otherId] || null;
	}

	function formatLastMessageTime(timestamp: any): string {
		if (!timestamp?.seconds) return '';
		const date = new Date(timestamp.seconds * 1000);
		const now = new Date();
		const diffMs = now.getTime() - date.getTime();
		const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
		const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

		if (diffHours < 1) return 'Ahora';
		if (diffHours < 24) return `${diffHours}h`;
		if (diffDays < 7) return `${diffDays}d`;

		return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
	}

	function isOwnLastMessage(chat: Chat): boolean {
		return chat.lastMessageSenderId === authStore.uid;
	}
</script>

<div class="min-h-screen bg-gradient-to-b from-base-200 to-base-100">
	<!-- Header -->
	<header class="sticky top-0 z-40 bg-base-200/95 backdrop-blur-sm border-b border-base-300 pt-12 lg:pt-0">
		<div class="max-w-2xl mx-auto px-4 py-4">
			<div class="flex items-center gap-4">
				<button
					onclick={() => goto('/social')}
					class="btn btn-circle btn-ghost btn-sm lg:hidden"
					aria-label="Volver"
				>
					<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
						<path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
					</svg>
				</button>
				<div>
					<h1 class="text-xl font-bold">Mensajes</h1>
					<p class="text-xs text-base-content/60">Tus conversaciones</p>
				</div>
			</div>
		</div>
	</header>

	<main class="max-w-2xl mx-auto px-4 py-6">
		{#if loading}
			<div class="flex flex-col items-center justify-center py-12">
				<span class="loading loading-spinner loading-lg text-primary"></span>
				<p class="text-sm text-base-content/60 mt-3">Cargando conversaciones...</p>
			</div>
		{:else if chats.length === 0}
			<div class="text-center py-12">
				<div class="text-6xl mb-4">💬</div>
				<h2 class="text-xl font-bold mb-2">Sin conversaciones</h2>
				<p class="text-base-content/60 mb-6">
					Visita el perfil de alguien para empezar a chatear
				</p>
				<button
					onclick={() => goto('/social')}
					class="px-6 py-3 font-bold text-white bg-gradient-to-r from-primary to-secondary rounded-xl shadow-lg hover:shadow-xl transition-all"
				>
					Explorar comunidad
				</button>
			</div>
		{:else}
			<div class="space-y-2">
				{#each chats as chat (chat.id)}
					<button
						onclick={() => goto(`/social/messages/${chat.id}`)}
						class="w-full card bg-base-100 shadow-lg hover:shadow-xl transition-all"
					>
						<div class="p-4 flex items-center gap-4">
							<!-- Avatar -->
							<div class="avatar placeholder flex-shrink-0">
								<div class="bg-primary/10 text-primary rounded-full w-14 h-14 ring-2 ring-primary/20">
									{#if getOtherParticipantPhoto(chat)}
										<img src={getOtherParticipantPhoto(chat)} alt={getOtherParticipantName(chat)} class="object-cover rounded-full" />
									{:else}
										<span class="text-xl font-bold">
											{getOtherParticipantName(chat)?.[0]?.toUpperCase() || 'U'}
										</span>
									{/if}
								</div>
							</div>

							<!-- Content -->
							<div class="flex-1 min-w-0 text-left">
								<div class="flex items-center justify-between">
									<h3 class="font-bold truncate">{getOtherParticipantName(chat)}</h3>
									{#if chat.lastMessageAt}
										<span class="text-xs text-base-content/50 flex-shrink-0">
											{formatLastMessageTime(chat.lastMessageAt)}
										</span>
									{/if}
								</div>
								{#if chat.lastMessage}
									<p class="text-sm text-base-content/60 truncate">
										{#if isOwnLastMessage(chat)}
											<span class="text-base-content/40">Tú: </span>
										{/if}
										{chat.lastMessage}
									</p>
								{:else}
									<p class="text-sm text-base-content/40 italic">Nueva conversación</p>
								{/if}
							</div>

							<!-- Arrow -->
							<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-base-content/30 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
								<path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
							</svg>
						</div>
					</button>
				{/each}
			</div>
		{/if}
	</main>
</div>
