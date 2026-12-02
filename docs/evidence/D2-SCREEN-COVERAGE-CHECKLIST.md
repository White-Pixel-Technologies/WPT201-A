# D2 Light/Dark Coverage Checklist

**Status:** Task 5 is partially verified. Four genuine Expo Web captures are retained; the current
browser surface was unavailable for a new live pass and native tooling is unavailable. No screenshot
below is fabricated or relabeled as Android evidence.

## Scope limitation

PRD v2.4, BRD v2.4, and Technical Architecture v1.3 were not found in the workspace. This is
therefore a checklist of the 22 themed screen files in the local Expo Router inventory, not an
assertion that these are the authoritative Sprint 1 screens. The `/` index redirect and route
layouts are not separate themed screens.

â€œSource reviewedâ€ means that theme-token use and the Light/Dark palette path were inspected; it
does not mean the screen was visually rendered or that every screen has a dedicated styling test.

## Screens

| Screen                                | Light code review | Dark code review | Automated coverage                                     | Light visual                                              | Dark visual                                               |
| ------------------------------------- | ----------------- | ---------------- | ------------------------------------------------------ | --------------------------------------------------------- | --------------------------------------------------------- |
| `src/app/(auth)/check-email.tsx`      | Source reviewed   | Source reviewed  | D5 resend/auth behavior tests; not a visual test       | Not verified                                              | Not verified                                              |
| `src/app/(auth)/forgot-password.tsx`  | Source reviewed   | Source reviewed  | Auth behavior/error tests                              | Existing D2 screenshot                                    | Existing D2 screenshot                                    |
| `src/app/(auth)/login.tsx`            | Source reviewed   | Source reviewed  | Expired-session error surface test                     | Not verified                                              | Not verified                                              |
| `src/app/(auth)/signup.tsx`           | Source reviewed   | Source reviewed  | Signup/auth behavior tests                             | Existing D2 screenshot; live browser recheck, no new file | Existing D2 screenshot; live browser recheck, no new file |
| `src/app/(auth)/welcome.tsx`          | Source reviewed   | Source reviewed  | Legal-link color/contrast test                         | Not verified                                              | Not verified                                              |
| `src/app/(public)/delete-account.tsx` | Source reviewed   | Source reviewed  | Dual-mode semantic-color test                          | Not verified                                              | Not verified                                              |
| `src/app/(public)/privacy.tsx`        | Source reviewed   | Source reviewed  | Dual-mode legal-page and contrast test                 | Not verified                                              | Not verified                                              |
| `src/app/(public)/reset-password.tsx` | Source reviewed   | Source reviewed  | Recovery/reset behavior tests                          | Not verified                                              | Not verified                                              |
| `src/app/(public)/terms.tsx`          | Source reviewed   | Source reviewed  | Dual-mode legal-page and contrast test                 | Not verified                                              | Not verified                                              |
| `src/app/(public)/verify.tsx`         | Source reviewed   | Source reviewed  | Callback validation tests                              | Not verified                                              | Not verified                                              |
| `src/app/(tabs)/_layout.tsx`          | Source reviewed   | Source reviewed  | Dual-mode active tab-bar test                          | Not verified                                              | Not verified                                              |
| `src/app/(tabs)/home.tsx`             | Source reviewed   | Source reviewed  | No dedicated dual-mode screen test                     | Blocked: no authorized signed-in session                  | Blocked: no authorized signed-in session                  |
| `src/app/(tabs)/settings.tsx`         | Source reviewed   | Source reviewed  | D-21 Log out-only screen test in both modes            | Blocked: no authorized signed-in session                  | Blocked: no authorized signed-in session                  |
| `src/app/(tabs)/sources.tsx`          | Source reviewed   | Source reviewed  | Source form/component tests; not full-screen rendering | Blocked: no authorized signed-in session                  | Blocked: no authorized signed-in session                  |
| `src/app/(tabs)/transactions.tsx`     | Source reviewed   | Source reviewed  | No dedicated dual-mode screen test                     | Not verified                                              | Not verified                                              |
| `src/app/+not-found.tsx`              | Source reviewed   | Source reviewed  | No dedicated dual-mode screen test                     | Not verified                                              | Not verified                                              |
| `src/app/component-test.tsx`          | Source reviewed   | Source reviewed  | Dual-mode component-page test                          | Not verified                                              | Not verified                                              |
| `src/app/onboarding/currency.tsx`     | Source reviewed   | Source reviewed  | No dedicated dual-mode screen test                     | Not verified                                              | Not verified                                              |
| `src/app/onboarding/name.tsx`         | Source reviewed   | Source reviewed  | No dedicated dual-mode screen test                     | Not verified                                              | Not verified                                              |
| `src/app/onboarding/source.tsx`       | Source reviewed   | Source reviewed  | Source form behavior tests; not full-screen rendering  | Not verified                                              | Not verified                                              |
| `src/app/sources/[id].tsx`            | Source reviewed   | Source reviewed  | No dedicated dual-mode screen test                     | Not verified                                              | Not verified                                              |
| `src/app/theme-preview.tsx`           | Source reviewed   | Source reviewed  | Theme tokens and preview controls reviewed             | Not verified; route is auth-guarded                       | Not verified; route is auth-guarded                       |

