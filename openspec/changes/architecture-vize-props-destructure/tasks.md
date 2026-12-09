# Tasks

## 1. The ban

- [ ] 1.1 Write `restrictedPropsSyntaxes.test.ts` with four fixtures: an assigned `defineProps`, an assigned
      `withDefaults(defineProps(...))`, a destructured `defineProps`, and an unbound `defineProps`. Verified by a run of
      `pnpm -C scripts exec vitest run src/services/oxlint/selectorBan/syntaxes/restrictedPropsSyntaxes.test.ts` failing on the
      missing module before 1.2.
- [ ] 1.2 Add `restrictedPropsSyntaxes.ts` with one ban over `**/*.vue` and a message naming the destructure. Verified by the
      same suite passing.

## 2. The sites

- [ ] 2.1 Destructure each component the lint reports that its script reads, and rename each `props.x` read to `x`. Verified by
      `pnpm exec oxlint` reporting no finding of the ban, and by the component tests of each file touched.
- [ ] 2.2 Keep the whole-object pass-through in the icon components under a `limit` directive that names the forwarded
      object. Verified by `pnpm exec oxlint` reporting nothing for those bindings, and by `comments/require-directive-kind`
      accepting the reason.

## 3. The record

- [ ] 3.1 Record the ban in `openspec/specs/architecture/lint-toolchain/design.md`'s decisions and key files, and name it in
      `.agents/skills/vue/references/props.md`. Verified by the docs test suite under `scripts/src/workspace/docs` passing for
      these two pages.
- [ ] 3.2 Archive this change into the specs. Verified by `openspec validate architecture-vize-props-destructure --strict`
      before the archive and the merged requirement appearing in `openspec/specs/architecture/lint-toolchain/spec.md` after it.
