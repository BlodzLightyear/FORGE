import { initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, setPersistence, browserLocalPersistence, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore, enableIndexedDbPersistence } from 'firebase/firestore';
import { getStorage, type FirebaseStorage } from 'firebase/storage';
import { env } from '$env/dynamic/public';

// Firebase configuration using environment variables
const firebaseConfig = {
	apiKey: env.PUBLIC_FIREBASE_API_KEY || '',
	authDomain: env.PUBLIC_FIREBASE_AUTH_DOMAIN || '',
	projectId: env.PUBLIC_FIREBASE_PROJECT_ID || '',
	storageBucket: env.PUBLIC_FIREBASE_STORAGE_BUCKET || '',
	messagingSenderId: env.PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '',
	appId: env.PUBLIC_FIREBASE_APP_ID || ''
};

// Initialize Firebase
let app: FirebaseApp;
let auth: Auth;
let db: Firestore;
let storage: FirebaseStorage;

// Only initialize on client side
if (typeof window !== 'undefined') {
	app = initializeApp(firebaseConfig);
	auth = getAuth(app);
	db = getFirestore(app);
	storage = getStorage(app);

	// Set auth persistence to LOCAL (persists even after browser closes)
	setPersistence(auth, browserLocalPersistence).catch((err) => {
		console.warn('Auth persistence error:', err);
	});

	// Enable offline persistence for Firestore
	enableIndexedDbPersistence(db).catch((err) => {
		if (err.code === 'failed-precondition') {
			console.warn('Firestore persistence failed: Multiple tabs open');
		} else if (err.code === 'unimplemented') {
			console.warn('Firestore persistence not available in this browser');
		}
	});
}

export { app, auth, db, storage };
