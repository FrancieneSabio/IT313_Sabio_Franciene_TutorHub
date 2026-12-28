# TutorHub — Campus Peer Tutoring App

A React Native and Expo mobile application built for USTP Villanueva Campus students to discover peer tutoring sessions, book study slots with automatic schedule-conflict detection, verify room attendance via GPS, and manage local session reminders.

---

## Screenshots

| Login Screen | Sessions List | Session Details & Check-In | Book Session Modal |
| :---: | :---: | :---: | :---: |
| ![Login Screen](docs/screenshots/login.png) | ![Sessions List](docs/screenshots/sessions.png) | ![Session Details](docs/screenshots/details.png) | ![Book Session Modal](docs/screenshots/book.png) |

| My Bookings (RLS) | Profile & Permissions |
| :---: | :---: |
| ![My Bookings](docs/screenshots/bookings.png) | ![Profile Screen](docs/screenshots/profile.png) |

> **Note:** Place your captured screen images inside `docs/screenshots/` (or update the paths above) before pushing your final commit.

---

## Features (User Point of View)

- **Student Authentication:** Register with a campus email, log in, and log out securely via Supabase Auth with friendly validation messages and persistent sessions across app restarts.
- **Browse, Search & Filter Sessions:** View available peer tutoring sessions with real-time case-insensitive search by subject or tutor, category chips (`All`, `Programming`, `Math`, `Science`, `Languages`, `Business`), pull-to-refresh, and clear loading/error/empty states.
- **Book & Cancel Sessions:** Reserve a session using a validated modal form (10-digit Student ID and ≥ 5-character topic), view live tab badges and `Booked` indicators, prevent duplicate bookings, and cancel bookings with confirmation.
- **Schedule Conflict Detection (Innovation):** Automatically detects overlapping sessions on the same day, flags conflicting cards in the session list with a `Conflict` badge, and warns the student in the booking modal while offering a `Book anyway` option.
- **GPS Room Check-In:** Uses the device's current location and the Haversine distance formula (`distanceM`) to allow check-in only when the student is within **200 meters** of the tutoring room.
- **Local Session Reminders:** Schedules a local push notification naming the subject and room, with one-tap cancellation.
- **Profile & Photo Management:** Capture a square-cropped profile photo from the camera or pick one from the photo library (persisted locally), with graceful handling for denied and blocked permissions.

---

## Tech Stack & Tools

| Tool / Library | Purpose |
| :--- | :--- |
| **Expo & React Native (TypeScript)** | Core cross-platform mobile framework with strict type safety (`noImplicitAny` / strict mode). |
| **React Navigation 7** | Root Native Stack (`MainTabs`, `SessionDetails`, `BookSession`) and Bottom Tabs (`Sessions`, `MyBookings`, `Profile`). |
| **Supabase (Auth + PostgreSQL + RLS)** | Cloud backend for user authentication, tutoring session queries, and user-isolated bookings via Row Level Security. |
| **TanStack Query (`@tanstack/react-query`)** | Server-state caching, loading/error handling, pull-to-refresh (`refetch`), and automatic cache invalidation on mutations. |
| **Zustand + AsyncStorage** | Persisted client state for search/category filters (`tutorhub:filter:v1`) and profile photo URI. |
| **`expo-location`** | Reads device GPS coordinates on demand to verify proximity (≤ 200 m) during room check-in and distance sorting. |
| **`expo-image-picker`** | Handles camera capture and photo library selection with 1:1 square cropping and permission checks. |
| **`expo-notifications`** | Schedules and cancels local notifications for upcoming tutoring sessions. |
| **Jest (`jest-expo`) & React Native Testing Library** | Automated unit tests (`filterSessions`, `hasConflict`, `distanceM`), component tests (`SessionCard`), and mocked screen tests. |
| **EAS Build** | Builds the standalone Android preview `.apk` with custom app identity, icon, adaptive icon, and splash screen. |

---

## Navigation Structure & Route Params

TutorHub switches automatically between authentication and main app stacks inside `RootNavigator` based on `AuthContext` session state (displaying `SplashScreen` while restoring the session):

```text
RootNavigator
├── SplashScreen (while session is loading)
├── AuthStack (when signed out)
│   ├── Login: undefined
│   └── Register: undefined
└── RootStack (when signed in)
    ├── MainTabs (AppTabs)
    │   ├── Sessions: undefined
    │   ├── MyBookings: undefined  (displays dynamic booking count badge)
    │   └── Profile: undefined
    ├── SessionDetails: { sessionId: number }
    └── BookSession (modal): { sessionId: number }
```

- Only primitive IDs (`{ sessionId: number }`) are passed through route parameters; screens query full session details from TanStack Query cache.

---

## State Architecture (Where State Lives & Why)