## Shared components

| Component                               | Light automated coverage                    | Dark automated coverage                     | Visual evidence                  |
| --------------------------------------- | ------------------------------------------- | ------------------------------------------- | -------------------------------- |
| `src/components/PlaceholderScreen.tsx`  | Semantic background/text assertion          | Semantic background/text assertion          | No retained component screenshot |
| `src/components/PrivacyPolicyLink.tsx`  | Welcome legal-link color/contrast assertion | Welcome legal-link color/contrast assertion | No retained component screenshot |
| `src/components/sources/SourceForm.tsx` | Card/input token assertion                  | Card/input token assertion                  | No retained component screenshot |
| `src/components/ui/ConfirmSheet.tsx`    | Surface/action color assertions             | Surface/action color assertions             | No retained component screenshot |
| `src/components/ui/EmptyState.tsx`      | Surface/text color assertions               | Surface/text color assertions               | No retained component screenshot |
| `src/components/ui/InlineError.tsx`     | Error surface/text color assertions         | Error surface/text color assertions         | No retained component screenshot |
| `src/components/ui/LoadingState.tsx`    | Spinner/skeleton token assertions           | Spinner/skeleton token assertions           | No retained component screenshot |
| `src/components/ui/OfflineBanner.tsx`   | Warning surface/text color assertions       | Warning surface/text color assertions       | No retained component screenshot |
| `src/components/ui/Toast.tsx`           | Undo text contrast assertion                | Undo text contrast assertion                | No retained component screenshot |

## Live visual check and remaining gaps

The current Expo Web Signup route was rendered in both emulated system appearances. Without
reloading, the heading color changed from `rgb(44, 44, 42)` in Light to `rgb(232, 230, 223)` in
Dark. Genuine Light and Dark browser captures were displayed during this check, but no new PNG
was retained. The existing D2 screenshot files cover only Signup and Forgot Password.

No authenticated browser session or native emulator/device was available. Home, Sources, and
Settings could not be visually inspected without a session, and no screen has been verified on a
native device. The checklist therefore does not establish complete visual proof or PO acceptance.

## Final execution status

| Screen/component                            | Light        | Dark         | Platform      | Evidence path                                                                                           | Blocker                                                                                                               |
| ------------------------------------------- | ------------ | ------------ | ------------- | ------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `src/app/(auth)/signup.tsx`                 | Verified     | Verified     | Web           | `d2-theme-audit-light-1024x768.png`; `d2-theme-audit-dark-1024x768.png`                                 | None for retained Web captures                                                                                        |
| `src/app/(auth)/forgot-password.tsx`        | Verified     | Verified     | Web           | `d2-theme-audit-light-forgot-password-1024x768.png`; `d2-theme-audit-dark-forgot-password-1024x768.png` | None for retained Web captures                                                                                        |
| All other 20 route files in the table above | Not verified | Not verified | Web / Android | â€”                                                                                                     | Browser surface unavailable; Android tooling/device unavailable; authenticated routes also need an authorized session |
| Nine shared themed components listed above  | Not verified | Not verified | Web / Android | â€”                                                                                                     | No component-level genuine screenshot retained; native tooling unavailable                                            |

### Per-route final statuses

