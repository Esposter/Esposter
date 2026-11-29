# Duplicate test code

The setup that test, type-test and bench files repeat across suites, carried across the suites written before the rule was written down. Standing: a unit's date says the rules below held there on that date, and the pass resumes from the files changed since.

## Rules

| Rule                                                                                                                                   | Owner                                         |
| -------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| A helper two suites share is a `.test.ts`, a hook block two suites copy is a `setup*` fixture, and a table of cases is one `test.each` | `testing` — `references/test-helper-files.md` |
| A fixture object two readers write is one `describe`-scope `const` or a `base*` spread, never a copy                                   | `test-values` — `references/shared-data.md`   |

The finder's gate holds production code to no clone (`scripts/src/workspace/source/duplicateCode.test.ts`). The test files leave that gate while this ledger drains them, so this sweep is the only reader of them.

## Find recipe

```bash
pnpm ai:sweep:duplicate-code --tests
```

The finder's filters are the gate's: a clone that is only imports, declarations or numeric rows is not listed, and `getDuplicateCodeFindings.test.ts` pins them. A finding is a candidate, and the pass decides which shape holds it.

## Next enforceable

When every unit's cells are dated, `DUPLICATE_CODE_TEST_GLOBS` leaves the ignore list in `scripts/src/services/sweeps/duplicateCode/constants.ts`, the gate holds every test file, and the `--tests` flag goes with them.
