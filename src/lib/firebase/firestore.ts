import {
	collection,
	doc,
	getDoc,
	getDocs,
	setDoc,
	updateDoc,
	deleteDoc,
	query,
	where,
	orderBy,
	limit,
	type QueryConstraint
} from 'firebase/firestore';
import { db } from './config';
import type { Workout, Exercise, User, FeedItem, CustomTemplate } from '$lib/types';

// ============================================================================
// User Operations
// ============================================================================

export async function getUserData(uid: string): Promise<User | null> {
	if (!uid) {
		console.error('getUserData called with empty uid');
		return null;
	}

	try {
		const userDoc = await getDoc(doc(db, 'users', uid));

		if (userDoc.exists()) {
			return { ...userDoc.data(), uid } as User;
		}

		console.warn('User document not found for uid:', uid);
		return null;
	} catch (error) {
		console.error('getUserData error for uid:', uid, error);
		return null;
	}
}

export async function updateUserData(uid: string, data: Partial<User>): Promise<void> {
	await setDoc(doc(db, 'users', uid), data, { merge: true });
}

// Alias for profile updates
export const updateUserProfile = updateUserData;

// ============================================================================
// Workout Operations
// ============================================================================

export async function saveWorkout(userId: string, workout: Workout): Promise<void> {
	const workoutRef = doc(db, 'users', userId, 'workouts', workout.id);
	await setDoc(workoutRef, workout);
}

export async function getWorkout(userId: string, workoutId: string): Promise<Workout | null> {
	const workoutDoc = await getDoc(doc(db, 'users', userId, 'workouts', workoutId));
	return workoutDoc.exists() ? (workoutDoc.data() as Workout) : null;
}

export async function getUserWorkouts(
	userId: string,
	limitCount = 20
): Promise<Workout[]> {
	const q = query(
		collection(db, 'users', userId, 'workouts'),
		orderBy('startedAt', 'desc'),
		limit(limitCount)
	);
	const snapshot = await getDocs(q);
	return snapshot.docs.map((doc) => doc.data() as Workout);
}

export async function deleteWorkout(userId: string, workoutId: string): Promise<void> {
	await deleteDoc(doc(db, 'users', userId, 'workouts', workoutId));
}

// ============================================================================
// Exercise Library Operations
// ============================================================================

export async function getExercise(exerciseId: string): Promise<Exercise | null> {
	const exerciseDoc = await getDoc(doc(db, 'exercises', exerciseId));
	return exerciseDoc.exists() ? (exerciseDoc.data() as Exercise) : null;
}

export async function getAllExercises(): Promise<Exercise[]> {
	const snapshot = await getDocs(collection(db, 'exercises'));
	return snapshot.docs.map((doc) => doc.data() as Exercise);
}

export async function getExercisesByMuscleGroup(muscleGroup: string): Promise<Exercise[]> {
	const q = query(
		collection(db, 'exercises'),
		where('muscleGroups', 'array-contains', muscleGroup)
	);
	const snapshot = await getDocs(q);
	return snapshot.docs.map((doc) => doc.data() as Exercise);
}

// ============================================================================
// Social/Feed Operations
// ============================================================================

export async function getUserFeed(userId: string, limitCount = 20): Promise<FeedItem[]> {
	const q = query(
		collection(db, 'users', userId, 'feed'),
		orderBy('createdAt', 'desc'),
		limit(limitCount)
	);
	const snapshot = await getDocs(q);
	return snapshot.docs.map((doc) => doc.data() as FeedItem);
}

export async function createFeedPost(userId: string, feedItem: FeedItem): Promise<void> {
	const feedRef = doc(db, 'users', userId, 'feed', feedItem.id);
	await setDoc(feedRef, feedItem);
}

// ============================================================================
// Social Operations
// ============================================================================

