import {
	ref,
	uploadBytes,
	getDownloadURL,
	deleteObject,
	type UploadMetadata
} from 'firebase/storage';
import { storage } from './config';
import { doc, setDoc, getDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { db } from './config';

// ============================================================================
// Firebase Storage Operations
// ============================================================================

/**
 * Track a file path in user's Firestore document for later deletion
 */
async function trackFilePath(userId: string, filePath: string): Promise<void> {
	try {
		const userRef = doc(db, 'users', userId);
		await setDoc(userRef, {
			storagePaths: arrayUnion(filePath)
		}, { merge: true });
	} catch (err) {
		console.warn('Failed to track file path:', err);
	}
}

/**
 * Remove a tracked file path from user's Firestore document
 */
async function untrackFilePath(userId: string, filePath: string): Promise<void> {
	try {
		const userRef = doc(db, 'users', userId);
		await setDoc(userRef, {
			storagePaths: arrayRemove(filePath)
		}, { merge: true });
	} catch (err) {
		console.warn('Failed to untrack file path:', err);
	}
}

/**
 * Upload user profile photo
 */
export async function uploadProfilePhoto(userId: string, file: File): Promise<string> {
	const filePath = `users/${userId}/profile/${file.name}`;
	const storageRef = ref(storage, filePath);
	const metadata: UploadMetadata = {
		contentType: file.type
	};

	await uploadBytes(storageRef, file, metadata);
	const downloadURL = await getDownloadURL(storageRef);

	// Track the file path for later deletion
	await trackFilePath(userId, filePath);

	return downloadURL;
}

/**
 * Upload workout progress photo
 */
export async function uploadProgressPhoto(
	userId: string,
	workoutId: string,
	file: File
): Promise<string> {
	const timestamp = Date.now();
	const filePath = `users/${userId}/progress/${workoutId}/${timestamp}-${file.name}`;
	const storageRef = ref(storage, filePath);
	const metadata: UploadMetadata = {
		contentType: file.type,
		customMetadata: {
			workoutId,
			uploadedAt: new Date().toISOString()
		}
	};

	await uploadBytes(storageRef, file, metadata);
	const downloadURL = await getDownloadURL(storageRef);

	// Track the file path for later deletion
	await trackFilePath(userId, filePath);

	return downloadURL;
}

/**
 * Delete file from storage and untrack it
 */
export async function deleteFile(filePath: string, userId?: string): Promise<void> {
	const storageRef = ref(storage, filePath);
	await deleteObject(storageRef);

	// Untrack the file if userId is provided
	if (userId) {
		await untrackFilePath(userId, filePath);
	}
}

/**
 * Get tracked file paths for a user from Firestore
 */
async function getTrackedFilePaths(userId: string): Promise<string[]> {
	try {
		const userRef = doc(db, 'users', userId);
		const userDoc = await getDoc(userRef);

		if (userDoc.exists()) {
			const data = userDoc.data();
			return data.storagePaths || [];
		}
		return [];
	} catch (err) {
		console.warn('Failed to get tracked file paths:', err);
		return [];
	}
}

/**
 * Delete all files for a user from Firebase Storage
 * Uses tracked file paths from Firestore - no CORS issues!
 */
export async function deleteAllUserFiles(userId: string): Promise<{
	success: boolean;
	deletedCount: number;
	error?: string;
}> {
	let deletedCount = 0;

	try {
		// Get tracked file paths from user's Firestore document
		const trackedPaths = await getTrackedFilePaths(userId);
		console.log(`Found ${trackedPaths.length} tracked files for user ${userId}`);

		// Delete each tracked file
		for (const filePath of trackedPaths) {
			try {
				await deleteObject(ref(storage, filePath));
				deletedCount++;
				console.log(`Deleted: ${filePath}`);
			} catch (err) {
				// File might not exist, continue
				console.warn(`Failed to delete ${filePath}:`, err);
			}
		}

		console.log(`Deleted ${deletedCount} files for user ${userId}`);

		return {
			success: true,
			deletedCount
		};
	} catch (error) {
		console.error('Error deleting user files:', error);
		return {
			success: false,
			deletedCount,
			error: error instanceof Error ? error.message : 'Unknown error'
		};
	}
}
