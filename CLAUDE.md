# CLAUDE.md - GymRat Tracker Project

## Project Overview

Building "GymRat" - a gym tracker app for fitness enthusiasts with workout logging, social features, exercise library with media, and robust offline support. **ALL technologies must be 100% FREE** (free tiers or open source).

## Technology Stack (MANDATORY - Do not deviate)

### Frontend
- **SvelteKit 2** with **Svelte 5** (Runes syntax - $state, $derived, $effect)
- **TypeScript** strict mode enabled
- **Tailwind CSS 4** + **DaisyUI** for components
- **@vite-pwa/sveltekit** for PWA capabilities

### Mobile
- **Capacitor 6** for iOS/Android native wrapper
- **@capacitor/camera** for progress photos
- **@capacitor/network** for offline detection
- **@capacitor/preferences** for local settings

### Backend (Firebase FREE tier)
- **Firebase Auth** (50K MAUs free)
- **Firestore** (1GB storage, 50K reads/day free)
- **Firebase Storage** (5GB free) for user photos
- **Firebase Cloud Messaging** (unlimited free push)
- Use **Firebase v10+ modular SDK** (tree-shakeable)

### Media Storage
- **Cloudflare R2** (10GB, unlimited egress) for exercise videos/GIFs
- **ImageKit** (20GB/mo bandwidth) for image transformations

### Hosting
- **Cloudflare Pages** (unlimited bandwidth)
- Use `@sveltejs/adapter-cloudflare` for deployment

### Offline Architecture
- **Dexie.js** for IndexedDB wrapper (local workout storage)
- **Workbox** via vite-pwa for service worker caching
- Firestore **enableIndexedDbPersistence()** for native offline sync

## Project Structure

```
gymrat/
├── src/
│   ├── lib/
│   │   ├── components/
│   │   │   ├── workout/          # Workout logging components
│   │   │   ├── exercise/         # Exercise library components
│   │   │   ├── social/           # Social features components
│   │   │   └── ui/               # Reusable UI components
│   │   ├── stores/
│   │   │   ├── auth.svelte.ts    # Auth state (Svelte 5 runes)
│   │   │   ├── workout.svelte.ts # Current workout state
│   │   │   └── offline.svelte.ts # Offline queue state
│   │   ├── firebase/
│   │   │   ├── config.ts         # Firebase initialization
│   │   │   ├── auth.ts           # Auth functions
│   │   │   ├── firestore.ts      # Firestore operations
│   │   │   └── storage.ts        # Firebase Storage operations
│   │   ├── db/
│   │   │   └── dexie.ts          # Local IndexedDB schema
│   │   ├── services/
│   │   │   ├── sync.ts           # Offline sync logic
│   │   │   └── media.ts          # R2/ImageKit integration
│   │   └── utils/
│   │       └── helpers.ts
│   ├── routes/
│   │   ├── +layout.svelte        # App shell with bottom nav
│   │   ├── +page.svelte          # Dashboard/Home
│   │   ├── workout/
│   │   │   ├── +page.svelte      # Active workout
│   │   │   ├── new/+page.svelte  # Start new workout
│   │   │   └── [id]/+page.svelte # Workout detail/history
│   │   ├── exercises/
│   │   │   ├── +page.svelte      # Exercise library
│   │   │   └── [id]/+page.svelte # Exercise detail with video
│   │   ├── social/
│   │   │   ├── +page.svelte      # Activity feed
│   │   │   └── profile/[id]/     # User profiles
│   │   ├── progress/
│   │   │   └── +page.svelte      # Charts and stats
│   │   └── auth/
│   │       ├── login/+page.svelte
│   │       └── register/+page.svelte
│   ├── app.html
│   ├── app.css                   # Tailwind imports
│   └── service-worker.ts         # Custom SW additions
├── static/
│   ├── manifest.json
│   └── icons/
├── capacitor/
│   ├── android/
│   └── ios/
├── svelte.config.js
├── vite.config.ts
├── tailwind.config.js
├── capacitor.config.ts
└── firebase.json
```

## Data Model (Firestore)