export async function searchUsers(searchTerm: string, limitCount = 10): Promise<User[]> {
	// Search by displayName or nickname (case-insensitive requires client-side filtering)
	const q = query(
		collection(db, 'users'),
		limit(limitCount * 3) // Get more to filter client-side
	);
	const snapshot = await getDocs(q);
	const lowerSearch = searchTerm.toLowerCase();

	return snapshot.docs
		.map((doc) => ({ ...doc.data(), uid: doc.id } as User))
		.filter((user) =>
			user.displayName?.toLowerCase().includes(lowerSearch) ||
			user.nickname?.toLowerCase().includes(lowerSearch)
		)
		.slice(0, limitCount);
}

export async function getUserById(uid: string): Promise<User | null> {
	return getUserData(uid);
}

export async function followUser(currentUserId: string, targetUserId: string): Promise<void> {
	// Validate inputs
	if (!currentUserId || !targetUserId) {
		throw new Error('Invalid user IDs provided');
	}

	// Add to current user's following list
	const currentUserRef = doc(db, 'users', currentUserId);
	const currentUserDoc = await getDoc(currentUserRef);

	if (currentUserDoc.exists()) {
		const userData = currentUserDoc.data();
		// Filter out any undefined/null values and add the new user
		const following = Array.isArray(userData.following)
			? userData.following.filter((id): id is string => typeof id === 'string' && id.length > 0)
			: [];

		if (!following.includes(targetUserId)) {
			await setDoc(currentUserRef, {
				following: [...following, targetUserId]
			}, { merge: true });
		}
	}

	// Add to target user's followers list
	const targetUserRef = doc(db, 'users', targetUserId);
	const targetUserDoc = await getDoc(targetUserRef);

	if (targetUserDoc.exists()) {
		const targetData = targetUserDoc.data();
		// Filter out any undefined/null values and add the new follower
		const followers = Array.isArray(targetData.followers)
			? targetData.followers.filter((id): id is string => typeof id === 'string' && id.length > 0)
			: [];

		if (!followers.includes(currentUserId)) {
			await setDoc(targetUserRef, {
				followers: [...followers, currentUserId]
			}, { merge: true });
		}
	} else {
		// Create followers array for user who doesn't have one yet
		await setDoc(targetUserRef, {
			followers: [currentUserId]
		}, { merge: true });
	}
}

export async function unfollowUser(currentUserId: string, targetUserId: string): Promise<void> {
	// Validate inputs
	if (!currentUserId || !targetUserId) {
		throw new Error('Invalid user IDs provided');
	}

	// Remove from current user's following list
	const currentUserRef = doc(db, 'users', currentUserId);
	const currentUserDoc = await getDoc(currentUserRef);

	if (currentUserDoc.exists()) {
		const userData = currentUserDoc.data();
		// Filter out undefined/null values and the target user
		const following = Array.isArray(userData.following)
			? userData.following.filter((id): id is string => typeof id === 'string' && id.length > 0 && id !== targetUserId)
			: [];

		await setDoc(currentUserRef, { following }, { merge: true });
	}

	// Remove from target user's followers list
	const targetUserRef = doc(db, 'users', targetUserId);
	const targetUserDoc = await getDoc(targetUserRef);

	if (targetUserDoc.exists()) {
		const targetData = targetUserDoc.data();
		// Filter out undefined/null values and the current user
		const followers = Array.isArray(targetData.followers)
			? targetData.followers.filter((id): id is string => typeof id === 'string' && id.length > 0 && id !== currentUserId)
			: [];

		await setDoc(targetUserRef, { followers }, { merge: true });
	}
}

export async function getPublicWorkouts(userId: string, limitCount = 10): Promise<Workout[]> {
	const q = query(
		collection(db, 'users', userId, 'workouts'),
		where('isPublic', '==', true),
		orderBy('startedAt', 'desc'),
		limit(limitCount)
	);
	const snapshot = await getDocs(q);
	return snapshot.docs.map((doc) => doc.data() as Workout);
}