| Route                     | Light    | Dark     | Platform      | Evidence path                                                                                           | Blocker                                                             |
| ------------------------- | -------- | -------- | ------------- | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| `(auth)/check-email`      | Blocked  | Blocked  | Web / Android | â€”                                                                                                     | Browser unavailable; no authorized flow; native tooling unavailable |
| `(auth)/forgot-password`  | Verified | Verified | Web           | `d2-theme-audit-light-forgot-password-1024x768.png`; `d2-theme-audit-dark-forgot-password-1024x768.png` | None for retained captures                                          |
| `(auth)/login`            | Blocked  | Blocked  | Web / Android | â€”                                                                                                     | Browser unavailable; native tooling unavailable                     |
| `(auth)/signup`           | Verified | Verified | Web           | `d2-theme-audit-light-1024x768.png`; `d2-theme-audit-dark-1024x768.png`                                 | None for retained captures                                          |
| `(auth)/welcome`          | Blocked  | Blocked  | Web / Android | â€”                                                                                                     | Browser unavailable; native tooling unavailable                     |
| `(public)/delete-account` | Blocked  | Blocked  | Web / Android | â€”                                                                                                     | Browser unavailable; native tooling unavailable                     |
| `(public)/privacy`        | Blocked  | Blocked  | Web / Android | â€”                                                                                                     | Browser unavailable; native tooling unavailable                     |
| `(public)/reset-password` | Blocked  | Blocked  | Web / Android | â€”                                                                                                     | Browser unavailable; native tooling unavailable                     |
| `(public)/terms`          | Blocked  | Blocked  | Web / Android | â€”                                                                                                     | Browser unavailable; native tooling unavailable                     |
| `(public)/verify`         | Blocked  | Blocked  | Web / Android | â€”                                                                                                     | Browser unavailable; native tooling unavailable                     |
| `(tabs)/_layout`          | Blocked  | Blocked  | Web / Android | â€”                                                                                                     | Requires authorized session; browser/native tooling unavailable     |
| `(tabs)/home`             | Blocked  | Blocked  | Web / Android | â€”                                                                                                     | Requires authorized session; browser/native tooling unavailable     |
| `(tabs)/settings`         | Blocked  | Blocked  | Web / Android | â€”                                                                                                     | Requires authorized session; browser/native tooling unavailable     |
| `(tabs)/sources`          | Blocked  | Blocked  | Web / Android | â€”                                                                                                     | Requires authorized session; browser/native tooling unavailable     |
| `(tabs)/transactions`     | Blocked  | Blocked  | Web / Android | â€”                                                                                                     | Requires authorized session; browser/native tooling unavailable     |
| `+not-found`              | Blocked  | Blocked  | Web / Android | â€”                                                                                                     | Browser/native tooling unavailable                                  |
| `component-test`          | Blocked  | Blocked  | Web / Android | â€”                                                                                                     | Auth-guarded; browser/native tooling unavailable                    |
| `onboarding/currency`     | Blocked  | Blocked  | Web / Android | â€”                                                                                                     | Requires authorized session; browser/native tooling unavailable     |
| `onboarding/name`         | Blocked  | Blocked  | Web / Android | â€”                                                                                                     | Requires authorized session; browser/native tooling unavailable     |
| `onboarding/source`       | Blocked  | Blocked  | Web / Android | â€”                                                                                                     | Requires authorized session; browser/native tooling unavailable     |
| `sources/[id]`            | Blocked  | Blocked  | Web / Android | â€”                                                                                                     | Requires authorized session; browser/native tooling unavailable     |
| `theme-preview`           | Blocked  | Blocked  | Web / Android | â€”                                                                                                     | Auth-guarded development route; browser/native tooling unavailable  |

### Shared-component final statuses

