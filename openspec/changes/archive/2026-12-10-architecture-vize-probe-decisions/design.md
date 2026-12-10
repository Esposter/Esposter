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

## Why it was open

The probe's method says an adopt-after-a-fix row is named once its fix lands. A reject row stays out with its reason as
the whole record. Both are valid end states, so which one a row takes is a design decision, not a repair. The archive
commit calls every row decided, but records no reversal, so the decision could not be read off the history.

## Decision

Reject stands for 20 rows, and `vue/no-v-html` is deferred rather than rejected, as the bullet below records. The choice
is taken by the recommended option, and each row keeps the reject or defer and the reason the archive records.

- **Why not adopt after a fix.** Each archived reason names a concrete cost or conflict: a formatter that undoes the
  rule, a behaviour change at named sites, a rule that misreads a cascade or a namespace component, or a rollout whose
  every site needs its own design call, such as a template split, a prop default, a key per row or an emit change.
  Adopting the 21 would open a rollout for each, and most of those rollouts are design work rather than a lint fix.
- **`vue/no-v-html`.** Its reason says some sources are not sanitiser outputs, so each is a security change. That fix
  waits on a decision the repository has not made, which is the defer class, so the row is held in
  [`openspec/deferred/architecture/vize-no-v-html/design.md`](../../../deferred/architecture/vize-no-v-html/design.md)
  with its revisit trigger. The rule stays out until that change lands.
- **Not filed as deferred.** The other reject rows name a concrete cost or conflict rather than a pending design, so none
  of them is filed as deferred.
- **Task 1.2 is void.** No row is kept as adopt after a fix, so no rollout is owed, and the task is removed.
- **Where the record lives.** The archive is not rewritten, so the choice is recorded in this change, which is archived
  with it. The archived probe table's reject rows and their reasons stay the record of each rule.

None of the 21 is named in `vite/vueOptions.ts`, which the decision leaves as it is.
