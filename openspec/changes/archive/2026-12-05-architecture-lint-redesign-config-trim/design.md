# Configuration trim

This part of the [lint redesign](../2026-12-05-architecture-lint-redesign-program/design.md) removes what the lint configuration carries without needing it, and makes the costliest rules cheaper. It changes no behaviour a contributor sees except lint getting faster.

## How it works

Four passes, each reading the census, each deleting only what a planted violation proves safe.

```mermaid
flowchart TD
  OFF["off entries"] --> PROBE{"does the probe report anything under it?"}
  PROBE -->|yes| KEEP["a deliberate suppression, kept"]
  PROBE -->|no| PLANT{"does a planted violation fire the rule?"}
  PLANT -->|yes| DELETE["delete the entry"]
  PLANT -->|no| DEAD["a stale or unimplemented name: delete, never enable"]
  SEL["selector entries"] --> NATIVE{"does a native rule agree on planted cases?"}
  NATIVE -->|yes| SWAP["enable the native rule, delete the entry"]
  NATIVE -->|no| STAY["the entry stays"]
  SEL --> TYPED{"does its subject name a node type?"}
  TYPED -->|no| ANCHOR["anchor it on the node that owns the identifier"]
```

### Off entries

The census probes every `off` entry. An entry with findings is a suppression the repository chose, and its count says how deliberate. An entry with none is checked by planting a violation: a rule that fires is a free rule whose `off` line is deleted, and a rule that does not fire has a stale or unimplemented name and is deleted rather than turned on. The same pass reads for the voiding the configuration page describes, a bare name that wins over a prefixed entry above it, and fixes each by spelling the entry with its prefix.

### Selector entries against native rules

An oxlint bump can add a native rule that expresses a ban an entry wrote by hand. The pass reads the pinned oxlint's rule list against the entries and, for each candidate, plants the same cases in both and compares. A native rule that agrees replaces the entry, and one that differs, in what it reports or in its message, leaves the entry in place with the difference recorded.

### Selectors that run on every node

A selector runs once per node of its subject's type, so a subject with no type runs on every node. A test over every selector list parses each selector and fails an entry whose subject names no node type, so the cost rule the rule-cost page states in prose is enforced. The entries it finds are anchored on the node that owns the identifier and checked from there, with their fixtures' counts following the move of the report to the owner.

### The costliest rules

The timings table is read and the rules with the most calls are examined, selector entries and plugin rules alike. A rule that can only fire on a name written in the file gains the cheap text gate the cost page describes, and a per-node scope lookup moves behind a name comparison. A change is kept only if the calls column falls or the A/B time wins on one machine.

### The local plugins

Each local plugin is re-read against the plugin gates: has a review or sweep written the finding twice, is it syntactic, does it name every exception without a list that grows with the repository, and does no stock rule or selector already say it. A plugin that fails the roster gate returns to a review rule in its owning skill, and a plugin whose rule another plugin's convention already covers is merged into it. The part records its verdict per plugin in the capability's design at archive, never a count.

## Decisions

**A deletion is preceded by a planted violation.** A stale or misspelled rule name reports nothing, exactly like a rule nothing violates. Rejected: deleting every zero-hit entry from the census alone, which would delete a working ban whose only crime is that the tree obeys it.

**A configuration states only what departs from the default.** A rule the enabled categories already switch on needs no `"error"` entry, and each such entry is one more line a reader takes for a decision. Local plugin rules, which no category covers, keep theirs, and an entry that carries options, switches off an enabled rule or narrows a scope marks a real departure. The same holds for every other configuration in the repository. Rejected: listing every rule explicitly so the file reads as the whole policy, which hides the few rules that are decisions among the hundreds that are not.

**A native rule replaces an entry only when planted cases agree.** Two rules with the same name for a ban can disagree on edge cases, and a message the repository wrote to name its own helpers is part of the ban. Rejected: replacing every entry a native rule resembles.

**The subject-type check is a suite, not a lint rule.** It reads the lists as data, which the selector-ban suites already do, and the enforcement ladder prefers the cheapest primitive that holds the rule. Rejected: a rule over the lists' source, which would parse selectors a second time.

**A plugin fails the roster gate once, not forever.** The part re-reads each plugin once and records the verdict, and the gate stays in force for later scope changes as the plugin page already says. Rejected: a standing audit of plugins on a schedule.

## Key files

| File                                                                           | Role                                                                           |
| :----------------------------------------------------------------------------- | :----------------------------------------------------------------------------- |
| `oxlint.config.ts`                                                             | the entries probed, deleted or respelled                                       |
| `oxlint/jsPlugins.ts`                                                          | the plugin list a retired or merged plugin leaves                              |
| `scripts/src/services/oxlint/selectorBan/setupSelectorBanSuite.test.ts`        | the harness that gains the subject-type check over every list                  |
| `scripts/src/services/oxlint/selectorBan/syntaxes/scriptRestrictedSyntaxes.ts` | the largest list, where native duplicates and untyped subjects are most likely |
| `.agents/skills/oxlint/references/lint-configuration.md`                       | the probe method and the bump runbook this part exercises                      |
| `.agents/skills/oxlint/references/rule-cost.md`                                | the selector and plugin cost rules the subject-type suite now enforces         |
| `.agents/skills/oxlint/references/custom-js-plugins.md`                        | the plugin gates each local plugin is re-read against                          |

## Notes

- Zero hits under the probe also describes a rule the backend has not shipped. That is the `off` the configuration keeps on purpose with an `@TODO`, so the part leaves every entry carrying one.
- A template rule in vize is out of this pass. Its entries are in the vize options, not the oxlint configuration.
- **Open: the type-assertion override contradicts the program's settled decision.** `oxlint.config.ts` turns `typescript/no-unsafe-type-assertion` off for `**/test/**/*.ts` and `packages/db-mock/src/**/*.ts`, added in 6de1e1b57a. The [program design](../2026-12-05-architecture-lint-redesign-program/design.md) keeps that rule on, because switching it off lets casts go unexplained. Either the rule is restored for those globs and their casts carry reasons, or the program decision is amended with the reason the test doubles and the mock package cannot be reasoned. This is the owner's call and is not decided here. Until it is, the override stays as it is.
