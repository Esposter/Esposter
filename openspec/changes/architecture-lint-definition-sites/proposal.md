# Decide the definition-site exemption for error-alert

## Why

Review 0fabd3dff7c4..524602352d96 (issue #3682) found that two documents disagree about the `error-alert` plugin. The oxlint skill's plugin table and its gate prose say `error-alert` passes the roster gate because its two-path override names the mechanism's own definition sites (`apps/web/app/services/trpc/createErrorAlert.ts` and `errorLink.ts`, named by the override in `oxlint.config.ts`). The lint-toolchain spec's plugin requirement says a plugin whose exceptions are a list of paths is retired to a review rule and its directives deleted (`openspec/specs/architecture/lint-toolchain/spec.md`, the scenario "A plugin whose exceptions are a list"). Read literally, the spec retires `error-alert`, and the skill keeps it. Each owner is internally consistent; the rule they share is not.

## What Changes

A design decision, not yet a code change. The owner of the lint-toolchain spec chooses between two options, set out in `design.md`:

- the spec gains an exemption for a mechanism's own definition sites, and `error-alert` stays a local plugin; or
- the skill's claim is reverted, and `error-alert` is retired to a review rule with its directives and suite deleted.

## Capabilities

No spec delta yet. The chosen option amends `architecture/lint-toolchain`, and that delta is written with the option, not before it.

## Out of scope

- Any change to `error-alert`'s rule, its override, or the alerting guard it enforces (`.agents/skills/error-handling/references/alerting.md`).
- Other local plugins. The skill's table names each plugin's source of names; this change only settles the one list that is in dispute.
