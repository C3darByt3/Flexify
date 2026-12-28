# App Store checklist

What Flexify needs before it can be submitted to Apple and Google, split into
tasks that can each be done in a separate session. Last updated 2026-12-28.

## Status

| Task | State |
|---|---|
| 1. Account deletion and photos | Merged (#34) and live on Supabase. Owner test left |
| 2. Password reset | Built (#38). Works with a real email. Real iPhone test left |
| 3. App config | Not started |
| 4. Privacy, support and health | Merged (#35). Website is on flexifyapp.com |
| 5. Exercise data licence | Free launch only. AscendAPI's OK undecided. **Blocks charging money** |
| 6. Final checks | Not started, do last |
| 7. Google Play | Not started. Find testers early |

Tasks 1, 2 and 4 are in `application/prerelease` but not yet in `main`.

**Owner, to do now:**

- [x] In Settings > Pages, tick Enforce HTTPS (owner confirmed 2026-12-28)
- [ ] Open <https://flexifyapp.com/privacy> and <https://flexifyapp.com/support>,
      and send a test email to the contact address
- [ ] Delete a throwaway account in the app, never a real one, and check that
      the user and their photo are gone from Supabase
- [ ] Maybe: ask AscendAPI for a written OK for a free app (task 5)
- [ ] In the repo's GitHub security settings, turn on secret scanning and push
      protection. Both were off on 2026-12-28, and the repo is public

## How to use this file

- `application/prerelease` is the safety branch. All work lands there first.
  `main` holds only what is ready to release.
- One task per session, on its own branch from `application/prerelease`, with a
  pull request back into it.
- Move work to `main` in batches, through a pull request from
  `application/prerelease`, after testing it in a real build and with the
  owner's go-ahead. Never push to `main` directly.
- Show the owner the design and get approval before changing code.
- When a task is finished, tick its boxes and add a line under "Notes" with
  anything the next session needs to know.

**Order:** 3, then task 5's two fixes, then 7, then 6. Find task 7's testers
early, because Google can require a 14-day test. Task 5's second part waits until
Flexify is about to make money.

## Project facts

- The app is in `flexify/`: Expo SDK 58, React Native 0.88, Expo Router,
  TypeScript, Supabase. iOS bundle ID and Android package:
  `com.ascentia.flexify`.
- The repo is public. Never commit the Google Play service account key (a JSON
  file), signing keys or `.env`. See the note on the Android key below.
- Env values are read as `process.env.EXPO_PUBLIC_*` in
  `flexify/src/supabase/supabase.ts`. See `flexify/.env.example`. They are
  readable in the shipped app, so never put a `service_role` key there.
- Sign-in is email and password only, so Sign in with Apple isn't required.
- Tests cover account deletion, photo cleanup and password reset only. `npm test` runs in watch
  mode; use `npx jest --ci` in scripts.
- Checks to run from `flexify/`: `npx tsc --noEmit` and
  `npx expo export --platform ios`. Both passed on 2026-12-23. `tsc` and all 45
  tests passed again on 2026-12-28. No native build or device test has been done
  on SDK 58, except the owner's iOS simulator test in task 2.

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

**Owner:** the function and photo rules are live. Test a real deletion with a
throwaway account.

### 2. Password reset

The user types a code from the email into the app. The owner approved this
instead of a link, so no `redirectTo` or allowed redirect is needed.

- [x] Add a "set new password" screen: `flexify/src/app/auth/reset-password.tsx`
- [x] Email a code instead of a link, so it works from any device and email
      scanners can't use it up
- [x] Handle the app being closed or already open part-way through
- [x] Handle wrong, expired and already used codes
- [x] Keep the user out of the main app until the new password is saved

**Owner**, in the Supabase dashboard under Authentication > Emails:

- [x] Verify `mail.flexifyapp.com` in Resend
- [x] Templates > Reset password: show `{{ .Token }}`, with no link
- [x] SMTP Settings: turn on custom SMTP with host `smtp.resend.com`, port `465`,
      username `resend`, sender `no-reply@mail.flexifyapp.com`, and a Resend key
      with sending access only as the password. Never put the key in this repo
- [x] Test it with a throwaway account: sign up, sign out, reset the password,
      then sign in with the new one

### 3. App config

Mostly `flexify/app.json`.

- [ ] Replace the splash image: `assets/splash.png` is Expo's placeholder
- [ ] Replace the Android adaptive icon: `assets/adaptive-icon.png` is also
      Expo's placeholder
- [ ] Remove unused camera, microphone and Face ID permissions, which come from
      the `expo-image-picker` and `expo-secure-store` plugin defaults. On Android
      this includes `RECORD_AUDIO`. Also check whether `SYSTEM_ALERT_WINDOW` and
      the storage permissions are needed
- [ ] Check that a production build doesn't include the local network
      permission added by `expo-dev-client`. Its plugin has a build step that
      removes it from release builds, so this should only need confirming
- [ ] Set `supportsTablet` to `false` for v1 (proposed, owner to confirm). The
      app must still work when run on an iPad
- [ ] Change the display name from `flexify` to `Flexify`
- [ ] Declare encryption use (`ITSAppUsesNonExemptEncryption`). The app uses
      HTTPS and encrypts its stored session with AES, so confirm the exemption
      applies
- [ ] Add the app's privacy manifest (`ios.privacyManifests`)
- [ ] Add `eas.json` with development, preview and production profiles, build
      number handling, and the `EXPO_PUBLIC_*` values. The unmerged
      `release/finalization-v1.0` branch has a basic one to start from, without
      the `EXPO_PUBLIC_*` values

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

**Owner:** the text and contact email are approved, and GitHub Pages is on.

### 5. Exercise data licence

The app loads exercises and GIFs from the free ExerciseDB API, made by AscendAPI
(`flexify/src/services/exerciseDbApi.ts`). Its terms allow non-commercial apps
only and require credit. Apple guideline 5.2.2 requires permission under a
third-party service's terms.

**Owner decided (2026-12-24):** launch completely free, then make money once
there is a user base. Until the data is replaced, Flexify must have no price,
subscriptions, ads or in-app purchases.

Before the free launch:

- [x] Read the terms at <https://oss.exercisedb.dev/docs>
- [x] Credit AscendAPI (Profile screen, "Help & About")
- [ ] **Owner, undecided (2026-12-28):** maybe ask support@ascendapi.com to
      confirm in writing that a free app is allowed. Without it, there is no
      written permission to show if Apple asks under guideline 5.2.2
- [ ] Fix the split generator when the API fails or its rate limit is hit. It
      hides the error, so it can save empty routines
      (`generateSplitDrafts` in `flexify/src/services/splitGenerator.ts`)
- [ ] Change the exercise search error. It has a Retry button, but blames the
      user's internet connection even when the rate limit is the cause
      (`flexify/src/app/(app)/user/modal.tsx`)

Before making any money:

- [ ] **Owner to choose** a source. Check prices and read the full licence first.
      The prices below came from search results on 2026-12-24
- [ ] Switch the app to it. If it needs a secret key, call it from a Supabase
      Edge Function, because anything in the app can be read by users
- [ ] Convert saved routines: the `exercises` table stores GIF links and
      instructions from the free API
- [ ] Update the credit and `docs/privacy.html` if the provider changes
- [ ] Release the switch before turning on any way of making money

| Option | One-time price | Notes |
|---|---|---|
| MoveKit Complete (suggested) | $399 | 711 animated exercises. Try the free sample first |
| RepDB Standard | $499 | 728 exercises, about 571 animated. Partly AI-made art |
| ExerciseDB.io Starter | $199 | 1,394 exercises. Ask who made the GIFs |
| AscendAPI dataset | from $300 | 1,500 exercises. Confirm the files may be stored |
| free-exercise-db | Free | Text only: its photos aren't cleared for commercial use |

### 6. Final checks

- [ ] Review dependency warnings. `npm audit` listed 30 (8 high, 22 moderate)
      on 2026-12-28.
      Most are in Jest and build tools; `zod` is a direct dependency used in
      the app. Don't run `npm audit fix --force`, which can break Expo versions
- [ ] Run `npx expo install --check` and `npx expo-doctor` somewhere that can
      reach Expo's servers. On 2026-12-28 the first couldn't run and the second
      passed 18 of 20, with the other 2 blocked by the network
- [ ] Add VoiceOver and TalkBack labels. Only the reset password screen and text
      links have any, and icon-only buttons need them most
- [ ] Test on a real iPhone through TestFlight, and in an iPad simulator
- [ ] Convert saved numbers when switching between lbs and kg, or decide not to.
      Today only the label changes, and the support page says so
- [ ] Consider turning on leaked password protection in Supabase, still the only
      warning in its security check on 2026-12-28
- [ ] Write the App Review notes: why an account is needed (cloud sync), plus a
      working demo login

**Owner:** screenshots, description, age rating, privacy answers and demo
account in App Store Connect.

### 7. Google Play

Needs task 3's icon, permissions and `eas.json` first.

- [ ] Add a page to `docs/` for deleting an account without the app, and link it
      in Play Console. Google requires a web link as well as the in-app option.
      The support page mostly explains the in-app route
- [ ] Make a production build (`.aab`) and send it to internal testing
- [ ] Test on a real Android phone: sign-up, password reset, photo upload,
      account deletion and the back gesture

**Owner:**

- [ ] Set up a Google Play developer account. A personal account created after
      13 November 2023 needs a closed test with at least 12 testers opted in for
      14 days in a row before release
- [ ] Upload the service account key to EAS, and keep the file outside this repo
- [ ] Fill in the Data safety form, content rating, store listing and screenshots

Already fine: the app targets Android API 36, which Google has required since
31 August 2026.

## Notes

### Android key check (2026-12-28)

- No Google service account key or other private key was found in any version of
  any file, across all 12 branches and all 39 pull requests. The repo's one fork
  wasn't checked.
- `.gitignore` now blocks Google keys, signing keys and EAS `credentials.json`.
  It matches common names only, so check `git status` before committing.
- If a key is ever committed, delete it in Google Cloud and make a new one.
  Removing the file isn't enough, because the repo is public.

### Task 1 (2026-12-23)

- The `delete-account` function and the new photo rules went live on the
  Supabase project on 2026-12-23. Unsigned requests are refused correctly.
- Merging doesn't deploy the function. After changing it, deploy it again with
  the command in `README.md`.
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

- The website is in `docs/`: home, privacy policy and support. GitHub
  Pages serves it from the branch chosen in Settings, so switch that to `main`
  once this work is released there.
- The address is `flexifyapp.com`, set by `docs/CNAME`, so keep that file. Its
  Cloudflare records must stay on "DNS only": with the proxy on, GitHub rejects
  the domain. The `mail` records there are for sending email (task 2).
- If the web address changes, edit `flexify/src/constants/links.ts`. If the
  contact email changes, replace it in every page in `docs/`.
- Update `docs/privacy.html` and its date whenever the app collects or sends
  something new, such as analytics.

### Task 2 (2026-12-25)

- Checking a reset code signs the user in, so `PasswordReset` in
  `flexify/src/services/passwordReset.ts` does it on a separate Supabase client
  that keeps its session in memory. The app's own client gets a session only
  once the new password is saved. Don't move this onto the main client.
- Closing the app after entering a code means asking for a new one. Before that,
  "I already have a code" carries on.
- The app shows the same message whether or not an address has an account, so a
  failed send also looks like "sent". If codes don't arrive, check Resend's log
  and Supabase's Auth logs.
- Keep `{{ .ConfirmationURL }}` out of the reset email. The link and the code are
  the same one-time token, so a scanner opening the link uses up the code.
- After a reset, the app asks Supabase to sign out the user's other devices.
- Keep Supabase's "require current password" setting off, or test a reset after
  turning it on: someone resetting doesn't know their current password.
- Tested with unit tests, the web build against a stand-in Supabase server, and
  by the owner in the iOS simulator with a real email and the live project.
  Not tested: a real iPhone. There, check
  that the keyboard offers the code from Mail and offers to save the password.
- `docs/privacy.html` now lists Resend. Sign-up emails use the same sender.

## References

- [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- [Apple's upcoming requirements](https://developer.apple.com/news/upcoming-requirements/)
- [Google Play testing requirements](https://support.google.com/googleplay/android-developer/answer/14151465)
- [Google Play account deletion](https://support.google.com/googleplay/android-developer/answer/13327111)
- [Google Play target API level](https://support.google.com/googleplay/android-developer/answer/11926878)
- [Submitting to Google Play with EAS](https://docs.expo.dev/submit/android/)
