# D2 Theme System — Audit and Verification Report

**Report date:** 2026-12-01
**Branch:** `fix/d5-welcome-signup-recovery`
**HEAD:** `d34374c62231b88706ac8dae772f939a77677bbc`
**Status:** LOCAL IMPLEMENTATION VERIFIED; PO ACCEPTANCE NOT COMPLETE

## Implementation findings

| Area                       | Finding                                                                                                                                                                                                                                    | Evidence                                                                                                    |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| Theme modes                | System follows the OS/browser scheme; Light and Dark use their explicit palettes. Switching updates rendered colors without an app restart.                                                                                                | `src/theme/theme-context.tsx`; `src/theme/__tests__/theme-context.test.tsx`; same-page browser media change |
| Persistence                | AsyncStorage restores the selected mode and writes new selections. A late initial read can no longer overwrite a mode selected during hydration.                                                                                           | `src/theme/theme-context.tsx`; persistence, remount, and race regression tests                              |
| Screen/component styling   | Reviewed 22 app screens and 9 themed shared components. No hardcoded hex colors or obsolete theme imports were found in screens/components; active styles use semantic theme tokens. Native config retains its app-icon and splash colors. | Repository search; D2/auth tests                                                                            |
| Borders and error surfaces | Light border changed from `#D3D1C7` to `#85847B`; dark border from `#444441` to `#777772`. Four auth screens now use `errorBackground` instead of translucent string concatenation.                                                        | `src/theme/colors.ts`; Login, Signup, Forgot Password, Reset Password                                       |
| Toast Undo                 | Undo now uses the same inverse foreground as the toast message rather than the primary accent, fixing Light-mode contrast.                                                                                                                 | `src/components/ui/Toast.tsx`; `src/theme/__tests__/theme-components.test.tsx`                              |
| Splash                     | Added a dark splash background matching the dark app background. Public Expo config and web/Android exports validate the setting.                                                                                                          | `app.config.ts`; Expo config/export checks                                                                  |

## Measured contrast

The local contrast regression test checks at least **4.5:1** for selected semantic text/status pairs and **3:1** for borders against background, surface, secondary-surface, and input backgrounds.

| Pair                                |   Light |    Dark |
| ----------------------------------- | ------: | ------: |
| Body text / background              | 13.06:1 | 13.96:1 |
| Secondary text / background         |  6.06:1 |  7.21:1 |
| Primary / background                |  5.79:1 |  8.68:1 |
| On-primary / primary                |  6.20:1 |  8.68:1 |
| Error / error background            |  6.19:1 |  6.30:1 |
| Warning / warning background        |  6.04:1 |  5.35:1 |
| Success / success background        |  5.52:1 |  6.53:1 |
| Border minimum over tested surfaces |  3.27:1 |  3.11:1 |

These are local token calculations, not a claim of approved Design Pack compliance. Tag-color label contrast was not measured because tag colors are currently shown as preview swatches, not used as labeled tag backgrounds in application components.

## Screen-by-screen source review

The following 22 themed screen files were checked for semantic theme-token use and hardcoded color values. “Source review” is not a claim of visual browser inspection; only the four screens explicitly marked as captured were visually rendered in both modes.