// Extended workout type with user info for feed
export interface WorkoutWithUser extends Workout {
	authorName: string;
	authorPhoto?: string;
	authorNickname?: string;
	likes: string[];
	comments: WorkoutComment[];
}

export interface WorkoutComment {
	id: string;
	authorId: string;
	authorName: string;
	authorPhoto?: string;
	content: string;
	createdAt: { seconds: number };
}

// Cache for user data to reduce reads
const userCache = new Map<string, { user: User; timestamp: number }>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

export async function getCachedUser(uid: string): Promise<User | null> {
	const cached = userCache.get(uid);
	if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
		return cached.user;
	}

	const user = await getUserData(uid);
	if (user) {
		userCache.set(uid, { user, timestamp: Date.now() });
	}
	return user;
}

export async function getFollowingWorkouts(followingIds: string[], limitCount = 20): Promise<WorkoutWithUser[]> {
	if (followingIds.length === 0) return [];

	// Get recent workouts from each followed user
	const allWorkouts: WorkoutWithUser[] = [];

	for (const userId of followingIds.slice(0, 10)) { // Limit to 10 users to stay within quota
		try {
			const workouts = await getPublicWorkouts(userId, 5);
			const user = await getCachedUser(userId);

			for (const workout of workouts) {
				allWorkouts.push({
					...workout,
					authorName: user?.displayName || 'Usuario',
					authorPhoto: user?.photoURL || undefined,
					authorNickname: user?.nickname || undefined,
					likes: (workout as any).likes || [],
					comments: (workout as any).comments || []
				});
			}
		} catch (err) {
			console.error(`Error fetching workouts for user ${userId}:`, err);
		}
	}

	// Sort by date and limit
	return allWorkouts
		.sort((a, b) => {
			const aTime = a.startedAt?.seconds || 0;
			const bTime = b.startedAt?.seconds || 0;
			return bTime - aTime;
		})
		.slice(0, limitCount);
}

// ============================================================================
// Like/Comment Operations
// ============================================================================

export async function likeWorkout(workoutOwnerId: string, workoutId: string, likerId: string): Promise<void> {
	const workoutRef = doc(db, 'users', workoutOwnerId, 'workouts', workoutId);
	const workoutDoc = await getDoc(workoutRef);

	if (workoutDoc.exists()) {
		const workout = workoutDoc.data();
		const likes = workout.likes || [];

		if (!likes.includes(likerId)) {
			await setDoc(workoutRef, {
				likes: [...likes, likerId]
			}, { merge: true });
		}
	}
}

export async function unlikeWorkout(workoutOwnerId: string, workoutId: string, likerId: string): Promise<void> {
	const workoutRef = doc(db, 'users', workoutOwnerId, 'workouts', workoutId);
	const workoutDoc = await getDoc(workoutRef);

	if (workoutDoc.exists()) {
		const workout = workoutDoc.data();
		const likes = (workout.likes || []).filter((id: string) => id !== likerId);

		await setDoc(workoutRef, { likes }, { merge: true });
	}
}

export async function addCommentToWorkout(
	workoutOwnerId: string,
	workoutId: string,
	comment: WorkoutComment
): Promise<void> {
	const workoutRef = doc(db, 'users', workoutOwnerId, 'workouts', workoutId);
	const workoutDoc = await getDoc(workoutRef);

	if (workoutDoc.exists()) {
		const workout = workoutDoc.data();
		const comments = workout.comments || [];

		await setDoc(workoutRef, {
			comments: [...comments, comment]
		}, { merge: true });
	}
}

export async function deleteComment(
	workoutOwnerId: string,
	workoutId: string,
	commentId: string
): Promise<void> {
	const workoutRef = doc(db, 'users', workoutOwnerId, 'workouts', workoutId);
	const workoutDoc = await getDoc(workoutRef);

	if (workoutDoc.exists()) {
		const workout = workoutDoc.data();
		const comments = (workout.comments || []).filter((c: WorkoutComment) => c.id !== commentId);

		await setDoc(workoutRef, { comments }, { merge: true });
	}
}

