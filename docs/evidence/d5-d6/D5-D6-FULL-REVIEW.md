# D5 + D6 Professional Code and Quality Review

**Review date:** 2026-12-01
**Repository:** `White-Pixel-Technologies/WPT201-A`
**Workspace:** `C:\Projects\WPT201-A-Delta`
**Branch / HEAD:** `fix/d5-welcome-signup-recovery` / `98e67ea`
**Review scope:** Welcome, Signup, Forgot Password, Reset Password, associated session/auth/verification code, tests, localization, screenshots, and release state.
**Change boundary:** No application source, existing screenshots, backups, Git refs, GitHub PRs, or Planka cards were modified. This report is the only file created by this review.

## 1. Executive summary

D5 and D6 have substantial local UI, validation, localization, and mocked-test coverage. The observed implementation normalizes Signup and Forgot Password emails, validates local input, prevents duplicate Signup/Forgot submissions, provides generic auth-layer feedback, and uses recovery-specific proof instead of accepting an ordinary current session on the reset route.

The review also found items that prevent safe closure:

- The verification and reset routes consume tokens from URL fragments/query parameters but do not remove those credentials from browser history/address state.
- The reset route does not handle a PKCE `?code=` callback. The installed Supabase client is configured with `detectSessionInUrl: false` and inherits `flowType: 'implicit'`; the hosted email-template flow is unknown.
- A Signup response that establishes a session can conflict with the root auth guard and redirect away from Check Email when onboarding is incomplete. Local Supabase config disables email confirmations, making this path relevant to local configuration; hosted behavior is unverified.
- Offline detection starts optimistically online and silently retains that state if the network-state query fails.
- Reset Password enforces an ASCII-only character rule that is not represented in its visible three-row checklist.
- Several evidence filenames are misleading, cropped, or byte-identical duplicates. The five recent UI-only D6 screenshots are visually valid as previews, not backend evidence.
- PO approval, authorized non-production Supabase access, live verification, and release review/acceptance are outstanding.

### Final status

| Task                         | Verdict              | Reason                                                                                                                                                                                          |
| ---------------------------- | -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D5 - Welcome & Signup        | **NEEDS CODE FIXES** | Recovery-token URL hygiene applies to the signup verification route; Check Email routing is conditional on whether Signup creates a session. Live behavior and PO acceptance remain unverified. |
| D6 - Forgot & Reset Password | **NEEDS CODE FIXES** | Recovery credentials remain in the URL, PKCE is unsupported if the hosted flow uses it, and the password checklist omits an enforced rule. Live flow and PO acceptance remain unverified.       |

Neither task is **READY FOR CLOSURE** or **CLOSED**. No critical-severity issue was confirmed; the security and flow findings below are material and should be addressed before authorized live verification.

## 2. Requirements review

### Sources and confidence

No approved D5/D6 BRD, PRD, design specification, or task acceptance document was present in `docs/`. `docs/README.md` describes the expected project documentation but does not contain these feature requirements. The local `D5-PO-REVIEW.md`, `D6-PO-REVIEW.md`, and `LIVE-SUPABASE-TEST-PLAN.md` provide the available acceptance statements, but they are review/preparation documents and do not claim approval. D5 PR #80 and D6 PR #67 provide additional implementation history; neither proves PO acceptance or hosted behavior. GitHub issue searches for the feature wording returned no matching issue.

Accordingly, the matrix below is based on the local acceptance documents, README route/configuration notes, current tests, and PR history. Requirements that depend on the missing approved specification or hosted Auth configuration are explicitly marked as partial or blocked rather than assumed.

### D5 - Welcome & Signup

| Requirement                                                                                                                                | Status                     | Implementation and evidence                                                                                                                                                                                                                                                   |
| ------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Welcome offers Signup/Login and Terms/Privacy links with company credit.                                                                   | PASS                       | `src/app/(auth)/welcome.tsx:7-47`; `src/components/PrivacyPolicyLink.tsx:7-23`; screen tests and light/dark screenshots.                                                                                                                                                      |
| Signup validates required name/email/password, 40-character trimmed name, email shape/254-character limit, and password rules before auth. | PASS                       | `src/lib/signupValidation.ts:21-67`; `Signup.handleSignup` at `src/app/(auth)/signup.tsx:28-38`; unit and component tests.                                                                                                                                                    |
| Signup normalizes email before sending it to Auth and Check Email.                                                                         | PASS                       | `src/app/(auth)/signup.tsx:40-54`; `src/lib/session.tsx:210-225` normalizes again. Component test asserts normalized mock input and route param. Actual Supabase request remains mocked.                                                                                      |
| Password visibility, loading, duplicate prevention, generic failure, and offline blocking are present.                                     | PASS (local behavior)      | `src/app/(auth)/signup.tsx:15-60, 130-205`; test cases cover visibility, loading/duplicate submission, generic error, and offline behavior.                                                                                                                                   |
| Signup success reaches Check Email and its resend/back paths behave as intended.                                                           | PARTIAL                    | Signup routes to Check Email at `src/app/(auth)/signup.tsx:44-56`; `src/app/(auth)/check-email.tsx:10-115` implements a timer, offline guard, resend, and links. Tests do not exercise resend/timer/error behavior or Signup with a real session; see findings F-03 and T-02. |
| Light/dark theme and localization are complete for the reviewed auth screens.                                                              | PARTIAL                    | Screens use `useTheme()` and English dictionary keys. `src/i18n/en.json` is the only locale; no other locale or approved translation glossary was found. Tests cover Welcome contrast and legal pages, not every auth control in both themes.                                 |
| Password confirmation is required on Signup.                                                                                               | PASS (not applicable)      | The reviewed Signup screen has one password field and no confirmation field. No local acceptance source requires Signup confirmation. Reset Password does require confirmation.                                                                                               |
| Signup email confirmation, actual Auth response, email delivery, session creation, and redirect work against the hosted project.           | BLOCKED BY EXTERNAL ACCESS | No `.env` is present; only placeholder `.env.example` exists. Tests mock Auth. Team Lead/project-owner authorization, approved non-production project, inbox, redirect allow-list, and confirmation settings are required.                                                    |

