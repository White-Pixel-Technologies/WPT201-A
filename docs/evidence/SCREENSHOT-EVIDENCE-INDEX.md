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
- `d6-completion-forgot-generic-confirmation-ui-preview.png`, `d6-completion-forgot-generic-confirmation-ui-preview-captured.png`, and `d6-completion-forgot-loading-ui-preview.png` are byte-identical (SHA-256 `558A26A2DEBD56DD770D8E34AC5AEC9B345739B0943D46F0402725912C376D28`). The â€œloadingâ€ filename is not loading-state evidence.
- `d6-completion-forgot-invalid-email-ui-preview.png` and `d6-completion-forgot-offline-ui-preview.png` are byte-identical (SHA-256 `EA81E1FA3EFEF222F8F048C1E00534276C4487BAA2DA517D3D34164E68941CDA`). The â€œofflineâ€ filename is not offline-state evidence; use the `offline-state` capture.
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

See the [D2 Light/Dark coverage checklist](./D2-SCREEN-COVERAGE-CHECKLIST.md) for all 22
locally inventoried themed screens and nine shared components, including explicit gaps.

Four genuine local Expo Web screenshots were captured at a 1024Ã—768 CSS viewport:

- Signup â€” [Light](./d2-theme-audit-light-1024x768.png), [Dark](./d2-theme-audit-dark-1024x768.png)
- Forgot Password â€” [Light](./d2-theme-audit-light-forgot-password-1024x768.png), [Dark](./d2-theme-audit-dark-forgot-password-1024x768.png)

The browser used explicit Light/Dark theme preferences for the captures. Separately, changing its emulated system preference from Dark to Light and back updated the Signup input fill and border immediately without restarting the page. The stored preference was restored to unset and the browser preference restored to Dark. These are web screenshots only; they do not prove native splash/device behavior, authenticated-screen appearance, hosted Auth behavior, or approved Design Pack compliance.

### Sprint 1 follow-up

The public Signup screen was rechecked in System mode. Emulating a Light-to-Dark system change updated the heading color from `rgb(44, 44, 42)` to `rgb(232, 230, 223)` without a reload. Genuine Light and Dark captures were displayed by the browser tool during this follow-up, but no new files were retained. The four saved paths listed above remain the persistent D2 screenshots.

Home, Sources, and Settings are authenticated screens. No authorized signed-in browser session was available, so these screens were not opened or represented with mock screenshots. D-21â€™s single Log out row is covered in the Light/Dark component test, not by visual screenshot evidence. The PO clarification prohibits adding an Appearance selector or another Settings row.

## D9

No genuine D9 screenshot set was found. Amount behavior is verified through unit and component tests.

## Provenance and limits

No hosted Supabase session, email delivery, recovery callback, password update, or sign-in is evidenced by these screenshots. The four saved D2 screenshots are the persisted files listed above; no new D2 PNGs were retained in the Sprint 1 follow-up. No new D5/D6 hosted-flow evidence was captured.

### Task 4/5 execution boundary â€” 2026-12-01

Task 4 is locally verified by focused tests and the checked-in schema/RLS definition. Task 5 retains
only the four genuine Web screenshots above as visual evidence. The Expo Web server started at
`http://localhost:8081`, but no browser surface was available to inspect it or capture new files.
No Android screenshot exists: `adb` is unavailable and the project has no generated `android/`
directory. Authenticated screens and shared components therefore remain Not verified/Blocked in
`D2-SCREEN-COVERAGE-CHECKLIST.md`; no mock session or simulated screenshot was used.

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
- Nine shared components still have no retained component-level screenshot evidence.
- Authenticated Home, Sources, and Settings still require an authorized test session for genuine visual inspection.
- Native Android visual evidence remains separate and pending.
- These 22 screens are a local code inventory, not an authoritative Sprint 1 scope list. PRD v2.4, BRD v2.4, and Technical Architecture v1.3 were not available for scope confirmation.
- Existing D5 screenshots are reusable historical Web evidence. Their provenance is preserved; this reconciliation does not claim they were newly captured for D2.

This reconciliation does not change the separate Product Owner acceptance status.

---

## D2 Android evidence reconciliation â€” 2026-12-02

The Android evidence below was captured from the installed debug APK on the running
`WPT_API36_Lite` emulator (`emulator-5554`, Android API 36, Google APIs x86_64,
320Ã—640). Each pair was visually inspected as the same route/state in Light and Dark
system appearance. The Welcome pair additionally proves live Lightâ†’Dark switching
without reinstalling or reloading the app. Capture method: `adb exec-out screencap -p`.

