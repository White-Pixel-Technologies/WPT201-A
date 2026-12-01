# D5/D6 Live Supabase Test Plan

**Status:** NOT RUN. Live authentication tests are blocked until all prerequisites are approved and supplied.
**Safety:** Never use production, customer accounts, real customer data, or service-role/secret keys. Do not record credentials, tokens, recovery URLs, or private inbox contents.

## Required external inputs and approvals

- [ ] Team Lead explicitly authorizes Signup, Forgot Password, recovery-link, password-update, and test-account sign-in steps.
- [ ] Project owner confirms an isolated, approved non-production Supabase project.
- [ ] Approved project URL and public publishable key (or legacy anon key) are delivered using the team's secure local configuration process. Never use a service-role or secret key in this app.
- [ ] Dedicated test account and accessible test inbox are provided.
- [ ] Project owner confirms signup confirmation settings and email delivery/SMTP status.
- [ ] Project owner confirms the Auth URL configuration and allow-lists the approved redirect URLs. Current source redirects are `https://wpt201a.pages.dev/verify` and `https://wpt201a.pages.dev/reset-password`; use them only if explicitly approved for the test project. Otherwise approve a test redirect and any required app change.
- [ ] Project owner confirms the recovery email template's exact flow format: implicit fragment tokens, `token_hash` with recovery type, or PKCE `?code=`.
- [ ] Team Lead confirms an approved local configuration method. Never place secrets in this plan, screenshots, source control, or chat.

## Local configuration and compatibility findings

- `.env` is absent. Required client variable names are `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_KEY`; `.env.example` contains placeholders only. `EXPO_PUBLIC_WEB_URL` is documented but no source usage was found.
- `src/constants/urls.ts` currently points the verification and reset redirects at `https://wpt201a.pages.dev`.
- Local Supabase configuration uses a local site URL, disables email confirmations, and uses an email test service that intercepts rather than delivers email. It is not proof of hosted project configuration or real email delivery.
- Installed Supabase JS/Auth version is 2.119.0. The client sets `detectSessionInUrl: false` and omits `flowType`, so the Auth client uses its implicit-flow default.
- The reset route supports recovery tokens from URL fragments only when `type=recovery`, and `token_hash` through `verifyOtp({ type: 'recovery' })`. The route rejects an ordinary session as recovery proof and does not exchange PKCE `?code=`.
- `exchangeCodeForSession` is a PKCE operation and requires a verifier. Because the current client is not configured for PKCE and hosted template settings are unknown, do not test links containing `?code=`. Stop and ask the project owner/team lead to align the hosted flow and app implementation first.
- No live request, email delivery, recovery, or password update has been verified.

## D5 - Signup

### Local UI and validation (no valid auth submission)

1. Use the local preview with placeholder-only values; do not enter a real email or password.
2. Verify required-field, invalid-email, and weak-password messages locally.
3. Confirm the UI submits trimmed, lowercased email to the auth wrapper and Check Email route through the component test.
4. Verify offline Signup is disabled and does not auto-submit when connectivity returns.
5. Use the local UI screenshots only as visual evidence. The Check Email preview uses `preview@example.invalid`.

### Authorized non-production signup and session flow

1. Re-check every prerequisite above before using the dedicated test account details.
2. Enter authorized test details and submit once. Verify loading and duplicate-submit protection.
3. Record the displayed Check Email state separately from proof of account creation or email delivery.
4. Inspect the dedicated test inbox for delivery only if the project requires confirmation; ensure the link targets the approved redirect before opening it.
5. Verify the callback and expected navigation/session using only the dedicated test account.
6. Record PASS only when each backend action is confirmed in the approved environment; otherwise record FAIL, BLOCKED, or NOT RUN.

## D6 - Forgot Password and Reset Password

### Forgot Password request and email delivery

1. Use only the authorized dedicated account and inbox.
2. Verify malformed/overlong email is rejected locally; verify valid email is trimmed/lowercased in the request.
3. Submit once and confirm loading/duplicate protection and generic confirmation.
4. Treat the generic confirmation as UI feedback only. Confirm actual delivery separately in the test inbox.

### Redirect and recovery-token validation

1. Inspect the received link destination without storing or sharing it. Confirm the approved host and reset route.
2. Confirm the link format with the project owner. Supported route inputs are recovery hash tokens or `token_hash` with recovery type. A PKCE `?code=` link is currently unsupported; stop without attempting it.
3. Open an unused, current link only in the approved test project. Confirm recovery-specific verification unlocks the ready form.
4. Confirm an ordinary session does not unlock reset. If authorized, verify an invalid/expired link shows the translated invalid-link state.

### Password update and post-reset navigation

1. Check empty, mismatch, weak-policy, and offline behavior before submitting; invalid inputs must not call password update.
2. Submit one compliant new password for the dedicated test account.
3. Confirm the backend reports success, then verify expected post-reset navigation.
4. If authorized, confirm the dedicated account can sign in with the new test password. Do not record the password.
5. Record PASS only after backend update and sign-in are actually verified. Mocked tests, generic confirmation, UI screenshots, or navigation alone are not backend proof.

## Current evidence and results

- Local D5 UI: Welcome, Signup default, required fields, invalid email, weak-password validation, offline Signup, and Check Email screenshots exist. See `D5-PO-REVIEW.md` for exact filenames.
- Local D6 UI: Forgot default, invalid email, offline, generic confirmation, and invalid/expired link screenshots exist. Loading, reset-ready form, mismatch, password-policy, and offline-reset behavior are covered by component tests; no reset-ready screenshot was safely available.
- The generic confirmation capture is UI-only and does not prove an email was sent. No screenshot proves a backend auth operation.
- Jest: latest full local run reports 11 suites and 142 tests passed. TypeScript, ESLint, and `git diff --check` passed. The repository formatting check reports 83 unrelated/pre-existing differences; all changed D5/D6 files pass the targeted formatting check.
- Live Signup: NOT RUN. Forgot request/email delivery: NOT RUN. Recovery redirect/token verification: NOT RUN. Password update/post-reset sign-in: NOT RUN.

For any authorized live step, record PASS, FAIL, BLOCKED, or NOT RUN, date, non-secret project identifier, and a concise result. Redact email addresses, tokens, links, passwords, and user data.
