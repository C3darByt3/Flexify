# App Store checklist

What Flexify needs before it can be submitted to Apple, split into tasks that
can each be done in a separate session. Findings were checked against
`application/prerelease` on 2026-12-23, after the Expo SDK 58 upgrade.

## How to use this file

- One task per session, on its own branch from `application/prerelease`, with a
  pull request back into `application/prerelease`. Don't push to `main`
  directly: its rules require a pull request.
- Show the owner the design and get approval before changing code.
- When a task is finished, tick its boxes and add a line under "Notes" with
  anything the next session needs to know.

**Order:** finish 1 before 4 (both edit the Profile screen). 2 and 3 can run
alongside 1. Settle the question in 5 early. Do 6 last.

## Project facts

- The app is in `flexify/`: Expo SDK 58, React Native 0.88, Expo Router,
  TypeScript, Supabase. iOS bundle ID: `com.ascentia.flexify`.
- Env values are read as `process.env.EXPO_PUBLIC_*` in
  `flexify/src/supabase/supabase.ts`. See `flexify/.env.example`. They are
  readable in the shipped app, so never put a `service_role` key there.
- Sign-in is email and password only, so Sign in with Apple isn't required.
- Tests cover account deletion and photo cleanup only. `npm test` runs in watch
  mode; use `npx jest --ci` in scripts.
- Checks to run from `flexify/`: `npx tsc --noEmit` and
  `npx expo export --platform ios`. Both passed on 2026-12-23. No native iOS
  build or device test has been done on SDK 58.

## Already done

- [x] Expo SDK 58 upgrade (Apple requires Xcode 26 and the iOS 26 SDK)
- [x] App icon uses the 1024x1024 logo (`flexify/assets/Flexify_logo.png`)
- [x] Clear photo library permission message
- [x] `.env.example` with the new variable names

## Tasks

### 1. Account deletion and profile photo storage

Apple guideline 5.1.1(v): apps that let people create an account must let them
delete it in the app.

- [x] Add "Delete Account" with a confirmation to
      `flexify/src/app/(app)/user/(home)/profile.tsx`
- [x] Add a Supabase Edge Function that deletes the signed-in user. Take the
      user from their verified token, never from the request body, and keep the
      `service_role` key on the server
- [x] Delete the user's files in the `avatars` bucket too. Table rows already
      cascade from `auth.users`; storage files don't
- [x] After deletion, clear the local session, active workout and query cache,
      as `signOut` does in `flexify/src/providers/AuthProvider.tsx`
- [x] Scope the `avatars` upload, update and delete policies in
      `flexify/supabase/init_database.sql` to the user's own folder. Uploads
      already use `<user id>/avatar-<timestamp>`, in
      `flexify/src/hooks/queries/useProfile.ts`
- [x] Remove a user's old photo when they upload a new one

**Owner:** deploy the function and re-run `init_database.sql` in Supabase.

### 2. Password reset

`flexify/src/app/auth/sign-in.tsx` sends the reset email without a redirect
link, and no screen lets the user set a new password.

