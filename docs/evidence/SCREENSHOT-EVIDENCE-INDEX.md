# Screenshot Evidence Index

**Report date:** 2026-12-01

## D5/D6

The existing evidence files are under `docs/evidence/d5-d6/`. The folder contains 43 PNGs; filename count is not evidence count. These are local UI captures only. No screenshot proves hosted Supabase behavior.

Preferred D5 captures:

- `d5-qa-fix-welcome-light.png`
- `d5-qa-fix-welcome-dark.png`
- `d5-qa-fix-signup-light.png`
- `d5-qa-fix-signup-dark.png`
- `d5-qa-fix-signup-offline-light.png`
- `d5-qa-fix-check-email-light.png`
- `d5-qa-fix-check-email-dark.png`

Preferred D5 validation previews:

- `d5-completion-signup-default-ui-preview.png`
- `d5-completion-signup-required-ui-preview.png`
- `d5-completion-signup-invalid-email-ui-preview.png`
- `d5-completion-signup-password-policy-error-ui-preview.png`
- `d5-completion-signup-password-policy-ui-preview.png`

Preferred D6 captures:

- `d6-completion-forgot-default-ui-preview.png`
- `d6-completion-forgot-invalid-email-ui-preview.png`
- `d6-completion-forgot-offline-state-ui-preview.png`
- `d6-completion-forgot-generic-confirmation-ui-preview.png`
- `d6-reset-invalid-link.png`
- `d6-ui-only-forgot-password-full-preview.png`
- `d6-ui-only-reset-password-ready-preview-full.png`
- `d6-ui-only-reset-password-loading-preview.png`
- `d6-ui-only-reset-password-password-mismatch-preview.png`
- `d6-ui-only-reset-password-offline-preview-full.png`

### Screenshot integrity and limitations

- All 43 PNGs were visually inspected; SHA-256 hashes were compared for exact duplicates. No existing screenshot or backup file was modified.
- A transient browser screenshot was inspected during this audit but was not saved as a new file.
- `d6-completion-forgot-generic-confirmation-ui-preview.png`, `d6-completion-forgot-generic-confirmation-ui-preview-captured.png`, and `d6-completion-forgot-loading-ui-preview.png` are byte-identical (SHA-256 `558A26A2DEBD56DD770D8E34AC5AEC9B345739B0943D46F0402725912C376D28`). The “loading” filename is not loading-state evidence.
- `d6-completion-forgot-invalid-email-ui-preview.png` and `d6-completion-forgot-offline-ui-preview.png` are byte-identical (SHA-256 `EA81E1FA3EFEF222F8F048C1E00534276C4487BAA2DA517D3D34164E68941CDA`). The “offline” filename is not offline-state evidence; use the `offline-state` capture.
- `d6-completion-reset-ready-ui-preview.png` shows the invalid-link state, not a ready reset form.
- `d6-reset-invalid-link-ui-preview.png` is clipped horizontally. `d6-ui-only-reset-password-offline-preview.png` is collapsed into a narrow column. `d5-signup-validation-ui-preview-top.png` is cropped. Preserve these files but do not cite them as complete-state evidence.
- `d6-forgot-password.png` is a cropped top portion. `d6-forgot-password-ui-preview-top.png` and `d6-forgot-password-ui-preview-scroll-bottom-full.png` are separate partial captures, not a complete screen.
- `d5-qa-fix-signup-offline-light.png` includes the scroll indicator and does not show the lower legal content in the captured viewport. The full form is scrollable.
- Terms/Privacy captures show the top of scrollable documents only. They contain policy text, not user data.
- The Check Email captures use only the placeholder `preview@example.invalid`; they do not prove account creation or email delivery.
- D6 UI-only previews use deterministic local state. Their existence does not prove a recovery token, email delivery, backend update, or sign-in.

### Live local viewport review

Expo web routes for Welcome, Signup, Check Email, Login, Forgot Password, Verify Email, and Reset Password were inspected at 320x568, 390x844, 430x932, and 1024x768. No horizontal overflow was observed. Signup scrolls at the short viewport; its password visibility text initially overflowed the row at 320px and was corrected with `minWidth: 0`, then verified to fit. The task form expands to viewport width at 1024px; no approved wide-screen design criterion is available, so that design question remains NOT VERIFIED. Browser inspection does not establish native safe-area, soft-keyboard, VoiceOver, or TalkBack behavior.

## D2

Four genuine local Expo Web screenshots were captured at a 1024×768 CSS viewport:

- Signup — [Light](./d2-theme-audit-light-1024x768.png), [Dark](./d2-theme-audit-dark-1024x768.png)
- Forgot Password — [Light](./d2-theme-audit-light-forgot-password-1024x768.png), [Dark](./d2-theme-audit-dark-forgot-password-1024x768.png)

The browser used explicit Light/Dark theme preferences for the captures. Separately, changing its emulated system preference from Dark to Light and back updated the Signup input fill and border immediately without restarting the page. The stored preference was restored to unset and the browser preference restored to Dark. These are web screenshots only; they do not prove native splash/device behavior, authenticated-screen appearance, hosted Auth behavior, or approved Design Pack compliance.

## D9

No genuine D9 screenshot set was found. Amount behavior is verified through unit and component tests.

## Provenance and limits

No hosted Supabase session, email delivery, recovery callback, password update, or sign-in is evidenced by these screenshots. D2 browser screenshots were saved during this execution as listed above. No new D5/D6 hosted-flow evidence was captured.
