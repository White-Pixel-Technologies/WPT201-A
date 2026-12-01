# D5 - Welcome and Signup Product Owner Review

**Review status:** Approval requested; no Product Owner approval has been received.
**Local implementation status:** Implemented; automated checks pass.
**Live authentication status:** Not run; blocked pending an approved non-production project and authorization.
**Official closure:** Pending PO approval, live verification, authorized PR review/merge, and task closure.

## Scope implemented

- Restored Welcome navigation to Signup and Login, consent text, Terms and Privacy links, and the company credit.
- Restored Signup with required-field, name-length, email, and password-policy validation; password visibility; a four-row requirement checklist; loading, generic error, and offline behavior; duplicate-submit prevention; and Check Email navigation.
- Signup trims and lowercases email before submission and passes the normalized address to Check Email.
- Kept a single global offline banner and prevented Signup submission while offline. Restoring connectivity does not automatically submit.
- Network-dependent actions remain blocked while connectivity is being checked or cannot be determined; an unavailable connection check is reported separately from a confirmed offline state.
- Verification callback credentials are removed from the browser URL after being captured. Malformed/provider verification errors use the generic expired-link message rather than displaying decoded callback text.
- Preserved theme-aware legal screens and the existing legal wording.

## Acceptance criteria for PO review

| Criterion                                                                                                                            | Local evidence                                                                                       |
| ------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------- |
| Welcome has the agreed Signup/Login actions, consent text, legal links, and company credit.                                          | Welcome tests and the light/dark Welcome screenshots.                                                |
| Signup validates required fields, name length, email, and password policy before invoking auth.                                      | Regression tests and required-field, invalid-email, and weak-password UI previews.                   |
| Signup trims and lowercases the email used for submission and Check Email navigation.                                                | Signup screen test submits padded mixed-case input and asserts the normalized value.                 |
| Signup provides accessible feedback, visibility toggle, loading and generic error states, and prevents duplicate/offline submission. | Deterministic component tests; live auth error behavior remains unverified.                          |
| A successful mocked Signup navigates to Check Email.                                                                                 | Mocked route test only; this does not prove account creation, email delivery, or a verified session. |
| Welcome, Signup, Terms, and Privacy preserve light/dark theme behavior and translations.                                             | Theme, localization, and navigation tests plus available screenshots.                                |
| Unknown connectivity blocks auth actions and shows an accurate connection-status message.                                            | Network-hook tests and global-banner component test; no live auth request is made.                   |
| Verification callback tokens are removed from browser history and malformed callback errors are handled safely.                      | Deterministic Verify route test; no real token was used.                                             |
| Approve the restored Signup scope and the requested Signup wording.                                                                  | Approval pending.                                                                                    |

## Automated validation

Latest full local run after the current code changes:

- Latest post-fix Jest run: **13 suites passed; 152 tests passed**.
- TypeScript (`npx tsc --noEmit`): passed.
- ESLint (`npm run lint`): passed.
- `git diff --check`: passed (existing line-ending conversion warnings only).
- Targeted Prettier check for code files changed in the review-fix implementation: passed. Repository-wide formatting was not run.

The Jest tests use mocks and local inputs. They do not prove Supabase signup, email delivery, or session creation.

## Evidence available

Existing screenshots:

- Welcome: `d5-qa-fix-welcome-light.png`, `d5-qa-fix-welcome-dark.png`
- Signup default: `d5-qa-fix-signup-light.png`, `d5-qa-fix-signup-dark.png`
- Offline Signup: `d5-qa-fix-signup-offline-light.png`
- Check Email: `d5-qa-fix-check-email-light.png`, `d5-qa-fix-check-email-dark.png`
- Terms and Privacy: `d5-qa-fix-terms-light.png`, `d5-qa-fix-terms-dark.png`, `d5-qa-fix-privacy-light.png`, `d5-qa-fix-privacy-dark.png`

Additional local UI previews:

- Welcome: `d5-completion-welcome-root-ui-preview.png` (preferred new capture); `d5-completion-welcome-ui-preview.png` is a less tightly cropped duplicate.
- Signup default: `d5-completion-signup-default-ui-preview.png`
- Required fields: `d5-completion-signup-required-ui-preview.png`
- Invalid email: `d5-completion-signup-invalid-email-ui-preview.png`
- Password-policy error: `d5-completion-signup-password-policy-error-ui-preview.png`
- Password checklist with valid example: `d5-completion-signup-password-policy-ui-preview.png`

All previews are local UI evidence. The Check Email screenshot contains placeholder-only `preview@example.invalid`; it does not show a real account or email delivery. `d5-signup-validation-ui-preview-top.png` is an older cropped capture; use the complete required-field preview above. Preserve it, but it is not the preferred evidence.

## Remaining work and blockers

- **Product Owner:** Review and approve the implementation and the three Signup strings: `signup.subtitle` (“Start managing your money with {app}.”), `signup.loading` (“Creating account...”), and `signup.login.prompt` (“Already have an account?”).
- **Team Lead / project owner:** Authorize testing and supply the non-secret configuration details and approved redirect settings listed in `LIVE-SUPABASE-TEST-PLAN.md`.
- **Approved live test:** Signup response, verification-email delivery, redirect, and resulting session/navigation remain NOT RUN.
- **Unresolved navigation configuration:** Confirm whether hosted Signup requires email confirmation and the expected Check Email behavior when Signup returns a session; no conditional redirect behavior was changed without that decision.
- **Authorized release/review:** PR review/merge and any task-card status change remain outside this local work.

PO approval is requested for the scope and wording above. Approval alone will not represent live authentication verification or official closure.

## Review-finding implementation update

- **F-01 (Medium):** Verification callback query/hash credentials are scrubbed after capture; malformed descriptions are not displayed. See `src/lib/authCallbackUrl.ts`, `src/app/(public)/verify.tsx`, and the Verify Email regression test. The browser cannot prevent the initial request from reaching hosting logs with query parameters.
- **F-04 (Medium):** Connectivity starts as `checking`, failed/indeterminate detection becomes `unknown`, auth actions fail closed, and the banner distinguishes unknown from offline. See `src/lib/useNetworkStatus.ts`, `src/app/_layout.tsx`, `src/components/ui/OfflineBanner.tsx`, and `src/lib/__tests__/useNetworkStatus.test.tsx`.
- **F-07 (Low):** Removed duplicate decoding and replaced callback-provided error text with generic feedback. Malformed error-description regression test passes.
- **F-03 (Medium, conditional):** Not changed. Hosted confirmation configuration and the intended session-bearing Signup route require Team Lead/Product Owner confirmation.
