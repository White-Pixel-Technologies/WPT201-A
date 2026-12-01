# D5 + D6 Professional Code and Quality Review

**Review date:** 2026-12-01
**Repository:** `White-Pixel-Technologies/WPT201-A`
**Workspace:** `C:\Projects\WPT201-A-Delta`
**Branch / HEAD:** `fix/d5-welcome-signup-recovery` / `d34374c`
**Review scope:** Welcome, Signup, Forgot Password, Reset Password, associated session/auth/verification code, tests, localization, screenshots, and release state.
**Change boundary:** Local auth source/tests and this report have since been updated. No Supabase configuration/data, screenshots, backups, Git refs, GitHub PRs, or Planka cards were modified by the follow-up.

## 1. Executive summary

D5 and D6 have local UI, validation, localization, and deterministic mocked-test coverage. Signup Option B is implemented: signed-in users remain on Check Email while other auth-route guards remain active. Verification routes reject insufficient proof, recovery-specific checks remain in place, and Reset Password prevents duplicate updates. Hosted Supabase behavior remains unverified.

The review also found items that prevent safe closure:

- The verification and reset routes remove callback credentials from browser URL state after capture; the initial request carrying query credentials may still be visible to hosting logs.
- The reset route does not handle a PKCE `?code=` callback. The installed Supabase client is configured with `detectSessionInUrl: false` and inherits `flowType: 'implicit'`; the hosted email-template flow is unknown.
- A Signup response that establishes a session now remains on Check Email under the selected Option B behavior; hosted Signup/session behavior is unverified.
- Offline detection is fail-closed for auth actions while connectivity is checking or unknown.
- Reset Password displays the enforced allowed-character rule and prevents duplicate update submissions.
- Several evidence filenames are misleading, cropped, or byte-identical duplicates. The five recent UI-only D6 screenshots are visually valid as previews, not backend evidence.
- PO approval, authorized non-production Supabase access, live verification, and release review/acceptance are outstanding.

### Final status

| Task                         | Verdict                                            | Reason                                                                                                                                                                                                                           |
| ---------------------------- | -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D5 - Welcome & Signup        | **BLOCKED — PO DECISION REQUIRED**                 | Option B, Check Email guard behavior, resend coverage, and verification callback checks pass locally. D5-02 must not be marked Ready for Review until PO approval is recorded; hosted Signup/email verification is also blocked. |
| D6 - Forgot & Reset Password | **LOCAL REVIEW AVAILABLE; D6-03 EXTERNAL BLOCKER** | Local callback, password-policy, connectivity, duplicate-update, and safe-error tests pass. No hosted token-flow or recovery verification is evidenced.                                                                          |

Neither task is **READY FOR CLOSURE** or **CLOSED**. No critical-severity issue was confirmed; the security and flow findings below are material and should be addressed before authorized live verification.

## 2. Requirements review

### Sources and confidence

No approved D5/D6 BRD, PRD, design specification, or task acceptance document was present in `docs/`. `docs/README.md` describes the expected project documentation but does not contain these feature requirements. The local `D5-PO-REVIEW.md`, `D6-PO-REVIEW.md`, and `LIVE-SUPABASE-TEST-PLAN.md` provide the available acceptance statements, but they are review/preparation documents and do not claim approval. D5 PR #80 and D6 PR #67 provide additional implementation history; neither proves PO acceptance or hosted behavior. GitHub issue searches for the feature wording returned no matching issue.

Accordingly, the matrix below is based on the local acceptance documents, README route/configuration notes, current tests, and PR history. Requirements that depend on the missing approved specification or hosted Auth configuration are explicitly marked as partial or blocked rather than assumed.

### D5 - Welcome & Signup

| Requirement                                                                                                                                | Status                     | Implementation and evidence                                                                                                                                                                                                                                           |
| ------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Welcome offers Signup/Login and Terms/Privacy links with company credit.                                                                   | PASS                       | `src/app/(auth)/welcome.tsx:7-47`; `src/components/PrivacyPolicyLink.tsx:7-23`; screen tests and light/dark screenshots.                                                                                                                                              |
| Signup validates required name/email/password, 40-character trimmed name, email shape/254-character limit, and password rules before auth. | PASS                       | `src/lib/signupValidation.ts:21-67`; `Signup.handleSignup` at `src/app/(auth)/signup.tsx:28-38`; unit and component tests.                                                                                                                                            |
| Signup normalizes email before sending it to Auth and Check Email.                                                                         | PASS                       | `src/app/(auth)/signup.tsx:40-54`; `src/lib/session.tsx:210-225` normalizes again. Component test asserts normalized mock input and route param. Actual Supabase request remains mocked.                                                                              |
| Password visibility, loading, duplicate prevention, generic failure, and offline blocking are present.                                     | PASS (local behavior)      | `src/app/(auth)/signup.tsx:15-60, 130-205`; test cases cover visibility, loading/duplicate submission, generic error, and offline behavior.                                                                                                                           |
| Signup without a session and Signup that establishes a session reach Check Email; resend/back paths behave as intended.                    | PASS (local behavior)      | Signup passes normalized email; tests cover both session states, root guard, countdown, connectivity, resend loading/duplicates, feedback/errors, email display, and links. Hosted Auth remains unverified.                                                           |
| Light/dark theme and localization are complete for the reviewed auth screens.                                                              | PARTIAL                    | Screens use `useTheme()` and English dictionary keys. `src/i18n/en.json` is the only locale; no other locale or approved translation glossary was found. Tests cover Welcome contrast and legal pages, not every auth control in both themes.                         |
| Password confirmation is required on Signup.                                                                                               | PASS (not applicable)      | The reviewed Signup screen has one password field and no confirmation field. No local acceptance source requires Signup confirmation. Reset Password does require confirmation.                                                                                       |
| Signup email confirmation, actual Auth response, email delivery, session creation, and redirect work against the hosted project.           | BLOCKED BY EXTERNAL ACCESS | A local ignored `.env` exists, but its contents were not read and it does not establish hosted settings. Tests mock Auth. Team Lead/project-owner authorization, approved non-production project, inbox, redirect allow-list, and confirmation settings are required. |

