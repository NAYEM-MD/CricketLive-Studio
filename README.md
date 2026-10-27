# CricketLive Studio — Web Broadcaster

A high-performance cricket live broadcasting suite and graphics engine built for OBS Studio, mobile operators, and web streaming.

## Tech Stack
- **Framework:** React 19 + TypeScript
- **Backend & Auth:** Firebase Auth (Email/Password, SDK v13)
- **Bundler:** Vite 6
- **Styling:** Tailwind CSS (Dark Sports Theme)
- **Routing:** React Router 7
- **Icons:** Lucide React
- **Package Manager:** pnpm

## Color System
- **Background:** `#0B1220` (Deep stadium navy)
- **Surface:** `#151F30` (Console deck)
- **Elevated Surface:** `#1B273D` (Floating panels)
- **Primary / Accent:** `#16C7B7` (Vibrant cyan)
- **Text:** `#F8FAFC` (High contrast crisp white)

## Modules
- **Module 01: Project Setup & UI Foundation** (PASS)
- **Module 02: Firebase Authentication** (PASS)
  - Firebase Email/Password Auth initialization via Vite env variables.
  - AuthContext & custom `useAuth` hook with `onAuthStateChanged` persistence.
  - Route guards: `ProtectedRoute` (Dashboard, Matches, Teams, Score Control, Broadcast Studio, Settings) and `PublicRoute` (Login, Register, Forgot Password).
  - Intended destination preservation (`location.state.from`).
  - Dark-themed Login, Register, and Forgot Password (`sendPasswordResetEmail`) screens with comprehensive error code translation.
  - User session display and Sign Out actions across sidebar and mobile navigation.

## Firebase Setup

1. In the [Firebase Console](https://console.firebase.google.com/):
   - Create a project or select an existing one.
   - Go to **Build > Authentication** and enable the **Email/Password** sign-in provider.
   - Go to **Project Settings > General > Your apps**, register a Web App, and copy the client configuration.
2. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
3. Populate `.env.local` with your Firebase project keys:
   ```env
   VITE_FIREBASE_API_KEY=AIzaSy...
   VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your-project-id
   VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=123456789012
   VITE_FIREBASE_APP_ID=1:123456789012:web:abcdef123456
   ```

## Local Development Commands

```bash
# 1. Install dependencies
pnpm install

# 2. Run unit tests
pnpm test

# 3. Run TypeScript type checks
pnpm exec tsc --noEmit

# 4. Run ESLint code checks
pnpm lint

# 5. Production build
pnpm build

# 6. Start local development server
pnpm dev
```