| Component                | Light   | Dark    | Platform      | Evidence path | Blocker                                                          |
| ------------------------ | ------- | ------- | ------------- | ------------- | ---------------------------------------------------------------- |
| `PlaceholderScreen.tsx`  | Blocked | Blocked | Web / Android | â€”           | No genuine component capture; browser/native tooling unavailable |
| `PrivacyPolicyLink.tsx`  | Blocked | Blocked | Web / Android | â€”           | No genuine component capture; browser/native tooling unavailable |
| `sources/SourceForm.tsx` | Blocked | Blocked | Web / Android | â€”           | No genuine component capture; browser/native tooling unavailable |
| `ui/ConfirmSheet.tsx`    | Blocked | Blocked | Web / Android | â€”           | No genuine component capture; browser/native tooling unavailable |
| `ui/EmptyState.tsx`      | Blocked | Blocked | Web / Android | â€”           | No genuine component capture; browser/native tooling unavailable |
| `ui/InlineError.tsx`     | Blocked | Blocked | Web / Android | â€”           | No genuine component capture; browser/native tooling unavailable |
| `ui/LoadingState.tsx`    | Blocked | Blocked | Web / Android | â€”           | No genuine component capture; browser/native tooling unavailable |
| `ui/OfflineBanner.tsx`   | Blocked | Blocked | Web / Android | â€”           | No genuine component capture; browser/native tooling unavailable |
| `ui/Toast.tsx`           | Blocked | Blocked | Web / Android | â€”           | No genuine component capture; browser/native tooling unavailable |

---

## D2 EVIDENCE RECONCILIATION â€” 2026-12-01

**Updated visual evidence count: 8 of 22 locally inventoried screens have existing Light and Dark Web captures.**

The following existing screenshot pairs were visually inspected and confirmed by the project owner. D5-origin files retain their original filenames and provenance; they are not represented as newly captured D2 screenshots.

| Screen                          | Light evidence                                      | Dark evidence                                      | Provenance / limitation                                      |
| ------------------------------- | --------------------------------------------------- | -------------------------------------------------- | ------------------------------------------------------------ |
| Welcome                         | `d5-qa-fix-welcome-light.png`                       | `d5-qa-fix-welcome-dark.png`                       | Existing D5 Web captures                                     |
| Signup                          | `d2-theme-audit-light-1024x768.png`                 | `d2-theme-audit-dark-1024x768.png`                 | Dedicated D2 Web captures                                    |
| Check Email                     | `d5-qa-fix-check-email-light.png`                   | `d5-qa-fix-check-email-dark.png`                   | Existing D5 Web captures; placeholder email only             |
| Login                           | `d5-qa-fix-login-light.png`                         | `d5-qa-fix-login-dark.png`                         | Existing D5 Web captures                                     |
| Forgot Password                 | `d2-theme-audit-light-forgot-password-1024x768.png` | `d2-theme-audit-dark-forgot-password-1024x768.png` | Dedicated D2 Web captures                                    |
| Privacy                         | `d5-qa-fix-privacy-light.png`                       | `d5-qa-fix-privacy-dark.png`                       | Existing D5 Web captures; top portion of scrollable document |
| Terms                           | `d5-qa-fix-terms-light.png`                         | `d5-qa-fix-terms-dark.png`                         | Existing D5 Web captures; top portion of scrollable document |
| Reset Password â€” invalid link | `d5-qa-fix-reset-invalid-link-light.png`            | `d5-qa-fix-reset-invalid-link-dark.png`            | Existing D5 Web captures; invalid-link state only            |

The D5 Signup pair is not counted separately because Signup is already represented by the dedicated D2 pair.

**Remaining visual evidence gaps:**

- 14 of the 22 locally inventoried screens do not yet have an accepted Light/Dark screenshot pair in this inventory.
- Nine shared components have owner-confirmed Light/Dark visual reviews in Copilot and Codex sessions; repository screenshot paths and hashes are not yet indexed.
- Authenticated Home, Sources, and Settings still require an authorized test session for genuine visual inspection.
- Native Android route evidence is retained for eight public or invalid-link states; remaining native coverage and any required splash evidence are tracked separately.
- These 22 screens are a local code inventory, not an authoritative Sprint 1 scope list. PRD v2.4, BRD v2.4, and Technical Architecture v1.3 were not available for scope confirmation.
- Existing D5 screenshots are reusable historical Web evidence. Their provenance is preserved; this reconciliation does not claim they were newly captured for D2.

This reconciliation does not change the separate Product Owner acceptance status.

---

## Current Android verification status â€” 2026-12-02

Native verification is now available for eight public or invalid-link route states.
The capture device was the running `WPT_API36_Lite` Android API 36 emulator at
320Ã—640. Each Light/Dark pair below is retained under `docs/evidence/` and was
visually inspected. Welcome was switched from Light to Dark on the same running
process using the system appearance command.

