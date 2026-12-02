# D2/D5/D6/D9 Test Execution Report

## Task 4/5 completion pass — 2026-12-01

| Check                              | Result                                                                                     |
| ---------------------------------- | ------------------------------------------------------------------------------------------ |
| Focused Supabase/theme tests       | PASS — 2 suites, 30 tests                                                                  |
| Full Jest suite                    | PASS — 17 suites, 246 tests                                                                |
| TypeScript                         | PASS — `npx.cmd tsc --noEmit`                                                              |
| Expo lint                          | PASS — `npx.cmd expo lint`                                                                 |
| Prettier on changed files          | PASS — all listed source/test/evidence files                                               |
| Expo Web export                    | PASS — `dist` generated                                                                    |
| Android JavaScript export          | PASS — `dist` generated with Android Hermes bundle                                         |
| Expo Doctor                        | BLOCKED — command produced no output and was interrupted after hanging in this environment |
| Genuine new browser screenshots    | BLOCKED — no browser surface available; existing four genuine Web screenshots retained     |
| Native Android visual verification | BLOCKED — `adb` unavailable; no `android/` directory or emulator                           |

The Supabase integration is locally verified against mocked client responses and the checked-in schema/RLS
definition. Hosted Supabase behavior was not tested or claimed.

**Report date:** 2026-12-01

| Command                                                | Result                                                                        |
| ------------------------------------------------------ | ----------------------------------------------------------------------------- |
| Targeted D9/theme tests                                | PASS — 2 suites, 21 tests                                                     |
| D2-focused theme and screen tests                      | PASS — 3 suites, 22 tests                                                     |
| Focused D5/D6 auth, validation, and localization tests | PASS — 4 suites, 89 tests                                                     |
| `npm test -- --runInBand`                              | PASS — 17 suites, 220 tests                                                   |
| `npx tsc --noEmit`                                     | PASS                                                                          |
| `npm run lint`                                         | PASS                                                                          |
| `git diff --check`                                     | PASS                                                                          |
| `npx expo-doctor`                                      | PASS — 21/21 checks                                                           |
| `npm run build` / `npx expo export --platform web`     | PASS                                                                          |
| `npx expo export --platform android`                   | PASS                                                                          |
| `npx expo config --type public --json`                 | PASS; SDK 57 automatic interface style and light/dark splash config validated |
| `npm run format:check`                                 | FAIL — 60 repository-wide formatting warnings outside the changed-file set    |
| Targeted Prettier check                                | PASS — 6/6 D2 source, test, and evidence files                                |

## Supabase/live verification

- No live Signup request was sent.
- No hosted email delivery was verified.
- No recovery callback was opened against a hosted project.
- No password update or post-reset sign-in was performed.
- Existing Supabase tests mock Auth methods and prove local behavior only.
- Local JavaScript SDK configuration defaults to implicit flow; hosted email-template and redirect behavior remain unverified.

## Latest D5/D6 coverage

- D5 Option B: Signup succeeds with and without a session state, keeps the normalized email, Check Email remains accessible under the root guard, and unrelated auth redirects remain active.
- Check Email resend/countdown, offline/unknown connectivity, loading, duplicate prevention, success, and returned/thrown errors are covered.
- Verify Email rejects ordinary existing sessions and recovery-type fragments; explicit signup/email callback types succeed and navigate to Login.
- D6 Forgot Password covers offline/unknown connectivity, loading, duplicate requests, and generic feedback for returned/thrown outcomes.
- D6 Reset Password covers recovery proof, URL cleanup, invalid/expired/error states, offline/unknown connectivity, loading/duplicate prevention, password policy, generic update failures, and successful navigation.
- All auth calls in these tests are mocked; these results do not prove hosted behavior.

## Security check

- The local `.env` was not staged or modified. Expo CLI loaded configured environment variables during local commands; values were not manually inspected, printed, or recorded.
- Source and diff scans found no service-role or secret key.
- Test-only callback tokens in Jest are synthetic local values.

## Sprint 1 D2 follow-up execution — 2026-12-01

| Command                                        | Result                                         |
| ---------------------------------------------- | ---------------------------------------------- |
| D2-focused theme and screen selectors          | PASS — 3 suites, 22 tests                      |
| Targeted theme-context and D2 screen selectors | PASS — 2 suites, 20 tests                      |
| `npm test -- --runInBand`                      | PASS — 17 suites, 220 tests                    |
| `npm run typecheck`                            | PASS                                           |
| `npm run lint`                                 | PASS                                           |
| `npx --yes expo-doctor`                        | PASS — 21/21 checks                            |
| `npm run build:web`                            | PASS                                           |
| Targeted `npx prettier --check`                | PASS — 6/6 D2 source, test, and evidence files |
| `git diff --check`                             | PASS                                           |

The live Signup route rendered in System mode at 1024×768. Its heading color changed from `rgb(44, 44, 42)` to `rgb(232, 230, 223)` when the emulated system scheme changed Light → Dark without a reload. The browser displayed screenshots for both modes during this session; no new screenshot file was retained. The four previously saved D2 screenshots cover Signup and Forgot Password in explicit Light and Dark modes. No native build/device test, authenticated-screen screenshot, or splash screenshot was performed.

All Auth calls in Jest are mocked. Expo CLI output included public environment variable names only; no values were requested, manually inspected, printed, or recorded. No hosted database setting was read or changed, and no live Auth or email test was performed. Expo Doctor was run ephemerally because it was not installed in the workspace; dependency manifests were not changed.

## Current D2 theme completion pass — 2026-12-01