| State Category | Where It Lives | Why |
| :--- | :--- | :--- |
| **Auth Session & Loading** | `AuthContext` (`src/context/AuthContext.tsx`) | Shared globally across `RootNavigator` and `ProfileScreen` via a guarded `useAuth()` hook so navigation reacts automatically to sign-in and sign-out events. |
| **Sessions & User Bookings** | TanStack Query (`useSessions`, `useBookings`, `useBookSession`) | Remote PostgreSQL data from Supabase requires caching, `staleTime`, background refetching, retry states, and automatic invalidation after booking/canceling/checking in. |
| **Search Query & Category Filter** | Zustand Store (`src/store/useFilterStore.ts`) | Read via atomic selectors across `SessionsScreen` without re-rendering unrelated components, and persisted to `AsyncStorage` so filters survive app restarts. |
| **Profile Photo URI** | Zustand Store (`src/store/useProfileStore.ts`) | Persisted locally in `AsyncStorage` so the student's chosen avatar remains available across restarts. |
| **Form Inputs & Validation Errors** | Local Component State (`BookSessionScreen`, `LoginScreen`, `RegisterScreen`) | Transient UI state confined to each screen's controlled `FormField` inputs and cleared upon submission or dismissal. |

---

## Innovation Features

### 1. Required: Schedule Conflict Check (`F21`)
Implemented as a pure function `hasConflict(candidate, bookedSessions)` in `src/utils/hasConflict.ts`:
- **Rule:** Two sessions conflict if they occur on the same `day` and their time intervals strictly overlap (`candidateStart < existingEnd && candidateEnd > existingStart`). Sessions that merely touch at endpoints (e.g., `13:00–14:30` and `14:30–16:00`) do **not** conflict.
- **UX Integration:** Conflicting sessions display a `Conflict` badge in `SessionsScreen`, and opening `BookSessionScreen` displays a yellow warning banner naming the conflicting subject and schedule while changing the primary CTA to **Book anyway**.

### 2. Custom Enhancement: "Nearest First" Room Distance Sort (`F22`)
- **What It Does:** Adds a **Sort: Nearest first** toggle on the `SessionsScreen` header that requests foreground GPS permissions on demand and sorts tutoring sessions from closest to farthest room using the `distanceM` Haversine utility.
- **Why It Helps:** Helps students on campus quickly find tutoring sessions happening in buildings closest to their current location.

---

## How to Run Locally

### 1. Clone and Install Dependencies
```bash
git clone https://github.com/<your-username>/IT313_Sabio_Franciene_TutorHub.git
cd IT313_Sabio_Franciene_TutorHub
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and fill in your Supabase project credentials:
```bash
cp .env.example .env
```

```env
EXPO_PUBLIC_SUPABASE_URL=https://sqaaxvdcjpuizsveyzns.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_IMwpOpYSwR5C_nhfJD3VRQ_y_DAkmFE
```

### 3. Set Up Supabase Database
Run the SQL script in `supabase/schema.sql` inside your Supabase SQL Editor to create the `sessions` and `bookings` tables, enable Row Level Security policies, and seed the 8 starter tutoring sessions.

### 4. Start the App
```bash
npx expo start
```
Press `a` to open on an Android Emulator or scan the QR code with Expo Go.

### Demo Account (For Grading)
- **Email:sabio.franciene@hotmail.com
- **Password:pransyana3605

---

## Running Tests & Type Checks

Run the automated Jest test suite (`filterSessions`, `hasConflict`, `distanceM`, `SessionCard`, and mocked `SessionsScreen` states):
```bash
npm test
```

Run the strict TypeScript compiler check:
```bash
npx tsc --noEmit
```

---

## Debugging Story (Reproduce → Locate → Explain → Fix)

1. **Reproduce:** After signing in on the Android Emulator, all 5–8 tutoring sessions loaded properly in the `Sessions` tab, but tapping any session card produced no navigation transition to `SessionDetailsScreen`.
2. **Locate:** Inspected `src/screens/SessionsScreen.tsx`, `src/navigation/types.ts`, and `src/navigation/RootNavigator.tsx`. `SessionsScreen` called `navigation.navigate('SessionDetails', { sessionId })`, which was typed in `RootStackParamList`.
3. **Explain:** `RootNavigator.tsx` rendered `<AppTabs />` directly when `session` was truthy instead of wrapping `AppTabs`, `SessionDetailsScreen`, and `BookSessionScreen` inside a native stack navigator (`RootStack`). Because `SessionDetails` was not registered in an active navigator, React Navigation had no route target to push onto the stack.
4. **Fix:** Created `RootStack = createNativeStackNavigator<RootStackParamList>()` in `src/navigation/RootNavigator.tsx` with `MainTabs` (`headerShown: false`), `SessionDetails`, and `BookSession` registered as stack screens, restoring full navigation from session cards to details and booking modals.

---

## Android Preview Build (APK)

- **EAS Preview Build Link:** `https://expo.dev/accounts/<your-expo-username>/projects/tutorhub/builds/<build-id>` *(replace with your final EAS build URL)*