### D6 - Forgot & Reset Password

| Requirement                                                                                                                                     | Status                      | Implementation and evidence                                                                                                                                                                                                                                                                                 |
| ----------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Forgot Password validates, bounds, trims, and lowercases email before submitting.                                                               | PASS                        | `src/app/(auth)/forgot-password.tsx:20-46, 91-106`; `src/lib/session.tsx:274-281` trims the value. Component tests cover malformed/overlong input and normalization.                                                                                                                                        |
| User-visible confirmation does not disclose whether an account exists or whether Auth returned an error.                                        | PASS (UI contract only)     | `src/app/(auth)/forgot-password.tsx:39-58`; `src/lib/session.tsx:274-284`. Tests verify returned auth errors still produce the same generic confirmation. Delivery is not proven.                                                                                                                           |
| Offline, loading, and duplicate Forgot requests are handled.                                                                                    | PASS (local behavior)       | `src/app/(auth)/forgot-password.tsx:20-59, 106-122`; tests cover offline, loading, duplicate prevention. Network detection itself has the fail-open limitation in F-04.                                                                                                                                     |
| Recovery hash tokens are accepted only with `type=recovery`; `token_hash` is verified as a recovery OTP; ordinary sessions do not unlock reset. | PARTIAL                     | `src/app/(public)/reset-password.tsx:45-144`. Mock tests cover recovery hash, token_hash success, wrong type, and no ordinary-session fallback. URL credential cleanup and live token acceptance are unverified.                                                                                            |
| PKCE `?code=` callback is exchanged only for a valid recovery callback.                                                                         | FAIL (callback unsupported) | `src/app/(public)/reset-password.tsx:45-144` has no `code` parameter or exchange call. Installed Auth JS 2.119.0 supports `exchangeCodeForSession`, but the configured client does not configure PKCE and disables automatic URL detection (`src/lib/supabase.ts:24-30`). Hosted flow is unknown; see F-02. |
| Invalid/expired/rejected recovery links display a safe failure state.                                                                           | PARTIAL                     | Direct query errors and thrown verification failures are handled at `src/app/(public)/reset-password.tsx:45-53, 105-127`; returned `{ error }` is also handled. Tests cover a direct error and thrown verification failure, but lack a returned-error case and live expiry verification.                    |
| Password policy, confirmation, offline guard, update, and post-update navigation work.                                                          | PARTIAL                     | `src/app/(public)/reset-password.tsx:35-43, 146-180, 236-280`; mocked success routes to `/`. The visible checklist omits the enforced ASCII rule (F-05); update rejection/loading/duplicate behavior is not adequately tested; a real update is not verified.                                               |
| Correct hosted email delivery, recovery redirect, token format, update, and post-reset sign-in.                                                 | BLOCKED BY EXTERNAL ACCESS  | `.env` is absent, live tests were not run, hosted email template/redirect allow-list are unknown, and the local SMTP service intercepts rather than delivers.                                                                                                                                               |

## 3. D5 source review

### Welcome and navigation

- `Welcome` uses Expo Router `Link` destinations for Signup/Login and the shared legal component. Both CTA links carry button roles and labels (`src/app/(auth)/welcome.tsx:17-43`).
- Legal copy is centralized in `PrivacyPolicyLink` and uses theme colors (`src/components/PrivacyPolicyLink.tsx:7-23`).
- The welcome screen intentionally does not render the existing `welcome.subtitle` key; no local source established that a tagline is required.
- Login trims (but does not lowercase) email and validates required fields, length, and format (`src/app/(auth)/login.tsx:50-73`). Signup specifically lowercases email as required by the local D5 review.
- `safeRedirectPath` blocks protocol-relative redirects and excludes auth destinations, but its validation is a simple string-prefix allow-list (`src/lib/routing.ts:5-20`). No D5/D6 screen currently passes a user-controlled external URL to it. Do not treat it as a general URL sanitizer without further tests.

### Signup and Check Email

- `Signup.handleSignup` validates before the Auth call, trims the name, lowercases the email, uses a synchronous ref lock, sets loading, maps failures to a generic translated message, and navigates to Check Email on a `null` error (`src/app/(auth)/signup.tsx:28-60`).
- The name, email, and password fields have labels, keyboard progression, and input limits; password visibility uses translated show/hide accessibility labels (`src/app/(auth)/signup.tsx:79-160`).
- `CheckEmail` displays the normalized address, rate-limits resends with a 60-second countdown, prevents duplicate resends, and blocks resend while offline (`src/app/(auth)/check-email.tsx:18-61, 75-115`). Resend behavior is not covered by the current auth screen tests.
- Email is carried in the Check Email route query parameter and rendered to the user (`signup.tsx:52-55`, `check-email.tsx:77`). This is not a password/token leak, but it does put an email address in the browser URL/history; decide whether that is acceptable under project privacy/analytics policy.
- Local Supabase config has `enable_confirmations: false` (`supabase/config.jsonc:254-262`). A Signup can therefore establish a session in this configuration. The root route guard redirects a logged-in user whose onboarding is incomplete away from auth routes (`src/app/_layout.tsx:48-57`), so the Check Email route can be bypassed if the Signup response emits a session. The hosted confirmation setting is unknown; see F-03.

## 4. D6 source review

### Forgot Password

- Email is normalized before validation and submission; malformed, empty, and over-254-character values are rejected before calling the session wrapper (`src/app/(auth)/forgot-password.tsx:20-47`).
- The component deliberately sets the same generic submitted state after either a resolved error or success (`forgot-password.tsx:39-58`), limiting account enumeration through the UI. The UI cannot prove delivery.
- A ref blocks concurrent requests; loading disables the button and field. Offline state prevents request and is communicated through the root banner and handler message.
- The action has an accessibility role and visible text, but does not explicitly expose a busy/disabled `accessibilityState`; the loading state is text-based (`forgot-password.tsx:106-122`).