### D6 - Forgot & Reset Password

| Requirement                                                                                                                                     | Status                     | Implementation and evidence                                                                                                                                                                                                             |
| ----------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Forgot Password validates, bounds, trims, and lowercases email before submitting.                                                               | PASS                       | `src/app/(auth)/forgot-password.tsx:20-46, 91-106`; `src/lib/session.tsx:274-281` trims the value. Component tests cover malformed/overlong input and normalization.                                                                    |
| User-visible confirmation does not disclose whether an account exists or whether Auth returned an error.                                        | PASS (UI contract only)    | `src/app/(auth)/forgot-password.tsx:39-58`; `src/lib/session.tsx:274-284`. Tests verify returned auth errors still produce the same generic confirmation. Delivery is not proven.                                                       |
| Offline/unknown, loading, and duplicate Forgot requests are handled.                                                                            | PASS (local behavior)      | `src/app/(auth)/forgot-password.tsx`; tests cover offline/unknown, loading, and duplicate prevention. Network detection is fail-closed for auth actions.                                                                                |
| Recovery hash tokens are accepted only with `type=recovery`; `token_hash` is verified as a recovery OTP; ordinary sessions do not unlock reset. | PARTIAL                    | `src/app/(public)/reset-password.tsx:45-144`. Mock tests cover recovery hash, token_hash success, wrong type, and no ordinary-session fallback. URL credential cleanup and live token acceptance are unverified.                        |
| Determine whether the hosted recovery template requires a PKCE `?code=` callback.                                                               | NOT VERIFIED               | The local client does not configure PKCE or exchange `?code=` (`src/lib/supabase.ts:24-30`; `src/app/(public)/reset-password.tsx:45-144`). Hosted flow is unknown; do not implement PKCE without confirmation.                          |
| Invalid/expired/rejected recovery links display a safe local failure state.                                                                     | PASS (local)               | `src/app/(public)/reset-password.tsx:45-53, 105-127`; component tests cover direct and returned verification errors, failed recovery sessions, and generic invalid-link feedback. Actual provider expiry behavior remains NOT VERIFIED. |
| Password policy, confirmation, offline/unknown guard, update, duplicate prevention, failures, and post-update navigation work.                  | PASS (local behavior)      | `src/app/(public)/reset-password.tsx`; tests cover four checklist rules, offline/unknown, update loading/duplicates, safe returned/thrown failures, and mocked success navigation. A real update is not verified.                       |
| Correct hosted email delivery, recovery redirect, token format, update, and post-reset sign-in.                                                 | BLOCKED BY EXTERNAL ACCESS | A local ignored `.env` is not evidence of hosted settings. Live tests were not run, hosted email template/redirect allow-list are unknown, and the local SMTP service intercepts rather than delivers.                                  |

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
- `CheckEmail` displays the normalized address, rate-limits resends with a 60-second countdown, prevents duplicate resends, and blocks resend while offline or connectivity is unknown. Tests cover countdown completion, resend loading/duplicates, success/error feedback, email display, and navigation.
- Email is carried in the Check Email route query parameter and rendered to the user (`signup.tsx:52-55`, `check-email.tsx:77`). This is not a password/token leak, but it does put an email address in the browser URL/history; decide whether that is acceptable under project privacy/analytics policy.
- Local Supabase config has `enable_confirmations: false` (`supabase/config.jsonc:254-262`), so local Signup can establish a session. The root guard now preserves Check Email under selected Option B while leaving other auth routes guarded. Hosted confirmation settings remain unknown.

## 4. D6 source review

### Forgot Password

- Email is normalized before validation and submission; malformed, empty, and over-254-character values are rejected before calling the session wrapper (`src/app/(auth)/forgot-password.tsx:20-47`).
- The component deliberately sets the same generic submitted state after either a resolved error or success (`forgot-password.tsx:39-58`), limiting account enumeration through the UI. The UI cannot prove delivery.
- A ref blocks concurrent requests; loading disables the button and field. Offline state prevents request and is communicated through the root banner and handler message.
- The action exposes busy/disabled `accessibilityState`; the generic confirmation is an alert/live region. Component tests assert both. Device screen-reader announcements remain unverified (`forgot-password.tsx`).

