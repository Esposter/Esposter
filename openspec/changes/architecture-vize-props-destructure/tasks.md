# Tasks

## 1. The ban

- [ ] 1.1 Write `restrictedPropsSyntaxes.test.ts` with one test for each scenario of the delta: "a component binds its props object to a name", "a component destructures the props it reads", "a component that only its template reads leaves its props unbound" and "a component forwards its whole props object to a native element". The assigned fixtures include the `withDefaults` wrapper. Verified by `pnpm -C scripts exec vitest run src/services/oxlint/selectorBan/syntaxes/restrictedPropsSyntaxes.test.ts` failing on the missing module before 1.2.
- [ ] 1.2 Add `restrictedPropsSyntaxes.ts` with one ban over `**/*.vue` and a message naming the destructure. Verified by the same suite passing.

## 2. The sites

- [ ] 2.1 Destructure each component the lint reports that its script reads, and rename each `props.x` read to `x`, in the template too. Verified by `pnpm exec oxlint` reporting no finding of the ban, and by the component tests of each file touched.
- [ ] 2.2 Keep the whole-object pass-through of the four icon components under a `limit` directive that names the forwarded object. Verified by `pnpm exec oxlint` reporting nothing for those bindings, and by `comments/require-directive-kind` accepting the reason.

## 3. The record

- [ ] 3.1 Record the ban in `openspec/specs/architecture/lint-toolchain/design.md`'s decisions and key files, and name it in `.agents/skills/vue/references/props.md`. Verified by the docs test suite under `scripts/src/workspace/docs` passing for these two pages.
- [ ] 3.2 Archive this change into the specs. Verified by `openspec validate architecture-vize-props-destructure --strict` before the archive, and by the merged requirement appearing in `openspec/specs/architecture/lint-toolchain/spec.md` after it.
