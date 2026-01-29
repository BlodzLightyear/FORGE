import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import { auth } from '$lib/firebase/config';
import { getUserData } from '$lib/firebase/firestore';
import type { User } from '$lib/types';

// ============================================================================
// Auth Store using Svelte 5 Runes
// ============================================================================

class AuthStore {
	currentUser = $state<FirebaseUser | null>(null);
	userData = $state<User | null>(null);
	loading = $state(true);
	error = $state<string | null>(null);

	// Derived states
	isAuthenticated = $derived(this.currentUser !== null);
	uid = $derived(this.currentUser?.uid || null);

	constructor() {
		// Initialize auth state listener
		if (typeof window !== 'undefined') {
			onAuthStateChanged(auth, async (user) => {
				this.currentUser = user;
				this.loading = false;

				if (user) {
					try {
						// Fetch user data from Firestore
						const data = await getUserData(user.uid);
						this.userData = data;
					} catch (err) {
						console.error('Error fetching user data:', err);
						this.error = 'Error al cargar los datos del usuario';
					}
				} else {
					this.userData = null;
				}
			});
		}
	}

	setError(message: string | null) {
		this.error = message;
	}

	clearError() {
		this.error = null;
	}

	async refreshUserData() {
		if (this.currentUser) {
			try {
				const data = await getUserData(this.currentUser.uid);
				this.userData = data;
			} catch (err) {
				console.error('Error refreshing user data:', err);
			}
		}
	}

	updateLocalUserData(updates: Partial<User>) {
		if (this.userData) {
			this.userData = { ...this.userData, ...updates };
		}
	}
}

// Export singleton instance
export const authStore = new AuthStore();