### Reset Password and Supabase compatibility

- Installed package versions were read from `node_modules`: `@supabase/supabase-js` **2.119.0**, `@supabase/auth-js` **2.119.0**. `package.json` declares `@supabase/supabase-js` as `^2.119.0`.
- In the installed Auth JS source, the default `flowType` is `'implicit'`; the option supports `'pkce'`. `exchangeCodeForSession` exists, but its implementation requires the matching verifier when the client is using PKCE.
- `src/lib/supabase.ts:24-30` sets persistent storage and `detectSessionInUrl: false`, but does not set `flowType`. The route manually parses URL hash tokens and `token_hash` (`src/app/(public)/reset-password.tsx:56-112`) and does not read or exchange `?code=`.
- Hash recovery requires both tokens and `type=recovery`, then calls `setSession`; `token_hash` is passed to `verifyOtp` with the fixed `'recovery'` type. If the optional query type exists and is not `recovery`, the route rejects it. A generic existing session is not used as fallback.
- The local Auth config is not proof of hosted behavior. `supabase/config.jsonc:189-194` sets a localhost `site_url` and a localhost allow-list entry; source redirects are fixed to `https://wpt201a.pages.dev/verify` and `/reset-password` (`src/constants/urls.ts:1-6`). The local email service is an interception/testing server (`config.jsonc:118-126`), and local email confirmations are disabled. The hosted template format and redirect allow-list must be confirmed before live verification.
- The reset route catches thrown token verification and password-update errors and presents translated generic states. It does not log the token or password. It navigates to `/` after the mocked update succeeds (`src/app/(public)/reset-password.tsx:146-180`).

## 5. Code-quality findings

### F-01 - Recovery credentials are scrubbed locally; initial query logging remains possible

- **Severity:** Medium (security/privacy).
- **Location:** `src/app/(public)/reset-password.tsx:56-80, 89-112`; `src/app/(public)/verify.tsx:52-77, 86-116`.
- **Status:** Fixed locally. Both routes capture callback values, remove token/error callback parameters and the fragment, and preserve unrelated query values. Regression tests verify cleanup. The browser cannot prevent the initial request carrying query credentials from appearing in hosting logs.

### F-02 - PKCE recovery callbacks are unsupported and hosted format is unknown

- **Severity:** High (functional release blocker if hosted Auth sends PKCE callbacks).
- **Location:** `src/lib/supabase.ts:24-30`; `src/app/(public)/reset-password.tsx:45-144`; `src/constants/urls.ts:1-6`.
- **Problem:** The route does not parse `code` or invoke `exchangeCodeForSession`. The installed SDK supports the method, but a code exchange requires a verifier from a PKCE-configured client; this client inherits the implicit default. The current test intentionally asserts that a `code` parameter is rejected (`src/__tests__/d5AuthScreens.test.tsx:652-663`).
- **Impact:** A hosted recovery email that redirects with `?code=` reaches the invalid-link state, so the user cannot reset a password. It is not possible to determine whether this is the hosted behavior from repository files.
- **Recommended fix:** First have the project owner confirm the hosted email template/recovery format, PKCE configuration, and redirect allow-list. Then implement only the matching flow (including verifier persistence, one-time exchange, callback cleanup, and failure cases) or keep the existing token formats if the hosted configuration is confirmed to use them. Do not enable PKCE speculatively.
- **External authorization required:** Yes - project-owner confirmation of the hosted Auth flow and approved non-production testing.

### F-03 - Session-bearing Signup Check Email routing (RESOLVED LOCALLY)

- **Severity:** Medium (configuration-dependent navigation defect).
- **Location:** `src/app/(auth)/signup.tsx:44-56`; `src/app/_layout.tsx:48-57`; `src/lib/session.tsx:91-131`; `supabase/config.jsonc:254-262`.
- **Selected behavior:** Option B — a successful Signup continues to Check Email even when a session is established.
- **Status:** Implemented locally. The root guard permits signed-in users to remain on Check Email only; other auth-route redirects are regression-tested. Signup tests cover success with and without a session state and assert the normalized email.
- **Limitation:** Hosted confirmation settings and actual session creation remain unverified. Formal Product Owner acceptance remains pending; no PO approval is claimed.

### F-04 - Unknown network state is treated as online (FIXED LOCALLY)

- **Severity:** Medium (offline behavior reliability).
- **Location:** `src/lib/useNetworkStatus.ts:4-19`.
- **Status:** Fixed locally. Network state begins as checking, failed/indeterminate checks become unknown, and auth actions require confirmed online state. Hook and screen tests cover unknown/offline handling. Device-level network behavior was not tested.

### F-05 - Reset password checklist omits an enforced character rule (FIXED LOCALLY)

- **Severity:** Medium (validation clarity/accessibility).
- **Location:** `src/app/(public)/reset-password.tsx:35-43, 158-165, 236-267`; `src/i18n/en.json` key `reset.req.chars`.
- **Status:** Fixed locally by sharing the password-check helper and displaying all four enforced requirements. The existing password policy was not changed; local tests cover the allowed-character rule. PO approval of the policy remains pending.

