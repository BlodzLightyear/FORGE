import {
	createUserWithEmailAndPassword,
	signInWithEmailAndPassword,
	signInWithPopup,
	signInWithCredential,
	GoogleAuthProvider,
	signOut as firebaseSignOut,
	updateProfile,
	deleteUser,
	reauthenticateWithCredential,
	reauthenticateWithPopup,
	EmailAuthProvider,
	type User as FirebaseUser
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './config';
import type { User } from '$lib/types';
import { deleteUserDataCompletely } from './firestore';
import { deleteAllUserFiles } from './storage';
import { db as dexieDb } from '$lib/db/dexie';
import { Capacitor } from '@capacitor/core';
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';

// ============================================================================
// Authentication Functions
// ============================================================================

/**
 * Register new user with email and password
 */
export async function registerWithEmail(
	email: string,
	password: string,
	displayName: string
): Promise<FirebaseUser> {
	const userCredential = await createUserWithEmailAndPassword(auth, email, password);
	const user = userCredential.user;

	// Update profile with display name
	await updateProfile(user, { displayName });

	// Create user document in Firestore
	await createUserDocument(user, displayName);

	return user;
}

/**
 * Sign in with email and password
 */
export async function signInWithEmail(email: string, password: string): Promise<FirebaseUser> {
	const userCredential = await signInWithEmailAndPassword(auth, email, password);
	return userCredential.user;
}

/**
 * Sign in with Google OAuth
 * Uses native authentication on Android/iOS, popup on web
 */
export async function signInWithGoogle(): Promise<FirebaseUser> {
	let user: FirebaseUser;

	if (Capacitor.isNativePlatform()) {
		// Native platform (Android/iOS): Use Capacitor Firebase Authentication plugin
		const result = await FirebaseAuthentication.signInWithGoogle();

		// Get the ID token from the native sign-in
		const idToken = result.credential?.idToken;
		if (!idToken) {
			throw new Error('No se pudo obtener el token de Google');
		}

		// Create Firebase credential and sign in to Firebase Auth
		const credential = GoogleAuthProvider.credential(idToken);
		const userCredential = await signInWithCredential(auth, credential);
		user = userCredential.user;
	} else {
		// Web platform: Use popup authentication
		const provider = new GoogleAuthProvider();
		const userCredential = await signInWithPopup(auth, provider);
		user = userCredential.user;
	}

	// Check if user document exists, create if not
	const userDoc = await getDoc(doc(db, 'users', user.uid));
	if (!userDoc.exists()) {
		await createUserDocument(user, user.displayName || 'Usuario');
	}

	return user;
}

/**
 * Sign out current user
 * Signs out from both Firebase Auth and native plugin (if on native platform)
 */
export async function signOut(): Promise<void> {
	if (Capacitor.isNativePlatform()) {
		await FirebaseAuthentication.signOut();
	}
	await firebaseSignOut(auth);
}

/**
 * Create user document in Firestore with default settings
 */
async function createUserDocument(user: FirebaseUser, displayName: string): Promise<void> {
	const userData: Omit<User, 'createdAt'> & { createdAt: ReturnType<typeof serverTimestamp> } = {
		uid: user.uid,
		email: user.email || '',
		displayName,
		photoURL: user.photoURL || null,
		onboardingCompleted: false,
		createdAt: serverTimestamp(),
		settings: {
			weightUnit: 'kg',
			theme: 'dark',
			restTimerDefault: 180 // 180 seconds as per user preference
		},
		stats: {
			totalWorkouts: 0,
			currentStreak: 0,
			longestStreak: 0
		},
		following: [],
		followers: []
	};

	await setDoc(doc(db, 'users', user.uid), userData);
}

/**
 * Get current authenticated user
 */
export function getCurrentUser(): FirebaseUser | null {
	return auth.currentUser;
}

// ============================================================================
// Account Deletion
// ============================================================================

export interface DeleteAccountResult {
	success: boolean;
	error?: string;
	details?: {
		firestoreDeleted: boolean;
		storageDeleted: boolean;
		authDeleted: boolean;
		localDataCleared: boolean;
	};
}

/**
 * Reauthenticate user with email/password
 */
export async function reauthenticateWithPassword(password: string): Promise<void> {
	const user = auth.currentUser;
	if (!user || !user.email) {
		throw new Error('No authenticated user found');
	}

	const credential = EmailAuthProvider.credential(user.email, password);
	await reauthenticateWithCredential(user, credential);
}

/**
 * Reauthenticate user with Google (for Google sign-in users)
 * Uses native authentication on Android/iOS, popup on web
 */
export async function reauthenticateWithGoogleProvider(): Promise<void> {
	const user = auth.currentUser;
	if (!user) {
		throw new Error('No authenticated user found');
	}

	if (Capacitor.isNativePlatform()) {
		// Native platform: Use Capacitor Firebase Authentication plugin
		const result = await FirebaseAuthentication.signInWithGoogle();

		const idToken = result.credential?.idToken;
		if (!idToken) {
			throw new Error('No se pudo obtener el token de Google');
		}

		const credential = GoogleAuthProvider.credential(idToken);
		await reauthenticateWithCredential(user, credential);
	} else {
		// Web platform: Use popup authentication
		const provider = new GoogleAuthProvider();
		await reauthenticateWithPopup(user, provider);
	}
}

/**
 * Check if user signed in with Google
 */
export function isGoogleUser(): boolean {
	const user = auth.currentUser;
	if (!user) return false;

	return user.providerData.some(provider => provider.providerId === 'google.com');
}

/**
 * Completely delete user account and all associated data
 * Requires reauthentication before calling this function
 */
export async function deleteUserAccountCompletely(): Promise<DeleteAccountResult> {
	const user = auth.currentUser;
	if (!user) {
		return {
			success: false,
			error: 'No authenticated user found'
		};
	}

	const userId = user.uid;
	const result: DeleteAccountResult = {
		success: false,
		details: {
			firestoreDeleted: false,
			storageDeleted: false,
			authDeleted: false,
			localDataCleared: false
		}
	};

	try {
		// 1. Delete Storage files FIRST (needs storagePaths from user document)
		console.log('Deleting Storage files...');
		const storageResult = await deleteAllUserFiles(userId);
		result.details!.storageDeleted = storageResult.success;
		if (!storageResult.success) {
			console.warn('Storage deletion incomplete:', storageResult.error);
		}

		// 2. Delete all Firestore data (after storage, since we need storagePaths)
		console.log('Deleting Firestore data...');
		const firestoreResult = await deleteUserDataCompletely(userId);
		result.details!.firestoreDeleted = firestoreResult.success;
		if (!firestoreResult.success) {
			console.warn('Firestore deletion incomplete:', firestoreResult.error);
		}

		// 3. Clear local Dexie database
		console.log('Clearing local data...');
		try {
			await dexieDb.workouts.clear();
			await dexieDb.exercises.clear();
			await dexieDb.pendingSync.clear();
			result.details!.localDataCleared = true;
		} catch (localErr) {
			console.warn('Local data clear incomplete:', localErr);
		}

		// 4. Delete Firebase Auth account (must be last)
		console.log('Deleting Firebase Auth account...');
		await deleteUser(user);
		result.details!.authDeleted = true;

		result.success = true;
		console.log('Account deletion completed successfully');
		return result;
	} catch (error) {
		console.error('Error during account deletion:', error);
		return {
			...result,
			success: false,
			error: error instanceof Error ? error.message : 'Unknown error during account deletion'
		};
	}
}
