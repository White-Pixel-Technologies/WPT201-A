# D6 - Forgot and Reset Password Product Owner Review

**Review status:** Approval requested; no Product Owner approval has been received.
**Local implementation status:** Implemented and covered by deterministic tests.
**Live authentication status:** Not run; blocked pending an approved non-production project and authorization.
**Official closure:** Pending PO approval, live verification, authorized PR review/merge, and task closure.

## Scope implemented

- Forgot Password validates email locally, trims and lowercases it, enforces a 254-character maximum, blocks submission while offline, prevents duplicate requests, and shows a generic confirmation after either an auth response or error.
- Forgot/Reset auth actions remain blocked while network status is checking or unknown. A connection-check failure is presented separately from confirmed offline status.
- Reset Password requires recovery-specific URL proof. A normal existing session is not accepted as proof. Callback tokens and error parameters are removed from the browser URL after capture.
- URL-fragment tokens are accepted only when `type=recovery`; `token_hash` is verified with `verifyOtp` as a recovery email OTP. Unexpected verification failures and invalid/expired links show the translated expired-link state.
- Password update requires both fields, matching confirmation, the existing length/letter/number/allowed-character policy, and connectivity; a successful mocked update routes home.
- Reset Password displays all four enforced password rules, including the allowed-character requirement.
- Signing out other sessions after a password update is best-effort. Returned and thrown failures produce a safe warning without credentials; they do not falsely report that revocation succeeded.

## Supabase recovery compatibility

- Installed `@supabase/supabase-js` and `@supabase/auth-js` are version 2.119.0. The current client sets `detectSessionInUrl: false` and does not specify `flowType`; Supabase Auth therefore uses its implicit-flow default.
- The route supports recovery tokens in the URL fragment and `token_hash` with recovery OTP verification. These are not PKCE code exchange.
- The route does **not** exchange a PKCE `?code=` callback. Although the installed SDK exposes `exchangeCodeForSession`, PKCE also requires a verifier created by a client configured for PKCE. The current client does not configure that flow, and the hosted project's email template/flow is unknown. No speculative PKCE configuration was added. If the hosted project sends `?code=`, the reset link is currently incompatible and must not be used for live testing until the configuration and implementation are aligned.

## Acceptance criteria for PO review

| Criterion                                                                                                                   | Local evidence                                                                                                               |
| --------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Forgot Password validates, normalizes, and bounds email input.                                                              | Component tests cover invalid/overlong input and trimmed lowercase submission.                                               |
| Forgot Password blocks offline and duplicate submission and exposes loading state.                                          | Deterministic component tests cover offline, loading, and duplicate prevention.                                              |
| The response is generic regardless of the auth-layer outcome.                                                               | Mocked success/error tests; this is not evidence that an email was sent.                                                     |
| Reset Password requires recovery-specific URL proof and rejects an ordinary session, wrong type, and unrecognized `?code=`. | Regression tests cover ordinary-session rejection, recovery-type enforcement, and the current implicit-flow PKCE limitation. |
| Invalid, expired, and unexpectedly rejected recovery verification reaches the invalid-link state.                           | Component tests and invalid-link UI screenshot.                                                                              |
| Password requirements, confirmation, offline guard, update handling, and post-update navigation behave correctly.           | Component tests use mocked auth; no real password change was performed.                                                      |
| Reset visibly lists all enforced password rules and marks disallowed characters.                                            | Regression test covers the four-row checklist and a non-ASCII input.                                                         |
| Auth callbacks clean credential-bearing URL parameters without implementing unsupported PKCE behavior.                      | Deterministic route tests cover hash/query cleanup; PKCE remains blocked pending hosted-flow confirmation.                   |
| Failed sign-out of other sessions is identified as best-effort and logged without sensitive values.                         | SessionProvider tests cover returned and thrown failures.                                                                    |
| Approve D6 implementation and the documented recovery-flow limitation.                                                      | Approval pending.                                                                                                            |

## Automated validation

Latest full local run after the current code changes:

- Latest post-fix Jest run: **13 suites passed; 152 tests passed**.
- TypeScript (`npx tsc --noEmit`): passed.
- ESLint (`npm run lint`): passed.
- `git diff --check`: passed (existing line-ending conversion warnings only).
- Targeted Prettier check for code files changed in the review-fix implementation: passed. Repository-wide formatting was not run.

Mocked recovery and update tests do not prove token acceptance, email delivery, or a real password update.

## Evidence available

- Forgot Password default UI preview: `d6-completion-forgot-default-ui-preview.png`.
- Forgot Password invalid-email UI preview: `d6-completion-forgot-invalid-email-ui-preview.png`.
- Forgot Password offline UI preview: `d6-completion-forgot-offline-state-ui-preview.png`.
- Generic confirmation UI preview: `d6-completion-forgot-generic-confirmation-ui-preview.png` (not proof of email delivery).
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
- **PKCE compatibility:** Not implemented. The installed client remains implicit-flow with URL detection disabled; obtain hosted template/flow confirmation before deciding whether a correctly configured PKCE exchange is required.
- **Approved live test:** Verify request/actual email delivery, redirect format, recovery token acceptance, password update, and post-reset sign-in. These remain NOT RUN.
- **Authorized release/review:** PR review/merge and task-card status change remain outside this local work.

PO approval is requested for the scope and known limitation above. Approval alone will not represent live authentication verification or official closure.

## Review-finding implementation update

- **F-01 (Medium):** Reset callback credentials are scrubbed from browser URL/history after capture. `src/lib/authCallbackUrl.ts` is shared with the verification route. Initial query requests may still be visible to hosting logs.
- **F-04 (Medium):** Network status is fail-closed (`checking`/`unknown` are not online), and the global banner explains an unavailable connection check. Tests cover failure, indeterminate state, recovery, and stale initial results.
- **F-05 (Medium):** The Reset checklist now shares Signup's policy helper and displays the allowed-character requirement. Non-ASCII input remains rejected under the existing policy.
- **F-06 (Medium):** Other-session revocation remains best-effort after the password change; returned/thrown errors log a non-secret warning. Actual hosted revocation remains unverified.
- **F-02 (High, conditional):** Not changed. `exchangeCodeForSession` was not added because the configured client does not use PKCE and hosted recovery-template behavior is unknown. Team Lead/project-owner confirmation is required.
