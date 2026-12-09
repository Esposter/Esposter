# Vize lint on the all preset

The Vue template lint runs on its `incremental` preset, which turns on only the rules `vite/vueOptions.ts` names. The
repository's posture for oxlint is every rule on, with a rule off only where it does not make sense for us and each
off rule carrying its reason. This change records that posture for vize: which rules the `all` preset adds, which of
them stay off and why, and the order in which the rest roll out, so the move from `incremental` to `all` is a set of
small rollouts instead of one large flip.

## What changes

Nothing built changes. The preset stays `incremental` until the last rollout. This change adds the decision record to
its `design.md` and the rollouts to its `tasks.md`.

## Capabilities

None changes behaviour here, so the change has no spec delta. When a rollout ships, the lint's built behaviour is
recorded in `openspec/specs/architecture/lint-toolchain/`, the capability that owns the vize pass.

## Not in this change

The enforcer that rejects a component binding its whole props object is built in its own change,
`architecture-vize-props-destructure`, because it changes behaviour and ships with its own spec delta.
