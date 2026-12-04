# Definition-site exemption for error-alert — design

## Context

`error-alert/no-raw-error-alert` fails a line that writes `createAlert(<expr>.message, …)` outside the alert route, so a rejection reaches the user through `createErrorAlert`, which checks `checkIsAnsweredByErrorLink` first (`.agents/skills/error-handling/references/alerting.md`). The rule is off in exactly two files: `apps/web/app/services/trpc/createErrorAlert.ts` and `apps/web/app/services/trpc/errorLink.ts`, the two that construct the guard (the override in `oxlint.config.ts`). Those two files are the definition sites of the mechanism, so the rule exempts them by path.

The lint-toolchain requirement "A local plugin passes the plugin gates" has two parts that pull apart here. The skill's gate prose permits "the mechanism's own definition sites" as a list the repo cannot outgrow. The scenario "A plugin whose exceptions are a list" retires "a list of paths or helper names" to a review rule. The two-path override is a list of paths, and the spec does not name the definition-site case, so the scenario reaches it.

## Options

**A. The spec gains the exemption.** The requirement is amended so a list of the mechanism's own definition sites is permitted, with the same wording the skill gate uses ("a list of paths or helper names" stays retired; "the two files that are the alert route" is kept). `error-alert` stays a local plugin and its override stays. Cost: one spec sentence and one scenario. Risk: a later author can call any list "definition sites"; the gate's own clause, that a new exemption must fit one of three permitted lists, is what holds it.

**B. The skill's claim is reverted.** `error-alert` is retired to a review rule in the error-handling skill; its plugin, suite and override are deleted. Cost: the double-toast guard becomes a convention a reviewer must notice inside a template handler, which `alerting.md` says is the one shape no JS plugin can reach anyway. Risk: the guard that stops a double toast stops being enforced on every JS line it currently covers.

## Decision

Recommended: **A**. The retirement scenario was written for lists of the repo's own names, which the plugin does not carry; `error-alert` reads the mechanism's own construction guard, which the skill gate already calls permitted. Retiring it would remove the only enforcer of a rule the alerting design calls the one way a caller alerts a rejection. The owner of the lint-toolchain spec takes the decision; this change records both options and the recommendation, and is closed by that choice.

## Key files

| Path                                                    | Role                                                         |
| :------------------------------------------------------ | :----------------------------------------------------------- |
| `openspec/specs/architecture/lint-toolchain/spec.md`    | The plugin requirement and its retirement scenario           |
| `.agents/skills/oxlint/references/custom-js-plugins.md` | The gate prose and the plugin table that claim the exemption |
| `oxlint.config.ts`                                      | The two-path override for `error-alert/no-raw-error-alert`   |
| `scripts/src/oxlint/errorAlert.ts`                      | The `error-alert` plugin                                     |
| `apps/web/app/services/trpc/createErrorAlert.ts`        | One of the two definition sites the override names           |
| `apps/web/app/services/trpc/errorLink.ts`               | The other definition site                                    |