### F-06 - Other-session sign-out errors are silently ignored (FIXED LOCALLY)

- **Severity:** Medium (security expectation/operational handling).
- **Location:** `src/lib/session.tsx:286-305`.
- **Status:** Fixed locally as best-effort handling. Returned/thrown revocation errors emit a safe warning; local tests ensure no password or provider detail is logged. Actual hosted revocation remains unverified.

### F-07 - Email verification error description is decoded twice (FIXED LOCALLY)

- **Severity:** Low (malformed callback can reject/crash route effect).
- **Location:** `src/app/(public)/verify.tsx:38-47, 57-65`.
- **Status:** Fixed locally. Callback-provided descriptions are not decoded twice or shown to the user; malformed-description coverage verifies generic failure feedback and URL cleanup.

### Other observations (not confirmed defects)

- `src/lib/session.tsx:97-111` asynchronously reads AsyncStorage from the auth listener without handling a rejection from `AsyncStorage.getItem`. This can produce an unhandled rejection if storage fails during a session event; consider a local catch and a safe state fallback.
- Check Email puts the address in the route query (`signup.tsx:52-55`). This is expected for the current UX but should be reviewed against URL/analytics privacy policy.
- Reset Password now uses a ref-based submission lock and exposes busy/disabled accessibility state during update. The checking indicator's accessible label and device screen-reader behavior have not been independently tested.

## 6. Security review

### Findings

| Severity           | Finding                                                                                                                     | Status                                                                        |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Medium             | Callback credentials are removed from browser URL state after capture (F-01).                                               | Fixed and covered locally; initial query requests may appear in hosting logs. |
| High (conditional) | Hosted PKCE recovery may not work because the route does not exchange `?code=` and client is implicit-flow (F-02).          | Hosted flow remains unknown; not tested live.                                 |
| Medium             | Signup-established session no longer redirects away from Check Email; unrelated auth redirects remain active (F-03).        | Fixed and covered locally; hosted session creation is unverified.             |
| Medium             | Offline/unknown network state fails closed for auth actions (F-04).                                                         | Fixed and covered locally; device behavior is untested.                       |
| Low                | Verification errors use generic feedback; unsupported callback types and ordinary sessions do not prove email verification. | Fixed and covered locally.                                                    |

### Controls observed

- Supabase client reads `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_KEY`; no service-role key or hard-coded credential was found in the reviewed application source. `EXPO_PUBLIC_*` values are public client configuration, not secrets.
- A local `.env` is present and ignored by Git. Its contents were not read or printed; no secret values were included in reports.
- Reviewed D5/D6 UI code does not log passwords, access tokens, refresh tokens, token hashes, or callback query values.
- Signup displays generic auth failure feedback. Forgot Password presents the same confirmation for resolved success/error and for thrown errors, avoiding account-existence disclosure through this UI.
- Reset Password does not accept a generic existing session as recovery proof. Hash-token flow requires `type=recovery`; query token hashes are verified using the recovery OTP type.
- Verify Email accepts implicit hash callbacks only when the type is `signup` or `email`, and a pre-existing session alone does not produce a verified state.
- Reset Password uses a synchronous ref lock for password update, exposes busy/disabled accessibility state, and maps returned/thrown update failures to generic feedback.
- The current screenshot set contains placeholder `preview@example.invalid` data and masked local password entries; no real email, token, or password was visible.
- The screenshot-preview test harness is no longer present in the workspace; the previous task's temporary HTML directory was also removed. The review found no active preview route that invokes Supabase automatically. Current auth tests mock the Supabase client and make no live requests.

## 7. Test review and results

### Tests run during this review

