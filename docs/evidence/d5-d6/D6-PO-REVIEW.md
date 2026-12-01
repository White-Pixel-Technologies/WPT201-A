# D6 - Forgot and Reset Password Product Owner Review

**Review status:** Approval requested; no Product Owner approval has been received.
**Local implementation status:** Locally implemented and covered by deterministic tests.
**D6-03 status:** EXTERNAL BLOCKER — hosted recovery/token-flow verification is NOT RUN and no hosted flow has been confirmed.
**Classification:** Local behavior is available for PO review; authorized hosted verification remains blocked.
**Live authentication status:** Not run; blocked pending an approved non-production project and authorization.
**Official closure:** Pending PO approval, live verification, authorized PR review/merge, and task closure.

## Scope implemented

- Forgot Password validates email locally, trims and lowercases it, enforces a 254-character maximum, blocks submission while offline, prevents duplicate requests, and shows a generic confirmation after either an auth response or error.
- Forgot Password announces the generic confirmation as an alert/live region and exposes busy/disabled state while the request is in flight.
- Forgot/Reset auth actions remain blocked while network status is checking or unknown. A connection-check failure is presented separately from confirmed offline status.
- Reset Password requires recovery-specific URL proof. A normal existing session is not accepted as proof. Callback tokens and error parameters are removed from the browser URL after capture.
- Reset Password prevents duplicate in-flight password updates, exposes disabled/busy state, and uses generic feedback for returned and thrown update failures.
- URL-fragment tokens are accepted only when `type=recovery`; `token_hash` is verified with `verifyOtp` as a recovery email OTP. Unexpected verification failures and invalid/expired links show the translated expired-link state.
- Password update requires both fields, matching confirmation, the existing length/letter/number/allowed-character policy, and connectivity; a successful mocked update routes home.
- Reset Password displays all four enforced password rules, including the allowed-character requirement.
- The Reset Password recovery-check indicator exposes the translated “Checking your recovery link…” accessibility label.
- Local web visual checks covered 320x568, 390x844, 430x932, and 1024x768; the reviewed auth routes had no horizontal overflow. This does not substitute for native-device or assistive-technology testing. Wide-screen form sizing has no approved acceptance criterion.
- Signing out other sessions after a password update is best-effort. Returned and thrown failures produce a safe warning without credentials; they do not falsely report that revocation succeeded.

## Supabase recovery compatibility

- Installed `@supabase/supabase-js` and `@supabase/auth-js` are version 2.119.0. The current client sets `detectSessionInUrl: false` and does not specify `flowType`; Supabase Auth therefore uses its implicit-flow default.
- Repository-local Auth config sets `enable_confirmations: false`; this describes the local stack only. Supabase documents email confirmations as enabled by default on hosted projects, and implicit flow as the default for client-only JavaScript. These sources do not reveal this project's hosted configuration: [password-based Auth](https://supabase.com/docs/guides/auth/passwords), [implicit flow](https://supabase.com/docs/guides/auth/sessions/implicit-flow), and [email templates](https://supabase.com/docs/guides/auth/auth-email-templates).
- The route supports recovery tokens in the URL fragment and `token_hash` with recovery OTP verification. These are not PKCE code exchange.
- The route does **not** exchange a PKCE `?code=` callback. Although the installed SDK exposes `exchangeCodeForSession`, PKCE also requires a verifier created by a client configured for PKCE. The current client does not configure that flow, and the hosted project's email template/flow is unknown. No speculative PKCE configuration was added. If the hosted project sends `?code=`, the reset link is currently incompatible and must not be used for live testing until the configuration and implementation are aligned.

## Acceptance criteria for PO review

| Criterion                                                                                                                                     | Local evidence                                                                                                               |
| --------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Forgot Password validates, normalizes, and bounds email input.                                                                                | Component tests cover invalid/overlong input and trimmed lowercase submission.                                               |
| Forgot Password blocks offline and duplicate submission and exposes loading/accessibility state.                                              | Deterministic component tests cover offline, loading, duplicate prevention, and busy/disabled accessibility state.           |
| The response is generic regardless of the auth-layer outcome.                                                                                 | Mocked success/error tests; this is not evidence that an email was sent.                                                     |
| Reset Password requires recovery-specific URL proof and rejects an ordinary session, wrong type, and unrecognized `?code=`.                   | Regression tests cover ordinary-session rejection, recovery-type enforcement, and the current implicit-flow PKCE limitation. |
| Invalid, expired, and unexpectedly rejected recovery verification reaches the invalid-link state.                                             | Component tests and invalid-link UI screenshot.                                                                              |
| Password requirements, confirmation, offline/unknown guard, duplicate prevention, update errors, and post-update navigation behave correctly. | Component tests use mocked auth; no real password change was performed.                                                      |
| Reset visibly lists all enforced password rules and marks disallowed characters.                                                              | Regression test covers the four-row checklist and a non-ASCII input.                                                         |
| Auth callbacks clean credential-bearing URL parameters without implementing unsupported PKCE behavior.                                        | Deterministic route tests cover hash/query cleanup; PKCE remains blocked pending hosted-flow confirmation.                   |
| Failed sign-out of other sessions is identified as best-effort and logged without sensitive values.                                           | SessionProvider tests cover returned and thrown failures.                                                                    |
| Approve D6 implementation and the documented recovery-flow limitation.                                                                        | Approval pending.                                                                                                            |

