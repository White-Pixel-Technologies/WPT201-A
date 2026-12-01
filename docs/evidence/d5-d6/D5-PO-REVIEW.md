# D5 - Welcome and Signup Product Owner Review

**Review status:** Approval requested; no Product Owner approval has been received.
**Local implementation status:** Implemented locally; automated checks pass.
**D5-02 readiness:** BLOCKED — do not mark Ready for Review until the Product Owner records the approved Signup behavior.
**Classification:** Option B is implemented from the user-selected decision; formal PO acceptance and hosted verification remain pending.
**Live authentication status:** Not run; blocked pending an approved non-production project and authorization.
**Official closure:** Pending PO approval, live verification, authorized PR review/merge, and task closure.

## Scope implemented

- Restored Welcome navigation to Signup and Login, consent text, Terms and Privacy links, and the company credit.
- Restored Signup with required-field, name-length, email, and password-policy validation; password visibility; a four-row requirement checklist; loading, generic error, and offline behavior; duplicate-submit prevention; and Check Email navigation.
- Signup trims and lowercases email before submission and passes the normalized address to Check Email.
- Selected behavior for this implementation: Option B — a successful Signup continues to Check Email even when a session is established. The root guard permits only Check Email among auth routes for a signed-in user; other auth routes retain their existing onboarding redirects.
- Option B is the user-selected implementation, not a recorded PO approval. D5-02 remains blocked from Ready for Review/sign-off until the PO confirms Option B or records the alternative behavior.
- Kept a single global offline banner and prevented Signup submission while offline. Restoring connectivity does not automatically submit.
- Network-dependent actions remain blocked while connectivity is being checked or cannot be determined; an unavailable connection check is reported separately from a confirmed offline state.
- Verification callback credentials are removed from the browser URL after being captured. Malformed/provider verification errors use the generic expired-link message rather than displaying decoded callback text.
- Preserved theme-aware legal screens and the existing legal wording.

## Acceptance criteria for PO review

| Criterion                                                                                                                            | Local evidence                                                                                                                                                                                 |
| ------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Welcome has the agreed Signup/Login actions, consent text, legal links, and company credit.                                          | Welcome tests and the light/dark Welcome screenshots.                                                                                                                                          |
| Signup validates required fields, name length, email, and password policy before invoking auth.                                      | Regression tests and required-field, invalid-email, and weak-password UI previews.                                                                                                             |
| Signup trims and lowercases the email used for submission and Check Email navigation.                                                | Signup screen test submits padded mixed-case input and asserts the normalized value.                                                                                                           |
| Signup provides accessible feedback, visibility toggle, loading and generic error states, and prevents duplicate/offline submission. | Deterministic component tests; live auth error behavior remains unverified.                                                                                                                    |
| Signup without a session and Signup that establishes a session both continue to Check Email with the normalized address.             | Component tests simulate both session states; root-guard tests cover onboarding incomplete/complete and preserve redirects on other auth routes. Auth is mocked; no backend session is proven. |
| Welcome, Signup, Terms, and Privacy preserve light/dark theme behavior and translations.                                             | Theme, localization, and navigation tests plus available screenshots.                                                                                                                          |
| Unknown connectivity blocks auth actions and shows an accurate connection-status message.                                            | Network-hook tests and global-banner component test; no live auth request is made.                                                                                                             |
| A signed-in user stays on Check Email without weakening unrelated auth guards.                                                       | Root-guard regression tests; no integrated hosted auth flow is claimed.                                                                                                                        |
| Verification callback tokens are removed from browser history and malformed callback errors are handled safely.                      | Deterministic Verify route test; no real token was used.                                                                                                                                       |
| Approve the restored Signup scope and the requested Signup wording.                                                                  | Approval pending.                                                                                                                                                                              |

## Automated validation

Latest full local run after the current code changes:

- Focused D5/D6 auth, validation, and localization run: **4 suites passed; 87 tests passed**.
- Latest full Jest run: **16 suites passed; 199 tests passed**.
- TypeScript (`npx tsc --noEmit`): passed.
- ESLint (`npm run lint`): passed.
- Expo Doctor: **21/21 checks passed**; public Expo config and web/Android exports passed.
- Targeted Prettier check for changed source and evidence documents: passed.
- `git diff --check`: passed (line-ending conversion warnings only).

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

