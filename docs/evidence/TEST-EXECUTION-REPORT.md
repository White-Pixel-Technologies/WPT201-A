# D2/D5/D6/D9 Test Execution Report

**Report date:** 2026-12-01

| Command                                                | Result                                                                        |
| ------------------------------------------------------ | ----------------------------------------------------------------------------- |
| Targeted D9/theme tests                                | PASS — 2 suites, 21 tests                                                     |
| D2-focused theme and screen tests                      | PASS — 3 suites, 16 tests                                                     |
| Focused D5/D6 auth, validation, and localization tests | PASS — 4 suites, 89 tests                                                     |
| `npm test -- --runInBand`                              | PASS — 17 suites, 207 tests                                                   |
| `npx tsc --noEmit`                                     | PASS                                                                          |
| `npm run lint`                                         | PASS                                                                          |
| `git diff --check`                                     | PASS                                                                          |
| `npx expo-doctor`                                      | PASS — 21/21 checks                                                           |
| `npm run build` / `npx expo export --platform web`     | PASS                                                                          |
| `npx expo export --platform android`                   | PASS                                                                          |
| `npx expo config --type public --json`                 | PASS; SDK 57 automatic interface style and light/dark splash config validated |
| `npm run format:check`                                 | FAIL — 60 repository-wide formatting warnings outside the changed-file set    |
| Targeted Prettier check                                | PASS — D2 source, test, and evidence files                                    |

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

## Latest local execution — 2026-12-01

| Command                                                                   | Result                                                                         |
| ------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| D2-focused Jest selectors                                                 | PASS — 3 suites, 16 tests                                                      |
| Focused D5/D6 auth, validation, and localization selectors                | PASS — 4 suites, 89 tests                                                      |
| `npm test -- --runInBand`                                                 | PASS — 17 suites, 207 tests                                                    |
| `npx tsc --noEmit`                                                        | PASS                                                                           |
| `npm run lint`                                                            | PASS                                                                           |
| Targeted `npx prettier --check` on changed D2 source, tests, and evidence | PASS                                                                           |
| `npx expo-doctor`                                                         | PASS — 21/21 checks                                                            |
| `npx expo config --type public --json`                                    | PASS — automatic interface style and Light/Dark splash configuration validated |
| `npx expo export --platform web`                                          | PASS                                                                           |
| `npx expo export --platform android`                                      | PASS — JavaScript bundle export only                                           |
| `git diff --check`                                                        | PASS                                                                           |

The browser rendered Signup with an unset stored preference while its emulated system scheme changed Dark → Light → Dark; input fill/border colors updated immediately. Four local web screenshots cover Signup and Forgot Password in explicit Light and Dark modes at a 1024×768 CSS viewport. No native build/device test or splash screenshot was performed.

All Auth calls in Jest are mocked. Expo CLI output included public environment variable names only; no values were requested, manually inspected, printed, or recorded. No Supabase project was accessed and no live Auth or email test was performed.