```typescript
// Collection: users/{uid}
interface User {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  createdAt: Timestamp;
  settings: {
    weightUnit: 'kg' | 'lb';
    theme: 'light' | 'dark' | 'system';
    restTimerDefault: number; // seconds
  };
  stats: {
    totalWorkouts: number;
    currentStreak: number;
    longestStreak: number;
  };
  following: string[]; // user UIDs
  followers: string[]; // user UIDs
}

// Collection: users/{uid}/workouts/{workoutId}
interface Workout {
  id: string;
  userId: string;
  name: string;
  startedAt: Timestamp;
  completedAt?: Timestamp;
  duration?: number; // seconds
  exercises: WorkoutExercise[];
  notes?: string;
  isPublic: boolean;
  synced: boolean; // for offline tracking
}

interface WorkoutExercise {
  exerciseId: string;
  exerciseName: string;
  sets: ExerciseSet[];
  notes?: string;
}

interface ExerciseSet {
  setNumber: number;
  reps?: number;
  weight?: number;
  duration?: number; // for timed exercises
  restTime?: number;
  completed: boolean;
  rpe?: number; // Rate of Perceived Exertion 1-10
}

// Collection: exercises/{exerciseId} (global, read-only for users)
interface Exercise {
  id: string;
  name: string;
  description: string;
  instructions: string[];
  muscleGroups: MuscleGroup[];
  equipment: Equipment[];
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  mediaUrls: {
    thumbnail: string;      // ImageKit URL
    video?: string;         // Cloudflare R2 URL
    gif?: string;           // Cloudflare R2 URL
  };
  tips: string[];
}

type MuscleGroup = 'chest' | 'back' | 'shoulders' | 'biceps' | 'triceps' | 
                   'forearms' | 'core' | 'quads' | 'hamstrings' | 'glutes' | 'calves';

type Equipment = 'barbell' | 'dumbbell' | 'cable' | 'machine' | 
                 'bodyweight' | 'kettlebell' | 'bands' | 'other';

// Collection: users/{uid}/feed/{postId} (fan-out for activity feed)
interface FeedItem {
  id: string;
  type: 'workout_completed' | 'personal_record' | 'streak_milestone';
  authorId: string;
  authorName: string;
  authorPhoto?: string;
  workoutId?: string;
  content: string;
  createdAt: Timestamp;
  likes: string[]; // user UIDs
  comments: Comment[];
}
```

## Local Database Schema (Dexie.js)

```typescript
// src/lib/db/dexie.ts
import Dexie, { type Table } from 'dexie';

interface LocalWorkout {
  id?: number;
  firestoreId?: string;
  data: Workout;
  synced: boolean;
  lastModified: number;
}

interface LocalExercise {
  id: string;
  data: Exercise;
  cachedAt: number;
}

interface PendingSync {
  id?: number;
  type: 'create' | 'update' | 'delete';
  collection: string;
  docId: string;
  data: any;
  timestamp: number;
  retries: number;
}

class GymRatDB extends Dexie {
  workouts!: Table<LocalWorkout>;
  exercises!: Table<LocalExercise>;
  pendingSync!: Table<PendingSync>;

  constructor() {
    super('GymRatDB');
    this.version(1).stores({
      workouts: '++id, firestoreId, synced, lastModified',
      exercises: 'id, cachedAt',
      pendingSync: '++id, type, collection, timestamp'
    });
  }
}

export const db = new GymRatDB();
```

## Code Conventions

### Svelte 5 Runes (MANDATORY)
```svelte
<script lang="ts">
  // ✅ CORRECT - Svelte 5 Runes
  let count = $state(0);
  let doubled = $derived(count * 2);
  
  $effect(() => {
    console.log('Count changed:', count);
  });
  
  // ❌ WRONG - Old Svelte 4 syntax
  // let count = 0;
  // $: doubled = count * 2;
</script>

<!-- ✅ CORRECT - Svelte 5 event handlers -->
<button onclick={() => count++}>Click</button>

<!-- ❌ WRONG - Old syntax -->
<!-- <button on:click={() => count++}>Click</button> -->
```

### Firebase Modular SDK (MANDATORY)
```typescript
// ✅ CORRECT - Modular imports (tree-shakeable)
import { getFirestore, collection, doc, getDoc, setDoc } from 'firebase/firestore';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';

// ❌ WRONG - Compat/namespaced imports
// import firebase from 'firebase/app';
// firebase.firestore().collection(...)
```

### Offline-First Pattern
```typescript
// Always write to local first, then sync
async function saveWorkout(workout: Workout) {
  // 1. Save to local IndexedDB immediately
  await db.workouts.add({
    data: workout,
    synced: false,
    lastModified: Date.now()
  });
  
  // 2. Queue for sync when online
  await db.pendingSync.add({
    type: 'create',
    collection: 'workouts',
    docId: workout.id,
    data: workout,
    timestamp: Date.now(),
    retries: 0
  });
  
  // 3. Attempt sync if online
  if (navigator.onLine) {
    await syncPendingChanges();
  }
}
```