- [ ] Add a "set new password" screen under `flexify/src/app/auth/`
- [ ] Pass a `redirectTo` deep link (the app's scheme is `flexify`)
- [ ] Handle the link when the app is closed and when it's already open
      (`detectSessionInUrl` is off, so the app must read the link itself)
- [ ] Handle expired and already used links

**Owner:** add the redirect link to Supabase's allowed list, and set up a
production email sender (SMTP).

### 3. App config

Mostly `flexify/app.json`.

- [ ] Replace the splash image: `assets/splash.png` is Expo's placeholder
- [ ] Replace the Android adaptive icon if it's also a placeholder
- [ ] Remove unused camera, microphone and Face ID permissions, which come from
      the `expo-image-picker` and `expo-secure-store` plugin defaults
- [ ] Check that a production build doesn't include the local network
      permission added by `expo-dev-client`
- [ ] Set `supportsTablet` to `false` for v1 (proposed, owner to confirm). The
      app must still work when run on an iPad
- [ ] Change the display name from `flexify` to `Flexify`
- [ ] Declare encryption use (`ITSAppUsesNonExemptEncryption`). The app uses
      HTTPS and encrypts its stored session with AES, so confirm the exemption
      applies
- [ ] Add the app's privacy manifest (`ios.privacyManifests`)
- [ ] Add `eas.json` with development, preview and production profiles, build
      number handling, and the `EXPO_PUBLIC_*` values

**Owner:** Apple Developer Program membership, an Expo account, and confirming
the bundle ID and the name "Flexify" are available.

### 4. Privacy, support and health wording

- [x] Draft a privacy policy covering email, name, age, height, weight,
      workouts and profile photo, plus Supabase, the exercise API, how long
      data is kept, and how to delete it
- [x] Draft a support page with a contact address
- [x] Link both from the Profile screen, and the policy from sign-up
- [x] Add a short "not medical advice" note, and say that estimated 1RM is an
      estimate (Epley formula, in `flexify/src/utils/analytics.ts`)

**Owner:** review the text, choose a contact email, and host both pages at
public URLs.

### 5. Exercise data licence

The app loads exercises and GIFs from `oss.exercisedb.dev`
(`flexify/src/services/exerciseDbApi.ts`). Search results say this free version
is for **non-commercial use only, with attribution**. That is not confirmed:
its docs page couldn't be opened. Apple guideline 5.2.2 requires permission
under a third-party service's terms.

- [ ] **Owner to decide:** will Flexify ever make money (paid, subscriptions or
      ads)?
- [ ] Read the terms at <https://oss.exercisedb.dev/docs>
- [ ] If it stays free: add attribution and get written permission
- [ ] If it will make money: move to a licensed or different source

### 6. Final checks

- [ ] Review dependency warnings. `npm audit` listed 29 (7 high, 22 moderate).
      Most are in Jest and build tools; `zod` is a direct dependency used in
      the app. Don't run `npm audit fix --force`, which can break Expo versions
- [ ] Run `npx expo install --check` and `npx expo-doctor`
- [ ] Add VoiceOver labels. There are none, and icon-only buttons need them most
- [ ] Test on a real iPhone through TestFlight, and in an iPad simulator
- [ ] Write the App Review notes: why an account is needed (cloud sync), plus a
      working demo login

**Owner:** screenshots, description, age rating, privacy answers and demo
account in App Store Connect.

## Notes

### Task 1 (2026-12-23)

- The `delete-account` function and the new photo rules went live on the
  Supabase project on 2026-12-23. **Owner, still to do:** delete a throwaway
  account from the app to test the whole flow.
- Tested with a stand-in Supabase server, a local Postgres and the web build.
  Not tested: a real deletion on the live project, or an iPhone.
- On a real iPhone, check that the confirmation box closes properly when
  deletion returns the user to the welcome screen.
- `flexify/supabase/functions/*/index.ts` runs on Deno, so `tsconfig.json`
  leaves it out. Keep logic in `handler.ts`, where Jest and `tsc` cover it.
- For task 4's privacy policy:
  - The `avatars` bucket is public: anyone with a photo's URL can open it.
    Listing is now limited to the user's own folder.
  - A deleted photo may stay in caches for a while.
  - Deleting an account ends its sessions, but an access token already issued
    works until it expires (1 hour by default).
  - Theme, unit and rest timer preferences stay on the device.

### Task 4 (2026-12-23)

- The website is in `docs/`: home, privacy policy and support. **Owner, still to
  do:** turn on GitHub Pages (Settings > Pages > Deploy from a branch, folder
  `/docs`). The app's links don't work until then.
- If the web address changes, edit `flexify/src/constants/links.ts`. If the
  contact email changes, replace it in every page in `docs/`.
- Update `docs/privacy.html` and its date whenever the app collects or sends
  something new, such as analytics.
- For task 5: the exercise API's terms (<https://oss.exercisedb.dev/docs>) allow
  non-commercial apps only and require credit to AscendAPI. The Profile screen
  now shows that credit. A paid app needs a paid plan or another source.
  Owner's answer (2026-12-24): Flexify may make money, so plan for one of those
  before launch.
- Found, not fixed: switching between lbs and kg changes the label but doesn't
  convert saved numbers. The support page says so.

## References

- [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- [Apple's upcoming requirements](https://developer.apple.com/news/upcoming-requirements/)