| Route/state                           | Light    | Dark     | Platform | Evidence                                                                                                            |
| ------------------------------------- | -------- | -------- | -------- | ------------------------------------------------------------------------------------------------------------------- |
| Welcome                               | Verified | Verified | Android  | `d2-android-welcome-system-light-live-api36-20261201.png`; `d2-android-welcome-system-dark-live-api36-20261201.png` |
| Login                                 | Verified | Verified | Android  | `d2-android-login-light-api36-20261201.png`; `d2-android-login-dark-api36-20261201.png`                             |
| Signup                                | Verified | Verified | Android  | `d2-android-signup-light-api36-20261201.png`; `d2-android-signup-dark-api36-20261201.png`                           |
| Forgot Password                       | Verified | Verified | Android  | `d2-android-forgot-password-ui-light-api36-20261201.png`; `d2-android-forgot-password-ui-dark-api36-20261201.png`   |
| Terms                                 | Verified | Verified | Android  | `d2-android-terms-ui-light-api36-20261201.png`; `d2-android-terms-ui-dark-api36-20261201.png`                       |
| Privacy                               | Verified | Verified | Android  | `d2-android-privacy-ui-light-api36-20261201.png`; `d2-android-privacy-ui-dark-api36-20261201.png`                   |
| Reset Password â€” invalid-link state | Verified | Verified | Android  | `d2-android-reset-password-light-api36-20261201.png`; `d2-android-reset-password-dark-api36-20261201.png`           |
| Verify â€” invalid-link state         | Verified | Verified | Android  | `d2-android-verify-light-api36-20261201.png`; `d2-android-verify-dark-api36-20261201.png`                           |

The remaining route entries are Not verified or Blocked, not assumed verified from
source inspection. Home, Sources, Settings, onboarding, source detail, component-test,
and authenticated flows still need an authorized session and/or further retained
evidence. The nine shared components have owner-confirmed Light/Dark visual reviews completed in Copilot and Codex sessions. This is recorded as owner-confirmed visual verification, not independently indexed repository evidence. Exact screenshot filenames, repository paths, and hashes have not yet been registered. The existing gallery Light/Dark files remain excluded as proof because they have identical hashes. The official PRD v2.4, BRD v2.4, and Technical
Architecture v1.3 were unavailable; the 22-route inventory remains provisional.

## Authenticated screen verification — 2026-12-02

| Screen   | Light   | Dark    | Platform | Evidence | Blocker                                                                      |
| -------- | ------- | ------- | -------- | -------- | ---------------------------------------------------------------------------- |
| Home     | Blocked | Blocked | Android  | —        | No approved hosted test account/session; no authenticated screenshot created |
| Sources  | Blocked | Blocked | Android  | —        | No approved hosted test account/session; no authenticated screenshot created |
| Settings | Blocked | Blocked | Android  | —        | No approved hosted test account/session; no authenticated screenshot created |

The owner-confirmed Light/Dark review of nine shared components is preserved as a
review record, but no repository screenshot paths are claimed for it. Required owner
action: provide an approved isolated non-production project, dedicated test
account/inbox, and explicit authorization for normal login/session/logout verification.

## Requirements source update — 2026-12-02

The supplied PRD v2.1 and BRD v2.1 PDFs are now recorded as requirements references.
They support the theme, accessibility, authentication, onboarding, sources, loading,
empty, offline, and RLS audit areas. Their broad Settings/Appearance requirements are
not implemented because the direct task instruction explicitly limits Settings to Log
out only. This is a Product Owner scope conflict, not an implementation omission to
silently resolve. PRD v2.4, BRD v2.4, and Architecture v1.3 remain unavailable.

## Additional public Android evidence — 2026-12-02

| Route                     | Light    | Dark     | Platform | Evidence                                                                                                                |
| ------------------------- | -------- | -------- | -------- | ----------------------------------------------------------------------------------------------------------------------- |
| `+not-found`              | Verified | Verified | Android  | `d2-android-not-found-light-api36-20261202.png`; `d2-android-not-found-dark-api36-20261202.png`                         |
| `(public)/delete-account` | Verified | Verified | Android  | `d2-android-delete-account-public-light-api36-20261202.png`; `d2-android-delete-account-public-dark-api36-20261202.png` |

These pairs were captured from the real installed APK and visually inspected at 320×640.
Authenticated routes, guarded Check Email, onboarding, source detail, transactions,
and the component gallery remain blocked or not independently verified.