| Command                                                     | Result                                |
| ----------------------------------------------------------- | ------------------------------------- |
| Focused theme, screen, auth, and source-form Jest selectors | PASS — 5 suites, 110 tests            |
| `npm test -- --runInBand`                                   | PASS — 17 suites, 236 tests           |
| `npm run typecheck`                                         | PASS                                  |
| `npm run lint`                                              | PASS                                  |
| `npx --yes expo-doctor`                                     | PASS — 21/21 checks                   |
| `npm run build:web`                                         | PASS                                  |
| `npx expo export --platform android`                        | PASS — Android JavaScript bundle only |
| Targeted Prettier on changed task-owned files               | PASS — 15/15 files                    |
| `git diff --check`                                          | PASS                                  |

The current Expo Web Signup route changed its heading color from `rgb(44, 44, 42)` in emulated
Light to `rgb(232, 230, 223)` in emulated Dark without reloading. Genuine captures were displayed
for both appearances, but no new PNG files were retained. No native build, authenticated-screen
visual inspection, hosted setting, or live Auth flow was performed. The earlier repository-wide
`npm run format:check` failure (60 warnings outside the changed-file set) remains distinct and was
not rerun during this pass. See the [D2 screen coverage checklist](./D2-SCREEN-COVERAGE-CHECKLIST.md)
for the per-route and shared-component limitations.

## Android and evidence execution — 2026-12-02

| Check                                   | Result                                                                                               |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Android SDK/API 36 system image and AVD | PASS — `WPT_API36_Lite`, Google APIs x86_64                                                          |
| Emulator boot                           | PASS — `emulator-5554`, `sys.boot_completed=1`                                                       |
| Expo native generation                  | PASS — generated the previously absent native project; no tracked native source was edited           |
| Gradle wrapper build                    | BLOCKED — Gradle 9.3.1 wrapper download timed out                                                    |
| Direct cached Gradle build              | PASS — `:app:assembleDebug`, 374 actionable tasks, 17m18s                                            |
| APK install                             | PASS — `adb install -r`, result `Success`                                                            |
| APK launch                              | PASS — package `in.whitepixeltechnologies.wpt201a`, `MainActivity` resumed; no fatal crash in logcat |
| Native Light/Dark visual verification   | PASS for eight retained public/invalid-link route states                                             |
| Live system appearance switching        | PASS — Welcome changed Light→Dark in the running app without reload/reinstall                        |
| Android screenshot evidence             | PASS — eight Light/Dark pairs, 320×640, hashes in the screenshot index                               |
| Browser screenshot expansion            | BLOCKED — no browser surface was available                                                           |
| Shared component gallery evidence       | BLOCKED — no authorized session; existing gallery pair has identical hashes                          |

The direct-link probe images that showed a mismatched/stale route are preserved and
excluded from accepted evidence. Supabase remains locally verified only: schema/RLS
and mocked client behavior were tested, but no hosted Supabase account, authenticated
session, or live user-settings read was used.

## Latest verification update — 2026-12-02

| Check                                       | Result                      |
| ------------------------------------------- | --------------------------- |
| Focused D2 theme screen tests               | PASS — 1 suite, 10 tests    |
| Full Jest suite (`npm test -- --runInBand`) | PASS — 17 suites, 247 tests |
| Jest failures                               | 0                           |
| Snapshots                                   | 0                           |

The 247-test result is the latest verified full-suite run and supersedes earlier full-suite counts in this report. Earlier dated results are retained as historical records.

The D2 screen test environment was corrected to mock AsyncStorage, Supabase, Expo Router Link, and MaterialCommunityIcons. The component-gallery theme assertion now selects the theme switch by its expected state, rather than assuming only one Switch is rendered. These changes are test-only; no production component behavior was changed for this fix.

## Hosted authentication and authenticated-screen verification — 2026-12-02

| Check                                       | Result                                                                                             |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Supabase environment variable names         | PASS — `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_KEY` confirmed without printing values |
| Client key safety review                    | PASS — no service-role or secret-key reference found in reviewed client source                     |
| Hosted Supabase connectivity/authentication | BLOCKED — no approved non-production project/test account/authorization available                  |
| Normal login/session restoration            | NOT RUN — credentials and session were not invented or requested in chat                           |
| Authenticated Home visual evidence          | BLOCKED — no genuine authenticated session                                                         |
| Authenticated Sources visual evidence       | BLOCKED — no genuine authenticated session                                                         |
| Authenticated Settings visual evidence      | BLOCKED — no genuine authenticated session                                                         |

The owner must provide the approved isolated project, dedicated account/inbox, and
explicit limited-test authorization through the secure project process before these
checks can be run. No hosted request, account mutation, email, password, or financial
record operation was performed.

## Additional Android route evidence — 2026-12-02

| Route                 | Light                                                       | Dark                                                       | Result                                     |
| --------------------- | ----------------------------------------------------------- | ---------------------------------------------------------- | ------------------------------------------ |
| Public Delete Account | `d2-android-delete-account-public-light-api36-20261202.png` | `d2-android-delete-account-public-dark-api36-20261202.png` | PASS — genuine Light/Dark render inspected |
| Not Found             | `d2-android-not-found-light-api36-20261202.png`             | `d2-android-not-found-dark-api36-20261202.png`             | PASS — genuine Light/Dark render inspected |

Both pairs were captured from the installed APK on `WPT_API36_Lite`, Android API 36,
at 320×640. No authenticated or component-gallery evidence was inferred from these
public routes.

## Expo Doctor resolution — 2026-12-02

The project-local `expo-doctor` binary is absent, so the earlier plain `npx
expo-doctor` invocation hung while resolving the package. The standalone diagnostic
was then run ephemerally with `expo-doctor@1.21.9`, without changing package manifests
or dependencies:

`npx.cmd --yes --package expo-doctor@latest expo-doctor`

Result: **PASS — 21/21 checks passed, no issues detected.**
