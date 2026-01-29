// Toast Store using Svelte 5 Runes
interface ToastOptions {
	message: string;
	type?: 'success' | 'error' | 'warning' | 'info';
	duration?: number;
	action?: {
		label: string;
		callback: () => void;
	};
}

interface Toast extends ToastOptions {
	id: string;
	type: 'success' | 'error' | 'warning' | 'info';
	duration: number;
}

class ToastStore {
	toasts = $state<Toast[]>([]);

	show(options: ToastOptions) {
		const id = Math.random().toString(36).substr(2, 9);
		const toast: Toast = {
			id,
			message: options.message,
			type: options.type || 'info',
			duration: options.duration || 3000,
			action: options.action
		};

		this.toasts.push(toast);

		// Auto dismiss after duration (unless it has an action)
		if (!toast.action) {
			setTimeout(() => {
				this.dismiss(id);
			}, toast.duration);
		}
	}

	dismiss(id: string) {
		this.toasts = this.toasts.filter((t) => t.id !== id);
	}

	// Helper methods
	success(message: string, duration?: number) {
		this.show({ message, type: 'success', duration });
	}

	error(message: string, duration?: number) {
		this.show({ message, type: 'error', duration });
	}

	warning(message: string, duration?: number) {
		this.show({ message, type: 'warning', duration });
	}

	info(message: string, duration?: number) {
		this.show({ message, type: 'info', duration });
	}

	// Confirm dialog replacement
	confirm(message: string, onConfirm: () => void, onCancel?: () => void) {
		const id = Math.random().toString(36).substr(2, 9);
		const toast: Toast = {
			id,
			message,
			type: 'warning',
			duration: 0, // No auto-dismiss
			action: {
				label: 'Confirmar',
				callback: () => {
					onConfirm();
					this.dismiss(id);
				}
			}
		};

		// Add cancel button functionality
		(toast as any).cancelCallback = () => {
			if (onCancel) onCancel();
			this.dismiss(id);
		};

		this.toasts.push(toast);
	}
}

export const toastStore = new ToastStore();