### Reset Password and Supabase compatibility

- Installed package versions were read from `node_modules`: `@supabase/supabase-js` **2.119.0**, `@supabase/auth-js` **2.119.0**. `package.json` declares `@supabase/supabase-js` as `^2.119.0`.
- In the installed Auth JS source, the default `flowType` is `'implicit'`; the option supports `'pkce'`. `exchangeCodeForSession` exists, but its implementation requires the matching verifier when the client is using PKCE.
- `src/lib/supabase.ts:24-30` sets persistent storage and `detectSessionInUrl: false`, but does not set `flowType`. The route manually parses URL hash tokens and `token_hash` (`src/app/(public)/reset-password.tsx:56-112`) and does not read or exchange `?code=`.
- Hash recovery requires both tokens and `type=recovery`, then calls `setSession`; `token_hash` is passed to `verifyOtp` with the fixed `'recovery'` type. If the optional query type exists and is not `recovery`, the route rejects it. A generic existing session is not used as fallback.
- The local Auth config is not proof of hosted behavior. `supabase/config.jsonc:189-194` sets a localhost `site_url` and a localhost allow-list entry; source redirects are fixed to `https://wpt201a.pages.dev/verify` and `/reset-password` (`src/constants/urls.ts:1-6`). The local email service is an interception/testing server (`config.jsonc:118-126`), and local email confirmations are disabled. The hosted template format and redirect allow-list must be confirmed before live verification.
- The reset route catches thrown token verification and password-update errors and presents translated generic states. It does not log the token or password. It navigates to `/` after the mocked update succeeds (`src/app/(public)/reset-password.tsx:146-180`).

## 5. Code-quality findings

### F-01 - Recovery credentials are not scrubbed from callback URLs

- **Severity:** Medium (security/privacy).
- **Location:** `src/app/(public)/reset-password.tsx:56-80, 89-112`; `src/app/(public)/verify.tsx:52-77, 86-116`.
- **Problem:** The routes read recovery/verification credentials from `window.location.hash` or query parameters and call `setSession`/`verifyOtp`, but do not replace the current URL or remove the sensitive fragment/query. The Supabase client explicitly disables automatic URL session detection (`src/lib/supabase.ts:29`), and the manual handlers do not perform equivalent URL cleanup.
- **Impact:** Access/refresh tokens in a fragment, and one-time recovery token hashes in query parameters, can remain visible in browser address/history after callback processing. This increases exposure on shared devices and through browser tooling; query tokens may also be included in request/telemetry logs depending on hosting.
- **Recommended fix:** After safely capturing the callback values, remove credential-bearing hash/query fields from browser history using the router/platform-supported history replacement flow. Keep only non-sensitive route parameters. Add tests proving URL cleanup and that tokens are not logged or retained in navigation state.
- **External authorization required:** No code authorization; live verification still requires the approved non-production environment.

### F-02 - PKCE recovery callbacks are unsupported and hosted format is unknown

- **Severity:** High (functional release blocker if hosted Auth sends PKCE callbacks).
- **Location:** `src/lib/supabase.ts:24-30`; `src/app/(public)/reset-password.tsx:45-144`; `src/constants/urls.ts:1-6`.
- **Problem:** The route does not parse `code` or invoke `exchangeCodeForSession`. The installed SDK supports the method, but a code exchange requires a verifier from a PKCE-configured client; this client inherits the implicit default. The current test intentionally asserts that a `code` parameter is rejected (`src/__tests__/d5AuthScreens.test.tsx:652-663`).
- **Impact:** A hosted recovery email that redirects with `?code=` reaches the invalid-link state, so the user cannot reset a password. It is not possible to determine whether this is the hosted behavior from repository files.
- **Recommended fix:** First have the project owner confirm the hosted email template/recovery format, PKCE configuration, and redirect allow-list. Then implement only the matching flow (including verifier persistence, one-time exchange, callback cleanup, and failure cases) or keep the existing token formats if the hosted configuration is confirmed to use them. Do not enable PKCE speculatively.
- **External authorization required:** Yes - project-owner confirmation of the hosted Auth flow and approved non-production testing.

### F-03 - Signup session can redirect away from Check Email

- **Severity:** Medium (configuration-dependent navigation defect).
- **Location:** `src/app/(auth)/signup.tsx:44-56`; `src/app/_layout.tsx:48-57`; `src/lib/session.tsx:91-131`; `supabase/config.jsonc:254-262`.
- **Problem:** Signup always routes to Check Email when `signUp` returns no error. The root guard routes logged-in users with incomplete onboarding away from auth routes. Local Auth config disables email confirmation, a setup in which Signup may return a session. The existing component test mocks `useSession` and does not exercise the real auth listener/root guard together.
- **Impact:** In a configuration that returns a session, the user may be redirected into onboarding instead of seeing Check Email. The hosted confirmation setting is unknown, so the hosted occurrence is not verified.
- **Recommended fix:** Confirm the intended product behavior for confirmation-disabled Signup. Either allow Check Email as a safe logged-in route or explicitly route session-bearing Signup directly to the intended onboarding destination; add a combined SessionProvider/root-navigation regression test for both session/no-session outcomes.
- **External authorization required:** Team Lead/project owner must confirm hosted email-confirmation settings; code-level routing fix does not require credentials.

### F-04 - Unknown network state is treated as online

- **Severity:** Medium (offline behavior reliability).
- **Location:** `src/lib/useNetworkStatus.ts:4-19`.
- **Problem:** `isOnline` starts as `true`; if `Network.getNetworkStateAsync()` rejects, the empty catch leaves it true. Screens can therefore enable auth submission when connectivity is unknown. A request can also be submitted before the first network result resolves.
- **Impact:** The UI can violate the stated offline guard and attempt Signup/Forgot/Reset requests while offline or when network detection fails.
- **Recommended fix:** Represent connectivity as `unknown | online | offline`, or use a fail-closed initial state for auth actions until detection resolves. Surface detection failure safely and test initial/offline/error transitions.
- **External authorization required:** No.

