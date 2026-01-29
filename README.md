# Forge - Gym Tracker App

A modern gym tracker app built with SvelteKit 5, Firebase, and Capacitor for iOS/Android. Track workouts, log exercises, and achieve your fitness goals with robust offline support.

## Tech Stack

- **Frontend:** SvelteKit 2 + Svelte 5 (Runes) + TypeScript
- **Styling:** Tailwind CSS 4 + DaisyUI (dark theme)
- **Backend:** Firebase (Auth, Firestore, Storage)
- **Mobile:** Capacitor 6 (iOS/Android)
- **Offline:** Dexie.js (IndexedDB) + Firestore persistence
- **Media:** Cloudflare R2 + ImageKit
- **Hosting:** Cloudflare Pages

## Getting Started

### Prerequisites

- Node.js 18+
- npm or pnpm
- Firebase account (free tier)
- Cloudflare account (optional, for R2 storage)

### Installation

1. Clone the repository
```bash
git clone <your-repo-url>
cd forge
```

2. Install dependencies
```bash
npm install
```

3. Setup environment variables
```bash
cp .env.example .env
```

Edit `.env` and add your Firebase credentials from [Firebase Console](https://console.firebase.google.com/)

### Development

```bash
# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### Mobile Development

```bash
# Add platforms
npx cap add android
npx cap add ios

# Sync web assets
npx cap sync

# Open in IDE
npx cap open android
npx cap open ios
```

## Project Structure

```
forge/
├── src/
│   ├── lib/
│   │   ├── components/    # Svelte components
│   │   ├── stores/        # Svelte 5 stores (runes)
│   │   ├── firebase/      # Firebase SDK integrations
│   │   ├── db/            # Dexie.js local database
│   │   ├── services/      # Business logic
│   │   ├── utils/         # Helper functions
│   │   └── types.ts       # TypeScript definitions
│   └── routes/            # SvelteKit routes
├── static/                # Static assets
└── capacitor/             # Native app code
```

## Features (Roadmap)

### Phase 1: Core MVP
- [x] Project setup
- [x] Firebase configuration
- [x] Offline-first architecture
- [ ] Authentication (email/password, Google OAuth)
- [ ] Workout logging with timer
- [ ] Exercise library with search
- [ ] Offline sync queue

### Phase 2: Social
- [ ] User profiles
- [ ] Follow/unfollow users
- [ ] Activity feed
- [ ] Like and comment on workouts

### Phase 3: Analytics
- [ ] Progress charts
- [ ] Personal records tracking
- [ ] Workout frequency calendar
- [ ] Streak tracking

## Important Notes

- **Svelte 5 Runes Only**: Use `$state()`, `$derived()`, `$effect()` - NO Svelte 4 syntax
- **Firebase Modular SDK**: Use tree-shakeable imports only
- **Offline-First**: All operations save locally first, then sync
- **TypeScript Strict Mode**: No `any` types allowed
- **Free Tier Optimized**: Respects Firebase/Cloudflare free tier limits

## License

MIT

## Contributing

Contributions welcome! Please read CLAUDE.md for code conventions and architecture details.
