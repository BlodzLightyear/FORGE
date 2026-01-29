<script lang="ts">
	import { page } from '$app/stores';
	import { goto } from '$app/navigation';
	import { authStore } from '$lib/stores/auth.svelte';
	import { getChatMessages, sendMessage, findChatBetweenUsers } from '$lib/firebase/firestore';
	import type { Chat, ChatMessage } from '$lib/types';
	import { onMount, tick } from 'svelte';

	let chat = $state<Chat | null>(null);
	let messages = $state<ChatMessage[]>([]);
	let loading = $state(true);
	let sending = $state(false);
	let newMessage = $state('');
	let messagesContainer: HTMLDivElement;

	const chatId = $derived($page.params.chatId ?? '');

	onMount(async () => {
		if (chatId && authStore.uid) {
			await loadChat();
		} else {
			loading = false;
		}
	});

	async function loadChat() {
		loading = true;
		try {
			// Parse chatId to get participant IDs
			const [userId1, userId2] = chatId.split('_');
			const otherUserId = userId1 === authStore.uid ? userId2 : userId1;

			// Find the chat
			chat = await findChatBetweenUsers(authStore.uid!, otherUserId);

			if (chat) {
				// Load messages
				messages = await getChatMessages(chatId);
				await scrollToBottom();
			}
		} catch (err) {
			console.error('Error loading chat:', err);
		} finally {
			loading = false;
		}
	}

	async function handleSendMessage() {
		if (!newMessage.trim() || !chatId || !authStore.uid || !authStore.userData || sending) return;

		sending = true;
		const messageText = newMessage.trim();
		newMessage = '';

		try {
			const message = await sendMessage(
				chatId,
				authStore.uid,
				authStore.userData.displayName || 'Usuario',
				authStore.userData.photoURL || null,
				messageText
			);

			messages = [...messages, message];
			await scrollToBottom();
		} catch (err) {
			console.error('Error sending message:', err);
			newMessage = messageText; // Restore message on error
		} finally {
			sending = false;
		}
	}

	async function scrollToBottom() {
		await tick();
		if (messagesContainer) {
			messagesContainer.scrollTop = messagesContainer.scrollHeight;
		}
	}

	function getOtherParticipantName(): string {
		if (!chat || !authStore.uid) return 'Usuario';
		const otherId = chat.participants.find(p => p !== authStore.uid) || '';
		return chat.participantNames?.[otherId] || 'Usuario';
	}

	function getOtherParticipantPhoto(): string | null {
		if (!chat || !authStore.uid) return null;
		const otherId = chat.participants.find(p => p !== authStore.uid) || '';
		return chat.participantPhotos?.[otherId] || null;
	}

	function getOtherParticipantId(): string {
		if (!chat || !authStore.uid) return '';
		return chat.participants.find(p => p !== authStore.uid) || '';
	}

	function formatMessageTime(timestamp: any): string {
		if (!timestamp?.seconds) return '';
		const date = new Date(timestamp.seconds * 1000);
		return date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
	}

	function isOwnMessage(message: ChatMessage): boolean {
		return message.senderId === authStore.uid;
	}

	function handleKeyPress(e: KeyboardEvent) {
		if (e.key === 'Enter' && !e.shiftKey) {
			e.preventDefault();
			handleSendMessage();
		}
	}
</script>