| Route/state                           | Light screenshot                                          | Dark screenshot                                          | SHA-256 (Light / Dark)                                                                                                                  |
| ------------------------------------- | --------------------------------------------------------- | -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Welcome                               | `d2-android-welcome-system-light-live-api36-20261201.png` | `d2-android-welcome-system-dark-live-api36-20261201.png` | `B432D2D451FDB07EF333DB6E432E79F62D6C5F0FC0B954E288E4DB9E51425D30` / `4B407ED0136886DA3B140873B5B27B28F71CD38DBED166B108B3368A646026D3` |
| Login                                 | `d2-android-login-light-api36-20261201.png`               | `d2-android-login-dark-api36-20261201.png`               | `CE0CE3FEDEE8FAF3AE1BA1C05BCD3EF4CD588211D902B7B3C8E84F8091E9F64F` / `F50A77565B1764FC8D0E5A4B378F9BC9EBFDB7C6FFDA33D6448E94672ECC8710` |
| Signup                                | `d2-android-signup-light-api36-20261201.png`              | `d2-android-signup-dark-api36-20261201.png`              | `DFFFC70CD1989AD14342B2DFA1C2676BAF000C0E79570325E9F261E7740F57BD` / `A34438FFB77AE7EBBAB81695500D325CDFDA12A0B1680B701A6EFAC0A43F88A3` |
| Forgot Password                       | `d2-android-forgot-password-ui-light-api36-20261201.png`  | `d2-android-forgot-password-ui-dark-api36-20261201.png`  | `CE8065515CF4383269CEDE0FE5291E8C2769B0CAC4781CEC4EC02344FA6298B2` / `76628B0608B942ACB211DE0A70F7F7A332EEA1D35F41BE59ACDCC5018B899E77` |
| Terms                                 | `d2-android-terms-ui-light-api36-20261201.png`            | `d2-android-terms-ui-dark-api36-20261201.png`            | `44C6B68549286C236FA25C8FDD348BC94A8DEDAFB687352517252D68E5EB5C5D` / `295B3004AF709E3B0BC9CDEFF2FA8A0184268EE7A1B4B46F46AAF65B4A03CEFF` |
| Privacy                               | `d2-android-privacy-ui-light-api36-20261201.png`          | `d2-android-privacy-ui-dark-api36-20261201.png`          | `58CA8318C7CADFA87A3A61930CCEE95FDF54D5931D56C4EE1F893501CF7A27C2` / `37723AA648C35E8DD66D45A10B461A56845B9A39DA4CCF7F020421A75AB66D72` |
| Reset Password â€” invalid-link state | `d2-android-reset-password-light-api36-20261201.png`      | `d2-android-reset-password-dark-api36-20261201.png`      | `D5B2A8689887D9D998715A2D94AF54661BBA24C33B05C7CD7FB740CA13ECD5E1` / `DA032B19C03A22FF8F38AA6C8332B6FE0E8D3020F638421963653E4A36D71298` |
| Verify â€” invalid-link state         | `d2-android-verify-light-api36-20261201.png`              | `d2-android-verify-dark-api36-20261201.png`              | `3193F8A22C76E927EF1899705E3842BA8FBAE69A692102D4E4893812326B489A` / `D658F71D45F90FD286934360541605EC65133A1D2CE2DA849DC4D34F885DA289` |

The projectâ€™s prior reconciliation was 8/22 route entries. This run adds six new
route entries beyond that baseline (Welcome, Login, Terms, Privacy, Reset Password,
and Verify); Signup and Forgot Password are additional Android evidence for already
accepted route entries. The reconciled route-entry count is therefore 14/22, subject
to the stated provisional local inventory. The direct-link probe images that rendered
the wrong or stale route state remain preserved but are excluded from this table.

The existing `d2-components-light.png` and `d2-components-dark.png` are not accepted
component evidence: both hash to
`3E65C653024B47159B9DC1D851DB5F33237D907B5D33175839FEE3082D160A0C`.

### Shared-component Light/Dark review — owner confirmation, 2026-12-02

The project owner confirms that all nine shared components were visually reviewed
in both Light and Dark modes in Copilot and Codex sessions. This is recorded as
owner-confirmed review completion. The session captures have not yet been indexed
with repository-relative filenames, paths, or hashes, so this index does not claim
that those files are retained in the repository. The identical-hash gallery pair
above remains excluded as evidence.

The nine components covered by the D2 checklist are PlaceholderScreen,
PrivacyPolicyLink, SourceForm, ConfirmSheet, EmptyState, InlineError,
LoadingState, OfflineBanner, and Toast. This component review is separate from
the 14/22 route-entry inventory and does not increase that route count.

## Authenticated screen evidence status — 2026-12-02

No new authenticated screenshots were created. Home, Sources, and Settings remain
`Blocked / Blocked` for Light/Dark because no approved non-production account and no
explicit authorization for hosted login were available. Logged-out or locally mocked
screens must not be indexed as authenticated evidence.

The owner-confirmed visual review of the nine shared components remains preserved in
the historical record. It is not represented as retained screenshot evidence because
the repository does not contain distinct accepted Light/Dark component captures.

## Additional public Android route pairs — 2026-12-02

These pairs were captured from the running installed APK on `WPT_API36_Lite`
(`emulator-5554`, Android API 36, 320×640). The Light and Dark images were visually
inspected and are distinct genuine renders.

| Route                 | Light                                                       | Dark                                                       | SHA-256 Light / Dark                                                                                                                    |
| --------------------- | ----------------------------------------------------------- | ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Public Delete Account | `d2-android-delete-account-public-light-api36-20261202.png` | `d2-android-delete-account-public-dark-api36-20261202.png` | `546AAED640304974026CED27502DE99B9C8F4612BF18593A22D3458148DFDF88` / `33F7E0166CC14308A6AC6B827EF4A96ACF7C3429C28AD4EB659296FC1F1FC136` |
| Not Found             | `d2-android-not-found-light-api36-20261202.png`             | `d2-android-not-found-dark-api36-20261202.png`             | `33A7368115A2EC7A6CC108A614665122C24288D3B4BE8BA5DE5D42DF38A3671B` / `F607AA8A5AB0B1D6CB89102ED54B27FB201A2FB250B959E11E392799FDF3C6A2` |

These are additional public Android pairs. They do not resolve authenticated-route or
component-gallery blockers, and the historical 14/22 project count remains provisional
until overlapping Web/Android entries are reconciled into a unique route set.
