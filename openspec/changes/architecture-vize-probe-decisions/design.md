# Vize probe decisions

## The conflict

The archived probe is `openspec/changes/archive/2026-12-09-architecture-vize-rule-probe/design.md`. Its table is the
record of which vize rules the list adopts, adopts after a fix, or rejects. Compared with the table as it stood before
the archive move, these 21 rows differ in their decision, and their reasons were rewritten with them:

- `css/no-display-none`, `css/no-hardcoded-values`, `css/no-important`
- `script/consistent-props-emits-key-quotes`, `script/no-next-tick`, `script/no-with-defaults`,
  `script/prefer-ref-over-reactive`, `script/require-default-prop`
- `ssr/no-browser-globals-in-ssr`, `ssr/no-hydration-mismatch`
- `vue/max-template-complexity`, `vue/no-array-index-key`, `vue/no-literals-in-template`,
  `vue/no-ref-object-reactivity-loss`, `vue/no-setup-props-reactivity-loss`, `vue/no-unused-properties`,
  `vue/no-unused-script-vars`, `vue/no-v-for-template-key`, `vue/no-v-html`, `vue/prefer-single-event-payload`,
  `vue/v-if-else-key`

The rollout tasks of the same change changed with them: a family that named these rules as adopted after a fix now
says they are rejected in the design.

## Why it is open

The probe's method says an adopt-after-a-fix row is named once its fix lands. A reject row stays out with its reason as
the whole record. Both are valid end states, so which one a row takes is the owner's design decision, not a repair. The
archive commit calls every row decided, but records no reversal, so the decision cannot be read off the history.

## Decision needed

For each of the 21 rows, the owner chooses one of two records:

- **Reject stands.** The archived table is correct as it is. Its reason is the whole record, and the archive needs no edit.
- **Adopt after a fix stands.** The archived table is restored to the recorded decision and the rollout for the rule
  is added as a task under 1.2 in `tasks.md`, with its sites counted from the tree at the time of the rollout.

Until the owner decides, the archive is read as the record it is, and no rule in the 21 is named in `vite/vueOptions.ts`.