### F-05 - Reset password checklist omits an enforced character rule

- **Severity:** Medium (validation clarity/accessibility).
- **Location:** `src/app/(public)/reset-password.tsx:35-43, 158-165, 236-267`; `src/i18n/en.json` key `reset.req.chars`.
- **Problem:** Reset requires printable ASCII via `hasAllowedCharacters`, but renders only length, letter, and number checklist rows. The existing `reset.req.chars` translation is not rendered. A password can satisfy all displayed rows but still fail with the generic password-rule message.
- **Impact:** Users are not told which visible requirement remains unmet; this is inconsistent with Signup, which displays the allowed-character row.
- **Recommended fix:** Share the password policy/checklist helper between Signup and Reset and display all enforced rules, or remove the ASCII-only restriction only after an approved policy decision.
- **External authorization required:** Product Owner approval if changing the password policy; not required to correct a display/policy mismatch while preserving policy.

### F-06 - Other-session sign-out errors are silently ignored

- **Severity:** Medium (security expectation/operational handling).
- **Location:** `src/lib/session.tsx:286-305`.
- **Problem:** After `updateUser` succeeds, the code calls `signOut({ scope: 'others' })` but ignores the returned `{ error }`; only thrown exceptions are caught. The comment states that other sessions are signed out, but Auth-returned failures still cause the wrapper to report success.
- **Impact:** If the project relies on invalidating other sessions after a password change, the result is best-effort and unobservable; users/tests cannot distinguish it from successful revocation.
- **Recommended fix:** Inspect the returned error and either surface/log a safe non-secret warning or document the operation as best-effort and avoid promising revocation. Test both successful and returned-error outcomes.
- **External authorization required:** No code authorization; confirming hosted session-revocation behavior requires approved live testing.

### F-07 - Email verification error description is decoded twice

- **Severity:** Low (malformed callback can reject/crash route effect).
- **Location:** `src/app/(public)/verify.tsx:38-47, 57-65`.
- **Problem:** `useLocalSearchParams` and `URLSearchParams.get()` provide decoded values, then the route calls `decodeURIComponent` again. A decoded value containing an invalid percent sequence can throw inside the async effect; that branch has no enclosing catch.
- **Impact:** A malformed or specially formed verification error URL can leave the route in a rejected effect instead of showing the safe invalid-link state.
- **Recommended fix:** Avoid the second decode, or safely handle decode errors and always fall back to the generic translated error without exposing provider details. Add malformed `error_description` coverage.
- **External authorization required:** No.

### Other observations (not confirmed defects)

- `src/lib/session.tsx:97-111` asynchronously reads AsyncStorage from the auth listener without handling a rejection from `AsyncStorage.getItem`. This can produce an unhandled rejection if storage fails during a session event; consider a local catch and a safe state fallback.
- Check Email puts the address in the route query (`signup.tsx:52-55`). This is expected for the current UX but should be reviewed against URL/analytics privacy policy.
- The reset update button disables while loading, but the handler has no ref-based submission lock; current UI events normally observe the disabled state after render. Add an explicit duplicate-update test/guard if the callback can be invoked through another event source.
- Reset has no password-visibility toggle, and its checking indicator has no explicit accessible label. Forgot/Reset actions also expose less explicit busy/disabled accessibility state than Signup. These are quality/accessibility gaps, not evidence of an auth bypass.

## 6. Security review

### Findings

| Severity           | Finding                                                                                                            | Status                                                         |
| ------------------ | ------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------- |
| Medium             | Recovery/verification credentials remain in URL state after processing (F-01).                                     | Confirmed from source; no live exploit or credential was used. |
| High (conditional) | Hosted PKCE recovery may not work because the route does not exchange `?code=` and client is implicit-flow (F-02). | Confirmed capability gap; hosted flow is unknown.              |
| Medium             | Offline detection can fail open and allow a request when status is unknown (F-04).                                 | Confirmed from source.                                         |
| Low                | Verification error URL can be double-decoded and throw (F-07).                                                     | Confirmed edge case from source; no external request required. |

### Controls observed

- Supabase client reads `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_KEY`; no service-role key or hard-coded credential was found in the reviewed application source. `EXPO_PUBLIC_*` values are public client configuration, not secrets.
- `.env` is absent; `.env.example` contains placeholders only. No secret values were read or printed.
- Reviewed D5/D6 UI code does not log passwords, access tokens, refresh tokens, token hashes, or callback query values.
- Signup displays generic auth failure feedback. Forgot Password presents the same confirmation for resolved success/error and for thrown errors, avoiding account-existence disclosure through this UI.
- Reset Password does not accept a generic existing session as recovery proof. Hash-token flow requires `type=recovery`; query token hashes are verified using the recovery OTP type.
- The current screenshot set contains placeholder `preview@example.invalid` data and masked local password entries; no real email, token, or password was visible.
- The screenshot-preview test harness is no longer present in the workspace; the previous task's temporary HTML directory was also removed. The review found no active preview route that invokes Supabase automatically. Current auth tests mock the Supabase client and make no live requests.

## 7. Test review and results

### Tests run during this review

