# D9 Amount Input — Final Acceptance Report

**Report date:** 2026-12-01
**Branch:** `fix/d5-welcome-signup-recovery`
**HEAD:** `d34374c`
**Status:** READY FOR REVIEW

## Acceptance mapping

| Acceptance item                           | Result                 | Evidence                                                                                        |
| ----------------------------------------- | ---------------------- | ----------------------------------------------------------------------------------------------- |
| Whole number blur becomes `50.00`         | PASS                   | `src/lib/__tests__/amountInput.test.ts`; `src/components/sources/__tests__/amountBlur.test.tsx` |
| Plain zero blur becomes `0.00`            | PASS                   | `src/lib/__tests__/amountInput.test.ts`                                                         |
| One decimal becomes `7.50`                | PASS                   | `src/lib/__tests__/amountInput.test.ts`; `src/components/sources/__tests__/amountBlur.test.tsx` |
| Two decimals remain two decimals          | PASS                   | `finishAmountInput` implementation and amount tests                                             |
| Leading dot becomes `0.50`                | PASS                   | `src/lib/__tests__/amountInput.test.ts`                                                         |
| Trailing decimal finishes as two decimals | PASS                   | `src/lib/money.ts`; amount blur tests                                                           |
| Empty input remains empty                 | PASS                   | `finishAmountInput('') === ''`; source blur test                                                |
| Zero and `0.` become `0.00`               | PASS                   | unit test covers `0.`; onboarding blur test covers `0.`                                         |
| Invalid letters/dots rejected             | PASS                   | keypad sanitization tests                                                                       |
| Third decimal blocked                     | PASS                   | `sanitizeAmountInput('0.001', '0.00') === '0.00'`                                               |
| Maximum amount enforced                   | PASS                   | unit tests for `999999999.99` and the next billion                                              |
| React Hook Form dirty/validate behavior   | PASS locally           | SourceForm uses `shouldDirty` and `shouldValidate` on paste, change, and blur                   |
| Stable source ID and idempotent retry     | PASS in implementation | stable `sourceIdRef`; `getOrCreateSourceId`; source retry tests                                 |
| Functional setters in onboarding          | PASS locally           | onboarding source amount handlers use functional state setters                                  |

## Implementation

- Core behavior: `src/lib/money.ts`
- Source form integration: `src/components/sources/SourceForm.tsx`
- Onboarding integration: `src/app/onboarding/source.tsx`
- Unit coverage: `src/lib/__tests__/amountInput.test.ts`
- Component coverage: `src/components/sources/__tests__/amountBlur.test.tsx`

## Verification

- Full Jest: 16 suites, 199 tests passed.
- TypeScript: passed.
- ESLint: passed.
- Web and Android exports: passed.
- Diff whitespace: passed.

## Visual evidence

No genuine D9 screenshot capture was found or created. Component-test evidence is deterministic but does not replace visual acceptance. PO review should request visual confirmation only if it is required.

## Known limitation

- PO approval and official card closure are external and not represented as complete.