// ============================================================================
// Custom Template Operations
// ============================================================================

export async function saveCustomTemplate(userId: string, template: CustomTemplate): Promise<void> {
	const templateRef = doc(db, 'users', userId, 'templates', template.id);
	await setDoc(templateRef, template);
}

export async function getUserTemplates(userId: string): Promise<CustomTemplate[]> {
	const q = query(
		collection(db, 'users', userId, 'templates'),
		orderBy('updatedAt', 'desc')
	);
	const snapshot = await getDocs(q);
	return snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id } as CustomTemplate));
}

export async function getTemplate(userId: string, templateId: string): Promise<CustomTemplate | null> {
	const templateDoc = await getDoc(doc(db, 'users', userId, 'templates', templateId));
	return templateDoc.exists() ? ({ ...templateDoc.data(), id: templateDoc.id } as CustomTemplate) : null;
}

export async function deleteTemplate(userId: string, templateId: string): Promise<void> {
	await deleteDoc(doc(db, 'users', userId, 'templates', templateId));
}

// ============================================================================
// Previous Workout Data for Progressive Overload
// ============================================================================

/**
 * Get the most recent workout sets for a specific exercise
 * Used to show previous values as placeholders for progressive overload
 */
export async function getPreviousExerciseSets(
	userId: string,
	exerciseId: string
): Promise<{ weight?: number; reps?: number; rpe?: number }[]> {
	try {
		// Get recent workouts
		const q = query(
			collection(db, 'users', userId, 'workouts'),
			orderBy('startedAt', 'desc'),
			limit(10)
		);
		const snapshot = await getDocs(q);

		// Find the most recent workout containing this exercise
		for (const doc of snapshot.docs) {
			const workout = doc.data() as Workout;
			const exercise = workout.exercises?.find(ex => ex.exerciseId === exerciseId);

			if (exercise && exercise.sets?.length > 0) {
				// Return the sets from this exercise
				return exercise.sets.map(set => ({
					weight: set.weight,
					reps: set.reps,
					rpe: set.rpe
				}));
			}
		}

		return [];
	} catch (error) {
		console.error('Error getting previous exercise sets:', error);
		return [];
	}
}

// ============================================================================
// Chat/Messaging Operations
// ============================================================================

import type { Chat, ChatMessage } from '$lib/types';
import { serverTimestamp } from 'firebase/firestore';

/**
 * Get or create a chat between two users
 */
export async function getOrCreateChat(
	currentUserId: string,
	otherUserId: string,
	currentUserName: string,
	currentUserPhoto: string | null,
	otherUserName: string,
	otherUserPhoto: string | null
): Promise<Chat> {
	// Check if chat already exists
	const existingChat = await findChatBetweenUsers(currentUserId, otherUserId);
	if (existingChat) {
		return existingChat;
	}

	// Create new chat
	const chatId = [currentUserId, otherUserId].sort().join('_');
	const chatData: Omit<Chat, 'createdAt' | 'lastMessageAt'> & { createdAt: ReturnType<typeof serverTimestamp>; lastMessageAt: ReturnType<typeof serverTimestamp> } = {
		id: chatId,
		participants: [currentUserId, otherUserId],
		participantNames: {
			[currentUserId]: currentUserName,
			[otherUserId]: otherUserName
		},
		participantPhotos: {
			[currentUserId]: currentUserPhoto,
			[otherUserId]: otherUserPhoto
		},
		createdAt: serverTimestamp(),
		lastMessageAt: serverTimestamp() // Set initial value so chat appears in list
	};

	await setDoc(doc(db, 'chats', chatId), chatData);

	const now = { seconds: Math.floor(Date.now() / 1000), nanoseconds: 0 };
	return {
		...chatData,
		createdAt: now,
		lastMessageAt: now
	} as Chat;
}

/**
 * Find existing chat between two users
 */