### Component Naming
- Components: PascalCase (`WorkoutCard.svelte`)
- Files: kebab-case for routes (`+page.svelte`)
- Stores: camelCase with `.svelte.ts` extension

### Error Handling
```typescript
// Always handle offline scenarios gracefully
try {
  const data = await fetchFromFirestore();
} catch (error) {
  if (!navigator.onLine) {
    // Fallback to local data
    const localData = await db.workouts.toArray();
    return localData;
  }
  throw error;
}
```

## Key Features to Implement

### Phase 1: Core (MVP)
1. **Authentication**
   - Email/password signup and login
   - Google OAuth
   - Persistent session with Capacitor Preferences
   
2. **Workout Logging**
   - Start/end workout with timer
   - Add exercises from library
   - Log sets: reps, weight, RPE
   - Rest timer between sets
   - Save workout to history
   
3. **Exercise Library**
   - Browse by muscle group
   - Search functionality
   - Exercise detail with video/GIF
   - Cache media for offline

4. **Offline Mode**
   - Full workout logging offline
   - Queue syncs for when online
   - Visual indicator of sync status

### Phase 2: Social
5. **User Profiles**
   - View workout history
   - Follow/unfollow users
   - Privacy settings (public/private)

6. **Activity Feed**
   - See followed users' workouts
   - Like and comment
   - Share personal records

### Phase 3: Analytics
7. **Progress Tracking**
   - Weight lifted over time charts
   - Personal records (PR) tracking
   - Workout frequency calendar
   - Streak tracking

## Environment Variables

```env
# .env (local development)
PUBLIC_FIREBASE_API_KEY=
PUBLIC_FIREBASE_AUTH_DOMAIN=
PUBLIC_FIREBASE_PROJECT_ID=
PUBLIC_FIREBASE_STORAGE_BUCKET=
PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
PUBLIC_FIREBASE_APP_ID=

PUBLIC_CLOUDFLARE_R2_PUBLIC_URL=
PUBLIC_IMAGEKIT_URL_ENDPOINT=
```

## Free Tier Limits to Respect

| Service | Limit | Optimization Strategy |
|---------|-------|----------------------|
| Firestore reads | 50K/day | Aggressive local caching, batch reads |
| Firestore writes | 20K/day | Debounce saves, batch updates |
| Firestore storage | 1GB | Compress data, no media in Firestore |
| Firebase Storage | 5GB, 1GB/day download | Compress images, lazy load |
| Firebase Auth | 50K MAUs | N/A (sufficient for MVP) |
| Cloudflare R2 | 10GB storage | Compress videos, limit library size |
| ImageKit | 20GB/mo bandwidth | Cache aggressively, lazy load |

## Commands Reference

```bash
# Development
npm run dev                    # Start dev server
npm run build                  # Build for production
npm run preview                # Preview production build

# Capacitor
npx cap add android            # Add Android platform
npx cap add ios                # Add iOS platform
npx cap sync                   # Sync web assets to native
npx cap open android           # Open in Android Studio
npx cap open ios               # Open in Xcode

# Firebase
npx firebase login             # Login to Firebase CLI
npx firebase init              # Initialize Firebase project
npx firebase deploy            # Deploy to Firebase Hosting

# Cloudflare
npx wrangler pages deploy      # Deploy to Cloudflare Pages
```

## Important Notes

1. **ALWAYS use Svelte 5 syntax** - No Svelte 4 reactivity ($:) or event handlers (on:click)
2. **ALWAYS use Firebase modular SDK** - No compat imports
3. **ALWAYS implement offline-first** - Write local, sync later
4. **NEVER store media in Firestore** - Use R2/Storage URLs only
5. **ALWAYS lazy load media** - Respect bandwidth limits
6. **ALWAYS handle errors gracefully** - Especially network errors
7. **ALWAYS use TypeScript** - Strict mode, no `any` types

## Questions to Ask Before Starting

Before generating code, confirm with me:
1. Should we start with authentication or workout logging first?
2. Do you want a specific color scheme/theme for DaisyUI?
3. Any specific exercises to pre-populate the library?
4. Preferred rest timer default duration?
5. Any specific features to prioritize or skip for MVP?