| Screen                                | Source review                                              | Browser visual          |
| ------------------------------------- | ---------------------------------------------------------- | ----------------------- |
| `src/app/(auth)/check-email.tsx`      | Theme tokens                                               | Not captured            |
| `src/app/(auth)/forgot-password.tsx`  | Theme tokens; semantic error surface                       | Light and Dark captured |
| `src/app/(auth)/login.tsx`            | Theme tokens; semantic error surface                       | Not captured            |
| `src/app/(auth)/signup.tsx`           | Theme tokens; semantic error surface                       | Light and Dark captured |
| `src/app/(auth)/welcome.tsx`          | Theme tokens                                               | Not captured            |
| `src/app/(public)/delete-account.tsx` | Theme tokens; dual-mode component test                     | Not captured            |
| `src/app/(public)/privacy.tsx`        | Theme tokens                                               | Not captured            |
| `src/app/(public)/reset-password.tsx` | Theme tokens; semantic error surface                       | Not captured            |
| `src/app/(public)/terms.tsx`          | Theme tokens                                               | Not captured            |
| `src/app/(public)/verify.tsx`         | Theme tokens                                               | Not captured            |
| `src/app/(tabs)/_layout.tsx`          | Theme tokens for tab surfaces, labels, and icons           | Not captured            |
| `src/app/(tabs)/home.tsx`             | Theme tokens                                               | Not captured            |
| `src/app/(tabs)/settings.tsx`         | Theme tokens; currently only Log out is exposed            | Not captured            |
| `src/app/(tabs)/sources.tsx`          | Theme tokens for cards, status colors, icons, and controls | Not captured            |
| `src/app/(tabs)/transactions.tsx`     | Theme tokens                                               | Not captured            |
| `src/app/+not-found.tsx`              | Theme tokens                                               | Not captured            |
| `src/app/component-test.tsx`          | Theme tokens; dual-mode component-page test                | Not captured            |
| `src/app/onboarding/currency.tsx`     | Theme tokens                                               | Not captured            |
| `src/app/onboarding/name.tsx`         | Theme tokens                                               | Not captured            |
| `src/app/onboarding/source.tsx`       | Theme tokens                                               | Not captured            |
| `src/app/sources/[id].tsx`            | Theme tokens                                               | Not captured            |
| `src/app/theme-preview.tsx`           | Theme tokens; development-only and behind root auth guard  | Not captured            |

The nine shared themed component files reviewed were `PlaceholderScreen.tsx`, `PrivacyPolicyLink.tsx`, `SourceForm.tsx`, `ConfirmSheet.tsx`, `EmptyState.tsx`, `InlineError.tsx`, `LoadingState.tsx`, `OfflineBanner.tsx`, and `Toast.tsx`. Their active screen/component color styles use theme tokens; Toast Undo additionally has a Light/Dark regression test.

## Visual verification

Genuine local Expo Web screenshots were captured at a **1024×768 CSS viewport** for Signup and Forgot Password in both explicit palette modes:

- Signup: [Light](./d2-theme-audit-light-1024x768.png), [Dark](./d2-theme-audit-dark-1024x768.png)
- Forgot Password: [Light](./d2-theme-audit-light-forgot-password-1024x768.png), [Dark](./d2-theme-audit-dark-forgot-password-1024x768.png)

The browser rendered the same page while its emulated system preference changed from Dark to Light and back; input fills and border colors changed immediately. The stored preference was unset afterward and the browser preference restored to Dark. Screenshots are web-only and do not show native splash rendering, authenticated application screens, or hosted Auth behavior.

## Quality verification

- D2-focused Jest: 3 suites, 16 tests passed.
- Focused D5/D6 regression set: 4 suites, 89 tests passed.
- Full Jest: 17 suites, 207 tests passed.
- TypeScript, ESLint, Expo Doctor (21/21), public Expo config, web export, Android JavaScript export, targeted Prettier, and `git diff --check`: passed.
- Expo exports are bundle checks, not native APK/AAB builds or device tests.

## Limitations and decisions

- The approved BRD/PRD/Design Pack v1.0 is not present; exact visual compliance remains unverified.
- Settings currently exposes only Log out. Mode changes are available through the development-only `/theme-preview` route (behind the root auth guard) and the theme API; there is no production theme selector. The PO/Tech Lead must decide whether that selector is in D2 scope. No Settings/navigation change was made speculatively.
- No native emulator/device was available for Light/Dark screen or splash inspection. Native appearance, safe areas, and assistive-technology behavior are not claimed.
- PO approval and official card closure are external and remain pending.

## Acceptance status

D2 is **not fully verified and is not yet accepted**. Local implementation, tests, contrast calculations, browser evidence, and bundle/config checks are ready for PO review. Design Pack confirmation, the production-selector scope decision, native visual verification if required, and explicit PO acceptance remain outstanding.