export async function findChatBetweenUsers(userId1: string, userId2: string): Promise<Chat | null> {
	const chatId = [userId1, userId2].sort().join('_');
	const chatDoc = await getDoc(doc(db, 'chats', chatId));
	return chatDoc.exists() ? (chatDoc.data() as Chat) : null;
}

/**
 * Get all chats for a user
 */
export async function getUserChats(userId: string): Promise<Chat[]> {
	try {
		// Try query with ordering by lastMessageAt
		const q = query(
			collection(db, 'chats'),
			where('participants', 'array-contains', userId),
			orderBy('lastMessageAt', 'desc')
		);
		const snapshot = await getDocs(q);
		console.log('getUserChats found:', snapshot.docs.length, 'chats for user:', userId);
		return snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Chat));
	} catch (error) {
		console.error('getUserChats error with orderBy, trying fallback:', error);
		// Fallback: query without ordering (may need index)
		try {
			const fallbackQuery = query(
				collection(db, 'chats'),
				where('participants', 'array-contains', userId)
			);
			const fallbackSnapshot = await getDocs(fallbackQuery);
			console.log('getUserChats fallback found:', fallbackSnapshot.docs.length, 'chats');
			// Sort client-side
			const chats = fallbackSnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Chat));
			return chats.sort((a, b) => {
				const aTime = a.lastMessageAt?.seconds || a.createdAt?.seconds || 0;
				const bTime = b.lastMessageAt?.seconds || b.createdAt?.seconds || 0;
				return bTime - aTime;
			});
		} catch (fallbackError) {
			console.error('getUserChats fallback also failed:', fallbackError);
			return [];
		}
	}
}

/**
 * Get messages for a chat
 */
export async function getChatMessages(chatId: string, limitCount = 50): Promise<ChatMessage[]> {
	const q = query(
		collection(db, 'chats', chatId, 'messages'),
		orderBy('createdAt', 'desc'),
		limit(limitCount)
	);
	const snapshot = await getDocs(q);
	return snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as ChatMessage)).reverse();
}

/**
 * Send a message in a chat
 */
export async function sendMessage(
	chatId: string,
	senderId: string,
	senderName: string,
	senderPhoto: string | null,
	content: string
): Promise<ChatMessage> {
	const messageId = `${Date.now()}_${senderId}`;
	const messageData: Omit<ChatMessage, 'createdAt'> & { createdAt: ReturnType<typeof serverTimestamp> } = {
		id: messageId,
		chatId,
		senderId,
		senderName,
		senderPhoto,
		content: content.trim(),
		createdAt: serverTimestamp(),
		read: false
	};

	// Add message to messages subcollection
	await setDoc(doc(db, 'chats', chatId, 'messages', messageId), messageData);

	// Update chat's last message
	await setDoc(doc(db, 'chats', chatId), {
		lastMessage: content.trim(),
		lastMessageSenderId: senderId,
		lastMessageAt: serverTimestamp()
	}, { merge: true });

	return {
		...messageData,
		createdAt: { seconds: Math.floor(Date.now() / 1000), nanoseconds: 0 }
	} as ChatMessage;
}

/**
 * Mark messages as read
 */
export async function markMessagesAsRead(chatId: string, readerId: string): Promise<void> {
	const q = query(
		collection(db, 'chats', chatId, 'messages'),
		where('senderId', '!=', readerId),
		where('read', '==', false)
	);
	const snapshot = await getDocs(q);

	const batch = snapshot.docs.map(doc =>
		setDoc(doc.ref, { read: true }, { merge: true })
	);

	await Promise.all(batch);
}

// ============================================================================
// Account Deletion Operations
// ============================================================================

/**
 * Delete a subcollection completely
 */
async function deleteSubcollection(parentPath: string, subcollectionName: string): Promise<number> {
	const subcollectionRef = collection(db, parentPath, subcollectionName);
	const snapshot = await getDocs(subcollectionRef);

	let deletedCount = 0;
	for (const docSnapshot of snapshot.docs) {
		await deleteDoc(docSnapshot.ref);
		deletedCount++;
	}

	return deletedCount;
}