<div class="h-screen flex flex-col bg-base-200">
	<!-- Header -->
	<header class="sticky top-0 z-40 bg-base-100/95 backdrop-blur-sm border-b border-base-300 flex-shrink-0 pt-12 lg:pt-0">
		<div class="max-w-2xl mx-auto px-4 py-3">
			<div class="flex items-center gap-3">
				<button
					onclick={() => goto('/social/messages')}
					class="btn btn-circle btn-ghost btn-sm"
					aria-label="Volver"
				>
					<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
						<path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
					</svg>
				</button>

				{#if chat}
					<button
						onclick={() => goto(`/social/profile/${getOtherParticipantId()}`)}
						class="flex items-center gap-3 flex-1 min-w-0"
					>
						<div class="avatar placeholder flex-shrink-0">
							<div class="bg-primary/10 text-primary rounded-full w-10 h-10">
								{#if getOtherParticipantPhoto()}
									<img src={getOtherParticipantPhoto()} alt={getOtherParticipantName()} class="object-cover rounded-full" />
								{:else}
									<span class="text-lg font-bold">
										{getOtherParticipantName()?.[0]?.toUpperCase() || 'U'}
									</span>
								{/if}
							</div>
						</div>
						<div class="text-left min-w-0">
							<h1 class="font-bold truncate">{getOtherParticipantName()}</h1>
							<p class="text-xs text-base-content/60">Ver perfil</p>
						</div>
					</button>
				{:else}
					<div class="flex-1">
						<h1 class="font-bold">Chat</h1>
					</div>
				{/if}
			</div>
		</div>
	</header>

	<!-- Messages -->
	<div
		bind:this={messagesContainer}
		class="flex-1 overflow-y-auto px-4 py-4"
	>
		<div class="max-w-2xl mx-auto">
			{#if loading}
				<div class="flex flex-col items-center justify-center py-12">
					<span class="loading loading-spinner loading-lg text-primary"></span>
					<p class="text-sm text-base-content/60 mt-3">Cargando mensajes...</p>
				</div>
			{:else if !chat}
				<div class="text-center py-12">
					<div class="text-6xl mb-4">❌</div>
					<h2 class="text-xl font-bold mb-2">Chat no encontrado</h2>
					<button
						onclick={() => goto('/social/messages')}
						class="px-6 py-3 font-bold text-white bg-gradient-to-r from-primary to-secondary rounded-xl shadow-lg"
					>
						Volver a mensajes
					</button>
				</div>
			{:else if messages.length === 0}
				<div class="text-center py-12">
					<div class="text-5xl mb-4">👋</div>
					<p class="text-base-content/60">
						Envía el primer mensaje a {getOtherParticipantName()}
					</p>
				</div>
			{:else}
				<div class="space-y-3">
					{#each messages as message (message.id)}
						<div class="flex {isOwnMessage(message) ? 'justify-end' : 'justify-start'}">
							<div class="max-w-[80%] {isOwnMessage(message) ? 'order-2' : ''}">
								<div class="flex items-end gap-2 {isOwnMessage(message) ? 'flex-row-reverse' : ''}">
									{#if !isOwnMessage(message)}
										<div class="avatar placeholder flex-shrink-0">
											<div class="bg-base-300 rounded-full w-8 h-8">
												{#if message.senderPhoto}
													<img src={message.senderPhoto} alt="" class="object-cover rounded-full" />
												{:else}
													<span class="text-xs font-bold">
														{message.senderName?.[0]?.toUpperCase() || 'U'}
													</span>
												{/if}
											</div>
										</div>
									{/if}
									<div
										class="px-4 py-2 rounded-2xl {isOwnMessage(message)
											? 'bg-primary text-primary-content rounded-br-sm'
											: 'bg-base-100 rounded-bl-sm'}"
									>
										<p class="text-sm whitespace-pre-wrap break-words">{message.content}</p>
									</div>
								</div>
								<p class="text-xs text-base-content/40 mt-1 {isOwnMessage(message) ? 'text-right pr-2' : 'pl-10'}">
									{formatMessageTime(message.createdAt)}
								</p>
							</div>
						</div>
					{/each}
				</div>
			{/if}
		</div>
	</div>

	<!-- Input -->
	{#if chat}
		<div class="flex-shrink-0 border-t border-base-300 bg-base-100 p-4">
			<div class="max-w-2xl mx-auto">
				<div class="flex items-end gap-3">
					<div class="flex-1">
						<textarea
							bind:value={newMessage}
							onkeypress={handleKeyPress}
							placeholder="Escribe un mensaje..."
							rows="1"
							class="w-full px-4 py-3 bg-base-200 rounded-2xl resize-none focus:ring-2 focus:ring-primary/30 focus:outline-none text-sm"
							style="max-height: 120px; min-height: 44px;"
						></textarea>
					</div>
					<button
						onclick={handleSendMessage}
						disabled={!newMessage.trim() || sending}
						class="flex-shrink-0 w-12 h-12 rounded-full bg-primary text-white flex items-center justify-center disabled:opacity-50 transition-all hover:shadow-lg"
					>
						{#if sending}
							<span class="loading loading-spinner loading-sm"></span>
						{:else}
							<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
								<path stroke-linecap="round" stroke-linejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
							</svg>
						{/if}
					</button>
				</div>
			</div>
		</div>
	{/if}
</div>