| Command                                                                                 | Result                                                                                                                                                                                |
| --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm test -- --runInBand`                                                               | **PASS** - 11 suites, 142 tests passed; 0 snapshots.                                                                                                                                  |
| `npx tsc --noEmit`                                                                      | **PASS** - exit code 0.                                                                                                                                                               |
| `npm run lint`                                                                          | **PASS** - Expo ESLint exited successfully.                                                                                                                                           |
| `git diff --check`                                                                      | **PASS** - exit code 0; Git emitted line-ending conversion warnings for existing modified files, not whitespace errors. This command does not inspect untracked Markdown/screenshots. |
| Targeted Prettier on task-relevant D5/D6 source, test, and existing review docs         | **PASS** - all matched files formatted.                                                                                                                                               |
| Broader targeted Prettier invocation that also included unchanged `src/lib/supabase.ts` | **FAIL** - only `src/lib/supabase.ts` was reported. It is not modified in the worktree; no formatting change was made.                                                                |

No live Supabase request was made. Auth calls in component tests are mocked. These results establish local deterministic behavior only.

### Coverage review

Covered in `src/__tests__/d5AuthScreens.test.tsx` and `src/lib/__tests__/signupValidation.test.ts`:

- Welcome links, visible consent/credit, flattened CTA styles, and primary-color contrast in both themes.
- Signup required-field validation, normalized email passed to mock auth and Check Email route, password visibility, loading, duplicate guard, generic auth error, offline blocking, and no auto-submit when connectivity returns.
- Signup name limit, email malformed/overlong, password letter/number/length/ASCII policy, and offline validation helper.
- Forgot invalid/overlong email, normalization, generic result after a returned error, offline state, loading, and duplicate request guard.
- Reset ordinary-session rejection, no `?code=` exchange, recovery hash type requirement, token_hash recovery verification, wrong OTP type, direct expired-link error, password mismatch/policy/offline, mocked successful update/navigation, thrown token-verification error, and the intentional three-row checklist.

Gaps:

- `useSession`/Supabase methods are mocked in screen tests; there is no deterministic unit test of the actual `SessionProvider.signUp`, `resetPassword`, or `updatePassword` request payloads and error mappings.
- No Reset test covers a resolved `verifyOtp` error object, rejected `setSession`, URL credential scrubbing, or duplicate recovery verification under remount/Strict Mode.
- No Reset test verifies loading/duplicate password-update submission or update-error responses; the successful update test proves only mocked navigation.
- No Check Email test exercises countdown completion, resend input, offline resend, duplicate resend, Auth error, or back navigation.
- No integrated test covers the root auth guard racing with Signup when Supabase returns a session.
- No test validates the hosted redirect URL, hosted email template, email delivery, actual token expiry, backend password update, or post-reset sign-in.
- Light/dark screenshots exist for many D5 screens, but D6-specific ready/loading/mismatch dark-mode behavior is not tested.

## 8. Screenshot and evidence review

### Inventory and method

Inspected all **43 PNGs** under `docs/evidence/d5-d6/` by visual review, with SHA-256 comparison to identify exact duplicate images. The 5 recent D6 captures below render the real screen components with deterministic local preview state; they are not screenshots of a completed Supabase operation. No test or screenshot invoked Auth.

### Five recent D6 screenshots

| Filename                                                  | Review                                                                                                                    |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `d6-ui-only-reset-password-ready-preview-full.png`        | Full form controls are visible and readable. Ready state is locally injected; this does not prove a valid recovery token. |
| `d6-ui-only-reset-password-loading-preview.png`           | Loading label is visible. This is a deterministic UI state; no update call or password change occurred.                   |
| `d6-ui-only-reset-password-password-mismatch-preview.png` | Mismatch message and masked local values are visible. No real password is present.                                        |
| `d6-ui-only-reset-password-offline-preview-full.png`      | Offline alert, reset form, and disabled Update action are visible. This is offline UI preview only.                       |
| `d6-ui-only-forgot-password-full-preview.png`             | Full Forgot form and navigation link are visible; no request was submitted.                                               |

All five are **673 x 1406 px**. The app-rendered column occupies only part of the screenshot canvas, leaving a white gutter; controls remain readable. The earlier `d6-ui-only-reset-password-offline-preview.png` is visibly malformed (content collapsed into a narrow column) and must not be cited. The earlier non-full ready preview is less well framed; the `-full` capture is preferred.

`D6-PO-REVIEW.md` references the five verified filenames and labels them UI-only. `LIVE-SUPABASE-TEST-PLAN.md:72-75` is stale: it says no ready screenshot was safely available and omits the new UI-only screenshot evidence. This review run did not modify that plan.

### Other evidence findings

- D5 Welcome light/dark and Signup default/required/invalid-email/password-policy previews show the expected screens. The email in Check Email captures is `preview@example.invalid`; it is not evidence of delivery or account creation.
- D5 Signup offline capture shows the offline banner and disabled action, but includes a scrollbar and does not show all lower-page legal content in the captured viewport. The older `d5-signup-validation-ui-preview-top.png` is cropped and should not be used as complete state evidence.
- Existing D5 Terms/Privacy captures show the top viewport and scrollbar, not the full scrollable legal documents. They contain policy text, not user data.
- D6 invalid/expired-link capture `d6-reset-invalid-link.png` is readable. `d6-reset-invalid-link-ui-preview.png` is clipped/collapsed horizontally and should not be used as a complete capture.
- `d6-forgot-password.png` shows only a cropped top portion of a wider page. `d6-forgot-password-ui-preview-top.png` and `d6-forgot-password-ui-preview-scroll-bottom-full.png` are separate partial captures; neither alone is the complete screen.
- Misleading filenames:
  - `d6-completion-reset-ready-ui-preview.png` actually shows the invalid-link state.
  - `d6-completion-forgot-loading-ui-preview.png` is byte-identical to the generic confirmation image, not a loading state.
  - `d6-completion-forgot-offline-ui-preview.png` is byte-identical to the invalid-email image, not an offline state.
- Exact duplicate pairs/groups confirmed by SHA-256:
  - `d6-completion-forgot-generic-confirmation-ui-preview.png`, `d6-completion-forgot-generic-confirmation-ui-preview-captured.png`, and `d6-completion-forgot-loading-ui-preview.png` are identical files.
  - `d6-completion-forgot-invalid-email-ui-preview.png` and `d6-completion-forgot-offline-ui-preview.png` are identical files.
- No screenshot proves backend signup, email delivery, recovery-token acceptance, password update, or successful post-reset sign-in.

## 9. Translation and accessibility review

### Translation

- Auth UI strings are predominantly resolved through `t()` from `src/i18n/en.json`, including Signup, Check Email, Forgot Password, Reset Password, and error states.
- `src/i18n/__tests__/i18n.test.ts` validates auth keys, fallback behavior, placeholder substitution, duplicate keys, and non-empty strings. The current test asserts 290 translation keys.
- Only English is present. No second locale or approved glossary was found; therefore translations are complete only for the repository's available locale.
- D5 PO review explicitly requests approval of three Signup strings (`signup.subtitle`, `signup.loading`, `signup.login.prompt`). Approval has not been received.
- The live test plan has stale screenshot-status text as noted above; this is a documentation accuracy issue, not a code defect.

### Accessibility

- Welcome CTAs have button roles and translated labels. Signup inputs have labels, keyboard progression, password visibility labels, alert semantics, and explicit busy/disabled state.
- Forgot and Reset provide input labels and error alert semantics. Their action controls do not explicitly provide the same busy/disabled state metadata as Signup; Reset's checking spinner has no accessible label and Reset has no password visibility control.
- Check Email resend has button role and explicit disabled/busy state; feedback uses alert semantics.
- Automated accessibility review is component-prop based, not VoiceOver/TalkBack or browser screen-reader testing. No manual assistive-technology test was run.

## 10. Git and release review

### Initial state recorded at review start

- `Get-Location`: `C:\Projects\WPT201-A-Delta`
- Git root: `C:\Projects\WPT201-A-Delta`
- Branch: `fix/d5-welcome-signup-recovery`
- HEAD: `98e67ea test(d5): cover global offline banner on auth routes`
- `HEAD...@{upstream}` divergence: `0 0` (local branch matches the existing `origin/fix/d5-welcome-signup-recovery` tracking ref; no fetch was performed).
- Worktree was already dirty. `git status` listed these tracked files as modified:
  - `src/__tests__/d5AuthScreens.test.tsx`
  - `src/app/(auth)/forgot-password.tsx`
  - `src/app/(auth)/signup.tsx`
  - `src/app/(public)/reset-password.tsx`
  - `src/app/(tabs)/sources.tsx`
  - `src/app/component-test.tsx`
  - `src/app/onboarding/currency.tsx`
  - `src/app/onboarding/name.tsx`
  - `src/app/onboarding/source.tsx`
  - `src/components/ui/InlineError.tsx`
  - `src/lib/session.tsx`
- `InlineError.tsx` was reported modified by status but did not appear in the textual `git diff` output during review.
- Untracked before this review: the existing D5/D6 PO review and live-test-plan documents; all 43 evidence PNGs listed in this directory; and backups `src/__tests__/d5AuthScreens.test.tsx.d6-backup` and `src/app/(public)/reset-password.tsx.d6-before-verification-fix`. These were preserved.
- No `.env` file was present; `.env.example` contains placeholder values.

### History and PR context

- D5 branch commits after its local main base:
  - `b552523 fix(d5): restore welcome and signup recovery flow`
  - `ab09503 chore(lint): remove unused theme variable`
  - `98e67ea test(d5): cover global offline banner on auth routes`
- D6 PR #67, “D6: Send new link button text, move forgot-password texts to en.json …”, is closed and merged to `main` on 2026-11-28 (`d2f1caf` merge; PR head `ac14f35`). Its 3 changed files were Forgot Password, `en.json`, and i18n tests. This merged PR is not evidence of live D6 verification.
- D5 PR #80, “D5: Complete auth localization and navigation improvements”, is closed and merged to `main` on 2026-11-30. Its body states PO approval was not claimed and notes the original Sprint 1 Helping Document/G1-G9 requirements were not present. It does not include the current `fix/d5-welcome-signup-recovery` follow-up commits.
- Current uncommitted D5/D6-related diffs include the shared auth test file, Signup, Forgot Password, Reset Password, and `src/lib/session.tsx`. The same test file covers both tasks; `session.tsx` is shared auth infrastructure.
- The worktree also contains modified non-auth source files (Sources, Component Test, and three onboarding screens) concerning global offline-banner placement, plus the status-only `InlineError.tsx` entry. These changes must not be accidentally included in D5/D6 release changes without owner review.
- Release work is mixed: D5 commits are on a D5-named branch, while D6 follow-up modifications are uncommitted on that branch. The current change set also contains the five non-auth source files above, PO/test-plan documents, screenshots, and backups.

### Recommended release approach

Do not submit the current dirty worktree as one release change. After fixes, PO review, and live-test authorization:

1. Reconcile the current branch with the latest authorized base using the team's normal review process; do not assume the local tracking ref is current without an authorized fetch.
2. Isolate D5 changes and D6 follow-up changes into separately reviewable change sets. Keep the shared session/test changes explicit and avoid including unrelated offline-banner/onboarding/component-test edits.
3. Have reviewers verify each diff and the evidence filenames; treat PR #67 as already merged and do not duplicate it.
4. Perform approved non-production auth verification and obtain explicit PO acceptance before release or task-card closure.

No Git, GitHub, or Planka mutation was performed during this review.

## 11. Critical defects and prioritized recommendations

No Critical issue was confirmed. Recommended order:

1. **P1 / Security:** Remove access/refresh token fragments and token-hash query values from browser history after callback extraction/verification (F-01). Add regression coverage.
2. **P1 / D6 functionality:** Obtain hosted Auth flow/template/redirect confirmation. If the project uses PKCE, implement the correctly configured PKCE recovery flow and tests; otherwise document the verified token-based flow. Do not guess or test production (F-02).
3. **P1 / D5 navigation:** Define expected Check Email behavior when Signup returns a session; align root guard and screen navigation and test the session/no-session cases (F-03).
4. **P2 / Offline:** Treat network status as unknown until measured and prevent auth actions when unknown; handle state-query failure visibly (F-04).
5. **P2 / Password UX:** Make Reset's visible checklist match all enforced password rules and share policy logic to prevent drift (F-05).
6. **P2 / Session security:** Inspect and test the returned error from `signOut({ scope: 'others' })`; accurately state whether revocation is guaranteed (F-06).
7. **P2 / Reliability:** Remove double decoding of verification error parameters and test malformed callback values (F-07).
8. **P2 / Tests:** Add cases for resolved OTP errors, rejected `setSession`, reset loading/duplicate/update-error behavior, Check Email resend, URL cleanup, and root/session navigation. Keep all existing tests.
9. **P3 / Evidence/docs:** Preserve all existing captures, but correct or explicitly exclude mislabeled/cropped evidence in future review packets. Update the stale D6 live-test-plan screenshot statement after approval to edit that document.
10. **P3 / Accessibility:** Add explicit action state metadata and an accessible label for Reset verification loading; verify with platform screen readers.

## 12. PO acceptance readiness

- **D5:** Review materials exist, but formal acceptance is **not ready** until the conditional Check Email/session route is resolved or accepted, security URL cleanup is addressed, and the PO reviews the implementation and requested strings. No PO approval is recorded.
- **D6:** Review materials and the five new UI-only screenshots exist, but formal acceptance is **not ready** until URL credential handling and hosted recovery-flow compatibility are resolved, password-policy feedback is consistent, and the PO reviews the known limitations. No PO approval is recorded.
- Screenshots are visual aids only; mocked tests are local behavioral evidence only. Neither type proves backend Auth behavior.

## 13. Live verification blockers

Required before any live auth step:

- Explicit Team Lead authorization for Signup, resend, Forgot Password, recovery-link, password-update, and test-account sign-in.
- Approved isolated non-production Supabase project and secure local configuration process.
- Approved project URL and public publishable/anon key only; never use a service-role/secret key in the client.
- Dedicated test account and accessible inbox.
- Confirmation settings and actual email delivery/template status.
- Confirmed exact recovery format (implicit hash, `token_hash`, or PKCE code) and verifier behavior.
- Approved redirect URL allow-list aligned with the actual test frontend/environment. Source currently hardcodes the production Pages URL; local config is localhost-only.
- Approved test date/result handling and safe redaction of email, token, link, and password values.

Live Signup/email delivery, recovery callback acceptance, password update, and post-reset sign-in remain **NOT RUN**.

## 14. Official closure readiness

| Closure item                        | D5                                   | D6                                                                 | Owner/status                                                                  |
| ----------------------------------- | ------------------------------------ | ------------------------------------------------------------------ | ----------------------------------------------------------------------------- |
| Implementation review               | Partial                              | Partial                                                            | Local code exists; address prioritized findings.                              |
| Automated tests                     | Pass locally                         | Pass locally, with coverage gaps                                   | 11 suites / 142 tests in this review.                                         |
| TypeScript                          | Pass                                 | Pass                                                               | `npx tsc --noEmit`.                                                           |
| ESLint                              | Pass                                 | Pass                                                               | `npm run lint`.                                                               |
| Targeted formatting                 | Pass for task-relevant files         | Pass for task-relevant files                                       | Unchanged `src/lib/supabase.ts` fails its separate targeted formatting check. |
| Evidence                            | UI previews available; no live proof | Five new UI-only captures verified; invalid-link capture available | Preserve UI/live distinction.                                                 |
| Product Owner approval              | Pending                              | Pending                                                            | Requires PO.                                                                  |
| Team Lead authorization             | Pending                              | Pending                                                            | Required before live auth tests.                                              |
| Approved live Supabase verification | Not run                              | Not run                                                            | Requires approved non-production project/account/template/redirect.           |
| PR review/merge                     | D5 follow-up not submitted           | PR #67 already merged; follow-up not submitted                     | Requires authorized reviewer/release action.                                  |
| Planka status/closure               | Pending                              | Pending                                                            | External action; not performed.                                               |

## 15. Exact files changed by this review

Created only:

- `docs/evidence/d5-d6/D5-D6-FULL-REVIEW.md`

No application source, tests, prior PO documents, screenshots, backups, Git refs, GitHub PRs, or Planka cards were modified by this review. All pre-existing worktree modifications and untracked files recorded above remain preserved.

## Implementation follow-up - 2026-12-01

The following table supersedes the earlier open-finding status for this implementation run. Original severities are retained.

| Finding                                                          | Original severity                | Result and fix                                                                                                                                                                                                                                                                                                         | Changed files                                                                                                                                                                                                | Regression test                                                                                                                                                          | Verification                                                                                     | Remaining limitation                                                                                                                        |
| ---------------------------------------------------------------- | -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- |
| F-01 - Callback credentials remain in URL                        | Medium                           | **Fixed locally.** Added a shared callback cleanup helper that preserves safe query parameters while removing auth callback keys and the fragment after route capture.                                                                                                                                                 | `src/lib/authCallbackUrl.ts`; `src/app/(public)/reset-password.tsx`; `src/app/(public)/verify.tsx`; `src/__tests__/d5AuthScreens.test.tsx`                                                                   | Reset hash cleanup; Reset token_hash cleanup before `verifyOtp`; Verify error callback cleanup.                                                                          | Full Jest suite passed; targeted Prettier passed.                                                | Removing the URL after app load cannot prevent the initial request URL from appearing in hosting/server logs.                               |
| F-02 - PKCE callback unsupported; hosted flow unknown            | High (conditional)               | **Not changed.** The installed client remains implicit-flow with `detectSessionInUrl: false`; no speculative PKCE or code exchange was added. Existing negative regression coverage remains.                                                                                                                           | No application change; findings recorded in both review documents.                                                                                                                                           | Existing `does not treat a PKCE code as recovery in the implicit-flow client configuration` test remains passing.                                                        | Installed Supabase JS/Auth JS 2.119.0 and current PKCE documentation checked; full suite passed. | Team Lead/project owner must confirm hosted template, flow, verifier, and redirect allow-list.                                              |
| F-03 - Session-bearing Signup may redirect away from Check Email | Medium (configuration-dependent) | **Not changed.** Current local configuration disables email confirmation, but the intended UX for a session-bearing Signup is not defined by approved requirements.                                                                                                                                                    | No application change; limitation recorded in `docs/evidence/d5-d6/D5-PO-REVIEW.md`.                                                                                                                         | No new test; changing route behavior without the hosted confirmation setting and product decision would be speculative.                                                  | Existing Signup tests pass in the full suite.                                                    | Team Lead/project owner must confirm hosted confirmation settings and PO must confirm whether to show Check Email or proceed to onboarding. |
| F-04 - Unknown network state treated as online                   | Medium                           | **Fixed locally.** Network state now starts as `checking`, treats missing/failed detection as `unknown`, considers only confirmed connectivity online, and ignores stale initial results after a listener update. Auth/network-dependent actions remain blocked; the global banner distinguishes unknown from offline. | `src/lib/useNetworkStatus.ts`; `src/components/ui/OfflineBanner.tsx`; `src/app/_layout.tsx`; `src/lib/useSafeSave.ts`; `src/i18n/en.json`; `src/i18n/__tests__/i18n.test.ts`; network and auth screen tests. | Hook tests cover initial checking, rejected query, indeterminate/event state, and stale query race; auth screen test verifies unknown status message and blocked Signup. | Full Jest suite passed; TypeScript, ESLint, targeted Prettier, and `git diff --check` passed.    | An `unknown` state deliberately blocks actions until Expo reports a definite state; live device/network behavior was not tested.            |
| F-05 - Reset checklist omits allowed-character requirement       | Medium                           | **Fixed locally.** Signup and Reset now share the same password-check helper; Reset displays all four enforced rules and marks disallowed characters. Password policy itself is unchanged.                                                                                                                             | `src/lib/signupValidation.ts`; `src/app/(auth)/signup.tsx`; `src/app/(public)/reset-password.tsx`; `src/lib/__tests__/signupValidation.test.ts`; `src/__tests__/d5AuthScreens.test.tsx`.                     | Updated checklist test asserts four rules; non-ASCII Reset input test asserts the allowed-character row is unmet and update is blocked.                                  | Full Jest suite passed; TypeScript, ESLint, targeted Prettier, and `git diff --check` passed.    | The existing ASCII-only policy remains and still requires PO approval as documented in the D6 PO review.                                    |
| F-06 - Other-session sign-out errors ignored                     | Medium                           | **Fixed locally as best-effort handling.** Returned and thrown failures now emit the same safe, non-secret warning; a successful password update remains successful and no revocation guarantee is claimed.                                                                                                            | `src/lib/session.tsx`; `src/lib/__tests__/session.test.tsx`; `docs/evidence/d5-d6/D6-PO-REVIEW.md`.                                                                                                          | SessionProvider tests cover returned and thrown `signOut({ scope: 'others' })` failures and assert no password/provider detail is logged.                                | Full Jest suite passed; TypeScript, ESLint, targeted Prettier, and `git diff --check` passed.    | Hosted revocation behavior is not verified; warning is local console output and revocation remains best-effort.                             |
| F-07 - Verification error descriptions decoded twice             | Low                              | **Fixed locally.** Removed the second decoding pass and display generic expired-link feedback instead of untrusted callback descriptions.                                                                                                                                                                              | `src/app/(public)/verify.tsx`; `src/__tests__/d5AuthScreens.test.tsx`; `docs/evidence/d5-d6/D5-PO-REVIEW.md`.                                                                                                | Malformed `%` callback description test asserts no crash, generic feedback, and URL cleanup.                                                                             | Full Jest suite passed; TypeScript, ESLint, targeted Prettier, and `git diff --check` passed.    | Provider-specific error descriptions are intentionally not shown to users.                                                                  |

### Post-fix verification

- `npm test -- --runInBand`: **13 suites passed; 152 tests passed; 0 snapshots**.
- `npx tsc --noEmit`: passed.
- `npm run lint`: passed.
- Targeted Prettier for all code files changed in this implementation: passed.
- `git diff --check`: passed; Git reported existing LF-to-CRLF conversion warnings.
- No live Supabase request, email delivery, password update, production credential, Git mutation, GitHub change, or Planka change was performed.

### Updated readiness

- **D5: BLOCKED BY EXTERNAL DEPENDENCY.** Local callback/network fixes pass tests. F-03's hosted confirmation behavior and intended Check Email/session route remain to be confirmed; PO approval and authorized live verification remain pending.
- **D6: BLOCKED BY EXTERNAL DEPENDENCY.** Local callback, network, password checklist, and session-warning fixes pass tests. F-02 remains unresolved until hosted recovery-flow configuration is confirmed; PO approval and authorized live verification remain pending.
- The following review observations were not classified as confirmed F-01 through F-07 defects and were not changed: AsyncStorage auth-listener rejection handling, email address in Check Email route parameters, Reset duplicate-update locking, and additional accessibility metadata/assistive-technology testing.

### Files changed during this implementation run

- `src/lib/authCallbackUrl.ts`
- `src/app/(public)/reset-password.tsx`
- `src/app/(public)/verify.tsx`
- `src/lib/signupValidation.ts`
- `src/app/(auth)/signup.tsx`
- `src/lib/useNetworkStatus.ts`
- `src/components/ui/OfflineBanner.tsx`
- `src/app/_layout.tsx`
- `src/lib/useSafeSave.ts`
- `src/lib/session.tsx`
- `src/i18n/en.json`
- `src/__tests__/d5AuthScreens.test.tsx`
- `src/lib/__tests__/signupValidation.test.ts`
- `src/lib/__tests__/useNetworkStatus.test.tsx`
- `src/lib/__tests__/session.test.tsx`
- `src/i18n/__tests__/i18n.test.ts`
- `docs/evidence/d5-d6/D5-PO-REVIEW.md`
- `docs/evidence/d5-d6/D6-PO-REVIEW.md`
- `docs/evidence/d5-d6/D5-D6-FULL-REVIEW.md`

These are the files touched during this implementation run; previously modified/untracked unrelated files, screenshots, and backups remain preserved.