/**
 * Remove user from all followers/following lists
 */
async function cleanupSocialConnections(userId: string): Promise<void> {
	// Get the user's followers and following lists
	const userData = await getUserData(userId);
	if (!userData) return;

	const followers = userData.followers || [];
	const following = userData.following || [];

	// Remove from each follower's "following" list
	for (const followerId of followers) {
		try {
			const followerRef = doc(db, 'users', followerId);
			const followerDoc = await getDoc(followerRef);
			if (followerDoc.exists()) {
				const followerData = followerDoc.data();
				const updatedFollowing = (followerData.following || []).filter((id: string) => id !== userId);
				await setDoc(followerRef, { following: updatedFollowing }, { merge: true });
			}
		} catch (err) {
			console.error(`Error removing from follower ${followerId}'s following list:`, err);
		}
	}

	// Remove from each followed user's "followers" list
	for (const followedId of following) {
		try {
			const followedRef = doc(db, 'users', followedId);
			const followedDoc = await getDoc(followedRef);
			if (followedDoc.exists()) {
				const followedData = followedDoc.data();
				const updatedFollowers = (followedData.followers || []).filter((id: string) => id !== userId);
				await setDoc(followedRef, { followers: updatedFollowers }, { merge: true });
			}
		} catch (err) {
			console.error(`Error removing from followed user ${followedId}'s followers list:`, err);
		}
	}
}

/**
 * Delete all chats where user is a participant
 */
async function deleteUserChats(userId: string): Promise<number> {
	try {
		const q = query(
			collection(db, 'chats'),
			where('participants', 'array-contains', userId)
		);
		const snapshot = await getDocs(q);

		let deletedCount = 0;
		for (const chatDoc of snapshot.docs) {
			// Delete all messages in the chat first
			await deleteSubcollection(`chats/${chatDoc.id}`, 'messages');
			// Delete the chat document
			await deleteDoc(chatDoc.ref);
			deletedCount++;
		}

		return deletedCount;
	} catch (err) {
		console.error('Error deleting user chats:', err);
		return 0;
	}
}

/**
 * Completely delete all user data from Firestore
 * Returns a summary of what was deleted
 */
export async function deleteUserDataCompletely(userId: string): Promise<{
	success: boolean;
	deletedWorkouts: number;
	deletedTemplates: number;
	deletedFeedItems: number;
	deletedChats: number;
	error?: string;
}> {
	const result = {
		success: false,
		deletedWorkouts: 0,
		deletedTemplates: 0,
		deletedFeedItems: 0,
		deletedChats: 0
	};

	try {
		// 1. Delete all workouts
		result.deletedWorkouts = await deleteSubcollection(`users/${userId}`, 'workouts');
		console.log(`Deleted ${result.deletedWorkouts} workouts`);

		// 2. Delete all templates
		result.deletedTemplates = await deleteSubcollection(`users/${userId}`, 'templates');
		console.log(`Deleted ${result.deletedTemplates} templates`);

		// 3. Delete all feed items
		result.deletedFeedItems = await deleteSubcollection(`users/${userId}`, 'feed');
		console.log(`Deleted ${result.deletedFeedItems} feed items`);

		// 4. Delete all chats where user participates
		result.deletedChats = await deleteUserChats(userId);
		console.log(`Deleted ${result.deletedChats} chats`);

		// 5. Clean up social connections (remove from other users' followers/following)
		await cleanupSocialConnections(userId);
		console.log('Cleaned up social connections');

		// 6. Delete the user document itself
		await deleteDoc(doc(db, 'users', userId));
		console.log('Deleted user document');

		result.success = true;
		return result;
	} catch (error) {
		console.error('Error deleting user data:', error);
		return {
			...result,
			success: false,
			error: error instanceof Error ? error.message : 'Unknown error'
		};
	}
}
