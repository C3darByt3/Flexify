# Flexify (WIP)

A cross-platform **React Native & Expo** fitness application built for gym-goers to generate smart workout splits, track live lifting sessions, and visualize strength progress over time. 

Originally created as a college **Software Engineering** capstone project by Jesse Crispin [@JCriz01](https://github.com/JCriz01) , Justin McClanahan [@jdizzlecodink](https://github.com/jdizzlecodink), and Sean McCord [@jdizzlecodink](https://github.com/Mccordman) in 2023 and is now subsequently being overhauled at the moment to get the application across the finish line and deployed to users.

Please note that this application is a WIP and features are subject to change and tentative.

---

## Current Key Features

- **Smart Split Auto-Generator** — Automatically builds tailored workout plans (**Push / Pull / Legs**, **Upper / Lower**, **Full Body 3×**, **5-Day Body Part Split**, or **Home Bodyweight**) matched to your fitness goal, experience level, and available equipment.
- **1,500+ Exercise Library & Form Guides** — Searchable, filterable catalog (by body part and equipment) featuring animated demonstration GIFs, primary/secondary muscle tags, and step-by-step form instructions—no third-party API key required.
- **Custom Routine Builder** — Create, edit, duplicate, and organize routines with inline target sets, reps, weights, rest intervals, and exercise reordering.
- **Live Active Workout Tracker** — Real-time elapsed timer, interactive per-set checkoffs (`Weight × Reps`), auto-starting adjustable rest timer (`-15s / +15s / Skip`), crash-safe session persistence, floating resume bar across tabs, and post-workout summary with new Personal Record (PR) detection.
- **Home Dashboard & Training Calendar** — Weekly workout goal ring, active day streak, 1-tap quick-start routine cards, and a marked calendar highlighting every training day with detailed session breakdowns.
- **Progress & Strength Analytics** — Custom SVG charts for 8-week workout frequency and lifting volume, 30-day muscle group balance, bodyweight trend tracking, and searchable Personal Records with estimated 1RM (Epley formula).
- **Cloud Sync & Personalization** — Supabase authentication (with Zod validation and password reset), Supabase Storage profile avatars, **Dark / Light / System** themes, and **`lbs` / `kg`** unit preferences.

---

## Tech Stack

- **Framework:** React Native (`0.88`), Expo (`SDK 58`), Expo Router (`~58`), TypeScript
- **Backend & Auth:** Supabase (PostgreSQL, Row Level Security, Auth, Storage)
- **State & Data Fetching:** TanStack React Query (`v5`), Zustand (`v5` + AsyncStorage persistence)
- **UI, Charts & Animations:** Custom Dark/Light Theme Engine, React Native Reanimated (`v4`), `react-native-svg`, `react-native-calendars`, `@expo/vector-icons`
- **Validation & Security:** Zod, `expo-secure-store` + AES-256 (`aes-js`) encrypted native session storage
- **Exercise Data:** ExerciseDB Open V1 API (`oss.exercisedb.dev`)

---

## Current Project Structure

```text
Flexify/
├── README.md
├── docs/                              # Public website: home, privacy policy, support
└── flexify/                           # Expo / React Native app root
    ├── supabase/
    │   ├── functions/delete-account/  # Edge Function that deletes the signed-in user
    │   └── init_database.sql          # Idempotent schema, triggers, RLS & storage setup
    └── src/
        ├── app/                       # Expo Router screens (Auth, 4-Tab Home, Modals, Workout)
        ├── components/                # Reusable UI kit, SVG charts, routine & workout views
        ├── hooks/queries/             # Typed React Query hooks & mutations
        ├── providers/                 # Centralized Supabase Auth & session provider
        ├── services/                  # ExerciseDB API client & Smart Split generator
        ├── stores/                    # Persisted preferences, active workout & toast stores
        ├── supabase/                  # SSR-safe & native-encrypted Supabase client
        ├── theme/                     # Color tokens, spacing, typography & ThemeProvider
        ├── types/                     # TypeScript domain models
        └── utils/                     # Volume, streak, muscle balance & 1RM analytics
Getting Started
1. Prerequisites
- Node.js (LTS recommended) & npm
- Supabase project (supabase.com)
- For mobile testing: Android Studio (Android Emulator) or a physical Android/iOS device; or any modern browser for Web
2. Initialize Supabase
1. Open your Supabase project dashboard → SQL Editor → New Query.
2. Paste and run the entire contents of flexify/supabase/init_database.sql to create all tables (profiles, routine_plans, exercises, routine_sessions, body_metrics), triggers, Row Level Security policies, and the avatars storage bucket.
3. (Recommended) Under Authentication → Providers → Email, disable Confirm email for instant sign-up during development.
4. For password reset, edit the "Reset password" email template to show {{ .Token }} and remove its link. New Free plan projects need custom SMTP first. Details are in APP_STORE_CHECKLIST.md, under task 2.
5. From flexify/, deploy the function behind Delete Account: npx supabase@latest login, then npx supabase@latest functions deploy delete-account --use-api --remote=your-project-ref. It needs no extra secrets.
3. Configure Environment Variables
Create a .env file inside flexify/ (copy flexify/.env.example):
EXPO_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
EXPO_PUBLIC_SUPABASE_KEY=your-supabase-anon-public-key
4. Install & Run
cd flexify
npm install

# Start Metro (clear cache whenever .env changes)
npx expo start -c
- Android (Native Dev Build): npx expo run:android (then npx expo start --dev-client on subsequent runs)
- iOS (macOS + Xcode): npx expo run:ios
- Web: npx expo start --web
```

## Current Contributors

| <a href="https://github.com/jdizzlecodink"><img src="https://github.com/jdizzlecodink.png?size=80" width="60" style="border-radius:50%" alt="jdizzlecodink"/></a> | <a href="https://github.com/JCriz01"><img src="https://github.com/JCriz01.png?size=80" width="60" style="border-radius:50%" alt="JCriz01"/></a> |
| :---: | :---: |
| [@jdizzlecodink](https://github.com/jdizzlecodink) | [@JCriz01](https://github.com/JCriz01) |