## Automated validation

Latest full local run after the current code changes:

- Focused D5/D6 auth, validation, and localization run: **4 suites passed; 87 tests passed**.
- Latest full Jest run: **16 suites passed; 199 tests passed**.
- TypeScript (`npx tsc --noEmit`): passed.
- ESLint (`npm run lint`): passed.
- Expo Doctor: **21/21 checks passed**; public Expo config and web/Android exports passed.
- Targeted Prettier check for changed source and evidence documents: passed.
- `git diff --check`: passed (line-ending conversion warnings only).

Mocked recovery and update tests do not prove token acceptance, email delivery, or a real password update.

## Evidence available

- Forgot Password default UI preview: `d6-completion-forgot-default-ui-preview.png`.
- Forgot Password invalid-email UI preview: `d6-completion-forgot-invalid-email-ui-preview.png`.
- Forgot Password offline UI preview: `d6-completion-forgot-offline-state-ui-preview.png`.
- Generic confirmation UI preview: `d6-completion-forgot-generic-confirmation-ui-preview.png` (not proof of email delivery).
- `d6-completion-forgot-loading-ui-preview.png` is byte-identical to generic confirmation and is not loading evidence. Use `d6-ui-only-reset-password-loading-preview.png` only for the Reset Password loading presentation.
- Reset invalid/expired-link capture: `d6-reset-invalid-link.png`.
- **UI-only local previews, not live authentication evidence:**
  - Forgot Password full screen, no submission: `d6-ui-only-forgot-password-full-preview.png`.
  - Reset Password ready form with deterministic local preview state: `d6-ui-only-reset-password-ready-preview-full.png` (not proof of a valid recovery link).
  - Reset Password loading presentation: `d6-ui-only-reset-password-loading-preview.png` (no password update was invoked).
  - Password mismatch validation with local values: `d6-ui-only-reset-password-password-mismatch-preview.png`.
  - Reset Password offline state, including the offline notice and disabled action: `d6-ui-only-reset-password-offline-preview-full.png`.

The UI-only captures render the existing screens with deterministic local state in an isolated preview. Authentication methods were guarded against invocation; no Supabase request, email delivery, recovery-token validation, or password update occurred. Other existing captures that do not accurately represent their filenames are preserved but excluded from this evidence list.

No evidence proves actual email delivery, recovery-token acceptance, password update, or sign-in after reset.

## Remaining work and blockers

- **Product Owner:** Review and approve D6 implementation, tests, and the PKCE compatibility limitation.
- **Team Lead / project owner:** Provide the approved non-production project, dedicated test account/inbox, authorized redirect allow-list and template/flow details, and explicit test authorization.
- **PKCE compatibility:** Not implemented. The local JavaScript client uses the implicit-flow default with URL detection disabled; obtain hosted template/flow confirmation before deciding whether a correctly configured PKCE exchange is required. This is local SDK/configuration evidence, not proof of the hosted project's flow.
- **Approved live test:** Verify request/actual email delivery, redirect format, recovery token acceptance, password update, and post-reset sign-in. These remain NOT RUN.
- **Authorized release/review:** PR review/merge and task-card status change remain outside this local work.

PO approval is requested for the scope and known limitation above. Approval alone will not represent live authentication verification or official closure.

## Review-finding implementation update

- **F-01 (Medium):** Reset callback credentials are scrubbed from browser URL/history after capture. `src/lib/authCallbackUrl.ts` is shared with the verification route. Initial query requests may still be visible to hosting logs.
- **F-04 (Medium):** Network status is fail-closed (`checking`/`unknown` are not online), and the global banner explains an unavailable connection check. Tests cover failure, indeterminate state, recovery, and stale initial results.
- **F-05 (Medium):** The Reset checklist now shares Signup's policy helper and displays the allowed-character requirement. Non-ASCII input remains rejected under the existing policy.
- **F-06 (Medium):** Other-session revocation remains best-effort after the password change; returned/thrown errors log a non-secret warning. Actual hosted revocation remains unverified.
- **F-02 (High, conditional):** Not changed. `exchangeCodeForSession` was not added because the configured client does not use PKCE and hosted recovery-template behavior is unknown. Team Lead/project-owner confirmation is required.

## PO decision request prepared (not sent)

> Product Owner: Please review the locally tested D6 Forgot Password, Verify Email, and Reset Password behavior, including the existing password policy and the documented limitation that the reset route does not exchange PKCE `?code=` callbacks. Please approve this local behavior and limitation, or specify the required changes. Approval must not be interpreted as hosted verification: no hosted recovery email, callback, password update, or post-reset sign-in has been tested.

This request has **not** been sent. No communication integration was available in this session.

## Planka status comment prepared (not posted; not a closure)

> D6 local implementation and mocked regression coverage are available for review. Hosted recovery configuration (template, token format, and redirect allow-list) is unconfirmed. D6-03 hosted recovery/password verification is BLOCKED and NOT RUN; there is no evidence of hosted email delivery, token acceptance, password update, or post-reset sign-in. PKCE has not been added speculatively. Product Owner acceptance and Team Lead authorization are still pending. Please leave the card open/in review; this comment does not request closure.

The Planka card ID/link was not present in the repository, and no Planka integration was available. Do not post or close the card until the hosted configuration is confirmed, authorized tests pass, and PO acceptance is recorded.
