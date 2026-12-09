# Vize rule probe

The vize template lint runs the rules its `incremental` list names in `vite/vueOptions.ts`. The `all` preset is not a
target and is never switched on: turning on whole a preset nobody chose would turn on rules nobody read. The preset is
used as a probe instead. A command lists the rules vize's registry holds that the list does not yet name, and each one is
decided by name, from its hits in this repository.

## What changes

- Every probed rule with no hits in the repository is named in `vite/vueOptions.ts`, so a later change that adds a site
  fails the lint rather than passing silently.
- Every probed rule with hits is decided in one table in the design: adopted after its sites are fixed, with the fix
  named, or rejected, with the one-line reason that conflicts with a repository convention or is noise.
- The probe command lives in the design, so a later vize release is probed the same way, by hand, with no scheduled job.

## End state

The lint stays on the `incremental` preset with a named rule list, and never moves to `all`. The list is the lint's whole
rule set, and each rule on it is there because the probe or a rollout put it there.

## Capabilities

None. The change adds named rules to a tooling configuration, so it carries no spec delta. The rollouts that fix the
probed rules' sites are tooling work as well.

## Not in this change

The props enforcer, which bans binding a component's whole props object, is its own change,
`architecture-vize-props-destructure`.