| Command                                                                                                                                                                      | Result                                                                                                                                                                                |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm test -- --runInBand src/__tests__/d5AuthScreens.test.tsx src/lib/__tests__/signupValidation.test.ts src/lib/__tests__/session.test.tsx src/i18n/__tests__/i18n.test.ts` | **PASS** - 4 suites, 87 tests passed.                                                                                                                                                 |
| `npm test -- --runInBand`                                                                                                                                                    | **PASS** - 16 suites, 199 tests passed; 0 snapshots.                                                                                                                                  |
| `npx tsc --noEmit`                                                                                                                                                           | **PASS** - exit code 0.                                                                                                                                                               |
| `npm run lint`                                                                                                                                                               | **PASS** - Expo ESLint exited successfully.                                                                                                                                           |
| `npx expo-doctor`                                                                                                                                                            | **PASS** - 21/21 checks.                                                                                                                                                              |
| `npm run build` / `npx expo export --platform android`                                                                                                                       | **PASS** - web and Android exports completed.                                                                                                                                         |
| `npx expo config --type public`                                                                                                                                              | **PASS** - SDK 57 public configuration resolved.                                                                                                                                      |
| `git diff --check`                                                                                                                                                           | **PASS** - exit code 0; Git emitted line-ending conversion warnings for existing modified files, not whitespace errors. This command does not inspect untracked Markdown/screenshots. |
| Targeted Prettier on all modified/untracked TypeScript, TSX, JSON, and Markdown files (excluding preserved backups)                                                          | **PASS** - all matched files formatted.                                                                                                                                               |

No live Supabase request was made. Auth calls in component tests are mocked. These results establish local deterministic behavior only.

### Coverage review

Covered in `src/__tests__/d5AuthScreens.test.tsx` and `src/lib/__tests__/signupValidation.test.ts`:

- Welcome links, visible consent/credit, flattened CTA styles, and primary-color contrast in both themes.
- Signup required-field validation, normalized email passed to mock auth and Check Email route, password visibility, loading, duplicate guard, generic auth error, offline blocking, and no auto-submit when connectivity returns.
- Signup name limit, email malformed/overlong, password letter/number/length/ASCII policy, and offline validation helper.
- Forgot invalid/overlong email, normalization, generic result after returned/thrown errors, offline/unknown state, loading, and duplicate request guard.
- Reset ordinary-session rejection, no `?code=` exchange, recovery hash type requirement, token_hash recovery verification, wrong OTP type, URL cleanup, invalid/expired/error handling, password mismatch/policy/offline/unknown state, update loading/duplicate/error/success behavior, and the four-row checklist.
- Verify Email accepts explicit signup/email token-hash and implicit callbacks, rejects recovery-type hash callbacks and ordinary sessions, scrubs callback values, and navigates to Login after success.

Gaps:

- `useSession`/Supabase methods are mocked in screen tests; there is no deterministic unit test of the actual `SessionProvider.signUp`, `resetPassword`, or `updatePassword` request payloads and error mappings.
- No local component test proves a live hosted `verifyOtp`/`setSession` outcome or email delivery.
- There is no full integration test that instantiates the production Supabase client, SessionProvider, and Expo Router together; component/root guard tests use mocks.
- Screen-reader and device-level connectivity behavior have not been independently tested.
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

`D6-PO-REVIEW.md` references the five verified filenames and labels them UI-only. The live test plan has been updated to distinguish current local test results from hosted verification; the existing UI-only screenshot evidence remains explicitly non-live.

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
- A transient live-browser screenshot was reviewed during the audit but not saved. Expo web routes were inspected at 320x568, 390x844, 430x932, and 1024x768; no horizontal overflow was found. A clipped Signup password-visibility control at 320px was fixed with `minWidth: 0` and verified to fit. Signup remains vertically scrollable at the short viewport. Wide-screen form sizing has no approved design criterion and remains NOT VERIFIED; browser checks do not prove native safe-area or soft-keyboard behavior.

## 9. Translation and accessibility review

### Translation

- Auth UI strings are predominantly resolved through `t()` from `src/i18n/en.json`, including Signup, Check Email, Forgot Password, Reset Password, and error states.
- `src/i18n/__tests__/i18n.test.ts` validates auth keys, fallback behavior, placeholder substitution, duplicate keys, and non-empty strings. The current test asserts 290 translation keys.
- Only English is present. No second locale or approved glossary was found; therefore translations are complete only for the repository's available locale.
- D5 PO review explicitly requests approval of three Signup strings (`signup.subtitle`, `signup.loading`, `signup.login.prompt`). Approval has not been received.
- The live test plan has stale screenshot-status text as noted above; this is a documentation accuracy issue, not a code defect.

### Accessibility

- Welcome CTAs have button roles and translated labels. Signup inputs have labels, keyboard progression, password visibility labels, alert semantics, and explicit busy/disabled state.
- Forgot and Reset provide input labels, error alert semantics, and explicit busy/disabled state on in-flight actions. Forgot Password's generic success confirmation is also exposed as an alert/live region; Reset's checking indicator has a translated accessibility label. Reset has no password visibility control.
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
- A local `.env` exists but is ignored and was not read; `.env.example` contains placeholder values.

### History and PR context

- D5 branch commits after its local main base:
  - `b552523 fix(d5): restore welcome and signup recovery flow`
  - `ab09503 chore(lint): remove unused theme variable`
  - `98e67ea test(d5): cover global offline banner on auth routes`
- D6 PR #67, “D6: Send new link button text, move forgot-password texts to en.json …”, is closed and merged to `main` on 2026-11-28 (`d2f1caf` merge; PR head `ac14f35`). Its 3 changed files were Forgot Password, `en.json`, and i18n tests. This merged PR is not evidence of live D6 verification.
- D5 PR #80, “D5: Complete auth localization and navigation improvements”, is closed and merged to `main` on 2026-11-30. Its body states PO approval was not claimed and notes the original Sprint 1 Helping Document/G1-G9 requirements were not present. It does not include the current `fix/d5-welcome-signup-recovery` follow-up commits.
- Current worktree changes include D5/D6 changes and pre-existing unrelated D2/D9/theme/dependency/evidence modifications and backups. Preserve them; do not treat the combined dirty worktree as one release change without owner review.

### Recommended release approach

Do not submit the current dirty worktree as one release change. After fixes, PO review, and live-test authorization:

1. Reconcile the current branch with the latest authorized base using the team's normal review process; do not assume the local tracking ref is current without an authorized fetch.
2. Isolate D5 changes and D6 follow-up changes into separately reviewable change sets. Keep the shared session/test changes explicit and avoid including unrelated offline-banner/onboarding/component-test edits.
3. Have reviewers verify each diff and the evidence filenames; treat PR #67 as already merged and do not duplicate it.
4. Perform approved non-production auth verification and obtain explicit PO acceptance before release or task-card closure.

No Git, GitHub, or Planka mutation was performed during this review.

## 11. Critical defects and prioritized recommendations

No Critical issue was confirmed. Recommended order:

1. **P1 / D6 compatibility:** Confirm hosted Auth flow/template and redirect allow-list. Implement PKCE only if the confirmed hosted flow requires it; do not guess or test production.
2. **P1 / Hosted verification:** Obtain explicit Team Lead authorization and the approved non-production project/test account before any hosted Signup, email, recovery, update, or sign-in test.
3. **P2 / D5 acceptance:** Product Owner review/acceptance of Option B implementation and requested Signup wording remains pending.
4. **P2 / D6 acceptance:** Product Owner review of local behavior, password policy, and the documented hosted-flow limitation remains pending.
5. **P3 / Accessibility:** Checking-indicator screen-reader behavior and device-level accessibility/network behavior are not independently validated.
6. **P3 / Release evidence:** Preserve screenshots and backups; do not represent local previews or mocked tests as backend evidence.

## 12. PO acceptance readiness

- **D5:** D5-02 is BLOCKED and must not be marked Ready for Review until the Product Owner records the approved Signup behavior. Option B is user-selected, implemented, and locally tested, but not PO-approved. Hosted verification and official closure are separately pending.
- **D6:** Locally ready for Product Owner review of the implementation and documented limitation. Hosted recovery-flow compatibility and live verification remain unconfirmed; formal approval and official closure remain pending.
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

| Closure item                        | D5                                   | D6                                                                 | Owner/status                                                        |
| ----------------------------------- | ------------------------------------ | ------------------------------------------------------------------ | ------------------------------------------------------------------- |
| Implementation review               | PO decision required; D5-02 blocked  | Local behavior available for PO review                             | D5 status must not be promoted before written PO decision.          |
| Automated tests                     | Pass locally                         | Pass locally                                                       | 16 suites / 199 tests in latest full run.                           |
| TypeScript                          | Pass                                 | Pass                                                               | `npx tsc --noEmit`.                                                 |
| ESLint                              | Pass                                 | Pass                                                               | `npm run lint`.                                                     |
| Targeted formatting                 | Pass for changed files               | Pass for changed files                                             | Current task's changed source and evidence files were checked.      |
| Evidence                            | UI previews available; no live proof | Five new UI-only captures verified; invalid-link capture available | Preserve UI/live distinction.                                       |
| Product Owner approval              | Pending                              | Pending                                                            | Requires PO.                                                        |
| Team Lead authorization             | Pending                              | Pending                                                            | Required before live auth tests.                                    |
| Approved live Supabase verification | Not run                              | Not run                                                            | Requires approved non-production project/account/template/redirect. |
| PR review/merge                     | D5 follow-up not submitted           | PR #67 already merged; follow-up not submitted                     | Requires authorized reviewer/release action.                        |
| Planka status/closure               | Pending                              | Pending                                                            | External action; not performed.                                     |

## 15. Follow-up files changed

The current local follow-up changed the following auth source/tests and D5/D6 evidence:

- `src/app/(public)/reset-password.tsx`
- `src/app/(public)/verify.tsx`
- `src/__tests__/d5AuthScreens.test.tsx`
- `docs/evidence/d5-d6/D5-PO-REVIEW.md`
- `docs/evidence/d5-d6/D6-PO-REVIEW.md`
- `docs/evidence/d5-d6/D5-D6-FULL-REVIEW.md`
- `docs/evidence/d5-d6/LIVE-SUPABASE-TEST-PLAN.md`
- `docs/evidence/TEST-EXECUTION-REPORT.md`
- `docs/evidence/REMAINING-DEPENDENCY-AND-APPROVAL-REGISTER.md`
- `docs/evidence/REQUIREMENT-TRACEABILITY-MATRIX.md`
- `docs/evidence/SCREENSHOT-EVIDENCE-INDEX.md`
- `docs/evidence/PO-REVIEW-CHECKLIST.md`
- `docs/evidence/D2-D5-D6-D9-COMPLETION-REPORT.md`
- `docs/evidence/D2-FINAL-REPORT.md`
- `docs/evidence/D9-FINAL-REPORT.md`

No Supabase configuration/data, screenshots, backups, Git refs, GitHub PRs, or Planka cards were changed. Other existing worktree changes remain preserved.

## Implementation follow-up - 2026-12-01

The following table supersedes the earlier open-finding status for this implementation run. Original severities are retained.

| Finding                                                          | Original severity                | Result and fix                                                                                                                                                                                                                                                                                                         | Changed files                                                                                                                                                                                                | Regression test                                                                                                                                                          | Verification                                                                                     | Remaining limitation                                                                                                             |
| ---------------------------------------------------------------- | -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| F-01 - Callback credentials remain in URL                        | Medium                           | **Fixed locally.** Added a shared callback cleanup helper that preserves safe query parameters while removing auth callback keys and the fragment after route capture.                                                                                                                                                 | `src/lib/authCallbackUrl.ts`; `src/app/(public)/reset-password.tsx`; `src/app/(public)/verify.tsx`; `src/__tests__/d5AuthScreens.test.tsx`                                                                   | Reset hash cleanup; Reset token_hash cleanup before `verifyOtp`; Verify error callback cleanup.                                                                          | Full Jest suite passed; targeted Prettier passed.                                                | Removing the URL after app load cannot prevent the initial request URL from appearing in hosting/server logs.                    |
| F-02 - PKCE callback unsupported; hosted flow unknown            | High (conditional)               | **Not changed.** The installed client remains implicit-flow with `detectSessionInUrl: false`; no speculative PKCE or code exchange was added. Existing negative regression coverage remains.                                                                                                                           | No application change; findings recorded in both review documents.                                                                                                                                           | Existing `does not treat a PKCE code as recovery in the implicit-flow client configuration` test remains passing.                                                        | Installed Supabase JS/Auth JS 2.119.0 and current PKCE documentation checked; full suite passed. | Team Lead/project owner must confirm hosted template, flow, verifier, and redirect allow-list.                                   |
| F-03 - Session-bearing Signup may redirect away from Check Email | Medium (configuration-dependent) | **Fixed locally for selected Option B.** Successful Signup stays on Check Email when a session is established; other auth routes retain existing guard behavior.                                                                                                                                                       | `src/app/(auth)/signup.tsx` (existing routing); `src/app/_layout.tsx`; D5 PO review.                                                                                                                         | Tests cover Signup with/without session state, Check Email guard across onboarding states, and redirect from another auth route.                                         | Full Jest suite and focused D5/D6 tests pass.                                                    | Formal PO acceptance and hosted confirmation/session behavior remain unverified.                                                 |
| F-04 - Unknown network state treated as online                   | Medium                           | **Fixed locally.** Network state now starts as `checking`, treats missing/failed detection as `unknown`, considers only confirmed connectivity online, and ignores stale initial results after a listener update. Auth/network-dependent actions remain blocked; the global banner distinguishes unknown from offline. | `src/lib/useNetworkStatus.ts`; `src/components/ui/OfflineBanner.tsx`; `src/app/_layout.tsx`; `src/lib/useSafeSave.ts`; `src/i18n/en.json`; `src/i18n/__tests__/i18n.test.ts`; network and auth screen tests. | Hook tests cover initial checking, rejected query, indeterminate/event state, and stale query race; auth screen test verifies unknown status message and blocked Signup. | Full Jest suite passed; TypeScript, ESLint, targeted Prettier, and `git diff --check` passed.    | An `unknown` state deliberately blocks actions until Expo reports a definite state; live device/network behavior was not tested. |
| F-05 - Reset checklist omits allowed-character requirement       | Medium                           | **Fixed locally.** Signup and Reset now share the same password-check helper; Reset displays all four enforced rules and marks disallowed characters. Password policy itself is unchanged.                                                                                                                             | `src/lib/signupValidation.ts`; `src/app/(auth)/signup.tsx`; `src/app/(public)/reset-password.tsx`; `src/lib/__tests__/signupValidation.test.ts`; `src/__tests__/d5AuthScreens.test.tsx`.                     | Updated checklist test asserts four rules; non-ASCII Reset input test asserts the allowed-character row is unmet and update is blocked.                                  | Full Jest suite passed; TypeScript, ESLint, targeted Prettier, and `git diff --check` passed.    | The existing ASCII-only policy remains and still requires PO approval as documented in the D6 PO review.                         |
| F-06 - Other-session sign-out errors ignored                     | Medium                           | **Fixed locally as best-effort handling.** Returned and thrown failures now emit the same safe, non-secret warning; a successful password update remains successful and no revocation guarantee is claimed.                                                                                                            | `src/lib/session.tsx`; `src/lib/__tests__/session.test.tsx`; `docs/evidence/d5-d6/D6-PO-REVIEW.md`.                                                                                                          | SessionProvider tests cover returned and thrown `signOut({ scope: 'others' })` failures and assert no password/provider detail is logged.                                | Full Jest suite passed; TypeScript, ESLint, targeted Prettier, and `git diff --check` passed.    | Hosted revocation behavior is not verified; warning is local console output and revocation remains best-effort.                  |
| F-07 - Verification error descriptions decoded twice             | Low                              | **Fixed locally.** Removed the second decoding pass and display generic expired-link feedback instead of untrusted callback descriptions.                                                                                                                                                                              | `src/app/(public)/verify.tsx`; `src/__tests__/d5AuthScreens.test.tsx`; `docs/evidence/d5-d6/D5-PO-REVIEW.md`.                                                                                                | Malformed `%` callback description test asserts no crash, generic feedback, and URL cleanup.                                                                             | Full Jest suite passed; TypeScript, ESLint, targeted Prettier, and `git diff --check` passed.    | Provider-specific error descriptions are intentionally not shown to users.                                                       |

### Post-fix verification

- Focused D5/D6 run: **4 suites passed; 87 tests passed**.
- `npm test -- --runInBand`: **16 suites passed; 199 tests passed; 0 snapshots**.
- `npx tsc --noEmit`: passed.
- `npm run lint`: passed.
- Targeted Prettier for changed source and evidence documents: passed.
- `npx expo-doctor`: **21/21 checks passed**; public Expo config and web/Android exports passed.
- `git diff --check`: passed; Git reported existing LF-to-CRLF conversion warnings.
- No live Supabase request, email delivery, password update, production credential, Git mutation, GitHub change, or Planka change was performed.

### Updated readiness

- **D5: D5-02 BLOCKED — PO DECISION REQUIRED; HOSTED TEST BLOCKED.** Option B and the narrow auth guard exception pass local tests. Do not mark Ready for Review until formal approval of the Signup behavior is recorded.
- **D6: LOCAL REVIEW AVAILABLE; D6-03 EXTERNAL BLOCKER.** Local recovery behavior and update protections pass tests. No hosted token-flow, redirect, email delivery, password recovery, or post-reset sign-in evidence exists.
- Remaining observations: AsyncStorage auth-listener rejection handling, the email address in Check Email route parameters (privacy/analytics review), and device-level accessibility/network behavior. These are not treated as verified hosted failures.

### Files changed during this implementation run

- `src/lib/authCallbackUrl.ts`
- `src/app/(public)/reset-password.tsx`
- `src/app/(public)/verify.tsx`
- `src/app/_layout.tsx`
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

## Execution follow-up — 2026-12-01

### Current repository and requirements

- Verified branch: `fix/d5-welcome-signup-recovery`; HEAD: `d34374c62231b88706ac8dae772f939a77677bbc`, matching the expected baseline.
- No approved D5/D6 BRD, PRD, technical architecture, acceptance document, or Planka card IDs were found in the repository. `docs/README.md` lists these as expected project documents but does not contain them. The requirement matrix therefore remains a trace of available local criteria and user-provided decisions, not an approved specification.
- Current local implementation and tests were inspected. A narrow Signup password-row overflow at 320px was reproduced and fixed; Forgot Password's busy/disabled and success-announcement accessibility metadata was also added and tested.
- Existing screenshots are local UI evidence. All 43 PNGs were visually inspected and hash-compared. A transient browser screenshot was reviewed but not saved; none of the files establishes hosted Auth behavior.
- Local web viewports 320x568, 390x844, 430x932, and 1024x768 were checked across the reviewed auth routes. No horizontal overflow remains. Wide-screen form sizing and native-device keyboard/safe-area behavior are not covered by an approved design criterion or device test.

### Human requests and external access

- An explicit PO decision request comparing Option A and Option B, listing the Check Email and Signup wording to confirm, is prepared in `D5-PO-REVIEW.md`. Option B remains the user-selected implementation, not PO-approved. No rationale beyond that explicit selection is represented as an approved product decision.
- A Team Lead/project-owner request for non-production authorization, current confirmation settings, actual email-template/token format, redirect allow-list, dedicated account/inbox, and test authorization is prepared in `LIVE-SUPABASE-TEST-PLAN.md`.
- Current-status comments for the D5 and D6 cards are prepared in their PO reviews. They explicitly say not to close the cards while gates remain outstanding.
- These messages/comments were not sent or posted. Available integration tools in this session exposed GitHub read access only; no Supabase, Planka, or communication integration was available. No hosted project was accessed.
- Hosted D5 tests and D6-03 are **BLOCKED — NOT RUN**. No live email, account, recovery token, password update, or sign-in was attempted.

### Current GitHub/branch preparation

- The local feature branch and `origin/fix/d5-welcome-signup-recovery` point to the same HEAD. No open PR was found for this branch.
- The latest remote `main` observed read-only is `6354e7f35bc12fd97d66251d845d3fc386edd18f`. The feature branch's common ancestor with the local `origin/main` tracking ref is `45961e2887e3d2ecb2642a84d9d62859b9bfd9db`; remote `main` has moved on since that base. Integration with current `main` is needed before a future PR. No fetch, rebase, merge, or push was performed.
- The recent mainline work reviewed is in separate F4/F7/font-documentation areas; no direct D5/D6 path collision was identified from the available PR summaries. This is not a conflict-free guarantee: the worktree is dirty and includes separate D2/theme and D9 changes, so an authorized integration must first be reviewed and any change sets separated.
- No staging, commit, push, merge, PR creation, or card closure was performed.

### Latest verification and completion gate

- Focused D5/D6: 4 suites, 87 tests passed (an earlier screen-only run is historical).
- Full Jest: 16 suites, 199 tests passed.
- TypeScript, ESLint, targeted Prettier, Expo Doctor (21/21), and `git diff --check`: passed; `git diff --check` reports line-ending conversion warnings only.
- Local test results and external blockers are detailed in `TEST-EXECUTION-REPORT.md` and `REMAINING-DEPENDENCY-AND-APPROVAL-REGISTER.md`.
- D5 and D6 remain **not officially complete**. PO acceptance, authorized hosted verification, and confirmed Planka closure are still required.