The 2026-12-01 local web viewport check covered 320x568, 390x844, 430x932, and 1024x768. The Signup password visibility control was clipped at 320px; the password field now uses a zero minimum width, and the control fits within its row. All checked routes had no horizontal overflow. Wide-screen form width has no approved design criterion; native-device and screen-reader behavior remain unverified.

## Remaining work and blockers

- **Product Owner:** Formally review and approve the Option B implementation and the three Signup strings: `signup.subtitle` (“Start managing your money with {app}.”), `signup.loading` (“Creating account...”), and `signup.login.prompt` (“Already have an account?”). The behavior is selected for implementation; formal PO acceptance is still pending.
- **Team Lead / project owner:** Authorize testing and supply the non-secret configuration details and approved redirect settings listed in `LIVE-SUPABASE-TEST-PLAN.md`.
- **Approved live test:** Signup response, verification-email delivery, redirect, and resulting session/navigation remain NOT RUN.
- **Hosted Signup configuration:** Confirm whether hosted Signup requires email confirmation and verify the resulting route using an authorized non-production project. This does not change the selected local Option B behavior.
- **Authorized release/review:** PR review/merge and any task-card status change remain outside this local work.

PO approval is requested for the scope and wording above. Approval alone will not represent live authentication verification or official closure.

## Review-finding implementation update

- **F-01 (Medium):** Verification callback query/hash credentials are scrubbed after capture; malformed descriptions are not displayed. See `src/lib/authCallbackUrl.ts`, `src/app/(public)/verify.tsx`, and the Verify Email regression test. The browser cannot prevent the initial request from reaching hosting logs with query parameters.
- **F-04 (Medium):** Connectivity starts as `checking`, failed/indeterminate detection becomes `unknown`, auth actions fail closed, and the banner distinguishes unknown from offline. See `src/lib/useNetworkStatus.ts`, `src/app/_layout.tsx`, `src/components/ui/OfflineBanner.tsx`, and `src/lib/__tests__/useNetworkStatus.test.tsx`.
- **F-07 (Low):** Removed duplicate decoding and replaced callback-provided error text with generic feedback. Malformed error-description regression test passes.
- **F-03 (Medium, conditional):** Fixed locally for the selected Option B behavior. A signed-in user can remain on Check Email; other auth routes retain their guards. Hosted confirmation configuration and actual session creation remain unverified.

## Decision request prepared for the Product Owner (not sent)

No approved D5 BRD, PRD, or card acceptance criteria were found in the repository. The following comparison is based on the decision framing available to this implementation, not an approved specification:

- **Option A — session-sensitive:** if Signup establishes a session, continue to the next onboarding route; if it does not, continue to Check Email.
- **Option B — selected locally:** after either successful response, continue to Check Email and preserve the normalized email. If a session exists, the root guard allows only Check Email among auth routes; unrelated protected and auth-route guards remain unchanged.

Option B was implemented because it was explicitly selected in the work request. It gives both response states the same Check Email destination; no additional PO rationale is documented. This selection is not formal approval.

**Copy-ready request**

> Product Owner: Please record one decision for D5.
>
> **Approve Option B:** both successful Signup outcomes (session returned or no session) continue to Check Email with the normalized email; the signed-in exception is limited to Check Email.
>
> **Or reject Option B:** specify the required destination when a session is returned and when no session is returned, including any expected verification/onboarding step.
>
> Please also confirm the Check Email wording/navigation and these Signup strings: `signup.subtitle` (“Start managing your money with {app}.”), `signup.loading` (“Creating account...”), and `signup.login.prompt` (“Already have an account?”).
>
> The current Check Email strings include “Check your email”, “Check your inbox. If {email} needs verifying, a link is on its way. Already verified? Log in.”, “Use a different email”, and “Go to log in.”
>
> No hosted authentication test has been run. Please identify the approved non-production test owner/environment separately; this request is not a claim of hosted verification.

This request has **not** been sent. No communication integration was available in this session.

## Planka status comment prepared (not posted; not a closure)

> D5 local implementation and mocked regression coverage are available for review. Option B is implemented for both session/no-session Signup responses, with a narrow Check Email root-guard exception. Formal PO approval of the behavior and wording is still pending. Authorized hosted Signup, confirmation-email delivery, redirect, and resulting session tests are BLOCKED and NOT RUN because an approved non-production project, test account/inbox, and Team Lead authorization have not been supplied. Please leave the card open/in review; this comment does not request closure.

The Planka card ID/link was not present in the repository, and no Planka integration was available. Do not post or close the card until the PO decision and authorized hosted acceptance evidence are recorded.
