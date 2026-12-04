# Lint redesign

The [lint toolchain](../../specs/architecture/lint-toolchain/design.md) says which pass runs which rule and where a ban is written. It says nothing about what a disable directive is for, so directives accumulated without a test of whether the rule or the code was at fault. This program decides what a directive may be, then makes the rule set match.

## What works today and what changes

Today a rule that is wrong about the code, a ban with a designed way out, a typing limit and an upstream bug all produce the same artifact: a line comment with a free-text reason. The reason requirement guarantees that a reason exists and, for the sequential-loops rule alone, that it opens with a named shape. Nothing says whether the reason argues for the code or against the rule, and nothing aggregates them.

After the program a directive stands for one of four constraints and says which, a rule that is wrong about the code is fixed where it lives, and a census reads the whole set on demand and surfaces a repeated reason as the cue to write a fix. No count is committed anywhere.

## The admission test

A directive is admitted by walking one test, the same for every rule.

```mermaid
flowchart TD
  SITE["a site the rule reports"] --> RIGHT{"is the rule right about this code?"}
  RIGHT -->|"no: it fights a setting, a bundler or the language"| FIX["fix the rule: an option, a scope for the construct, or a rule of our own"]
  RIGHT -->|yes| CHANGE{"can the code change to satisfy it?"}
  CHANGE -->|yes| EDIT["change the code, no directive"]
  CHANGE -->|no| WHY{"what forces the code?"}
  WHY -->|"the runtime or host it runs in"| RUNTIME["runtime"]
  WHY -->|"a tool's own defect, with its issue"| UPSTREAM["upstream"]
  WHY -->|"the ban's designed way out, a named shape"| EXCEPTION["exception"]
  WHY -->|"what the compiler cannot express"| LIMIT["limit"]
```

A site that fails the first question never gets a directive: the second site of the same kind is the signal that the rule is the defect. The four kinds are a closed set, and each is a different cost. A `runtime` directive is permanent for as long as the host is. An `upstream` directive expires with a release, which is why it must carry its issue. An `exception` directive is a ban working as designed. A `limit` directive records what the type system cannot say.

## Decisions

**A directive is for one of four constraints, and none of them is "the rule is wrong".** The runtime or host, an upstream defect, a ban's designed exception and a limit of the type system are the only reasons a site cannot follow a rule that is right about it. Rejected: zero directives everywhere. A ban says no by default and yes with a reason, so removing every exception means deleting the ban or growing a list of paths and helper names inside the rule, which the plugin gates already refuse. Rejected too: leaving the set unclassified, which is how a quarter of it became rule bugs nobody had read.

**A rule that is wrong about the code is fixed by the cheapest of three.** An option the rule already has, a scope for the construct it misreads, or a rule of our own, tried in that order. The scope must be the construct's own domain, such as the trees that are hooks modules, never a list picked for how much of the tree is clean. Rejected: keeping the directive and documenting the conflict, which pays at every site forever for one fix.

**A repeated reason is the signal.** The second directive carrying the same reason is the fix cue, as the sweeps skill already treats a finding written twice. The census ranks reasons so the cue is read off a list instead of remembered. Rejected: judging by a directive count per rule, because a large count of genuinely varied exceptions is a healthy ban and a small count of one repeated reason is a defect.

**No count is committed, so there is no ceiling.** A per-rule ceiling in a file would be a roster of numbers that goes stale on the first deleted directive and fails a change for improving things. The census is run on demand and its figures stay in the session that ran it. Rejected: a committed ceiling that only ratchets down, and a CI gate on the total.

**A ban with no findings is clean, never unused.** A selector entry that nothing violates is the healthy state of a ban that works, and its suite already proves it fires. Only an `off` entry or an entry a native rule has superseded is a candidate for deletion, and each deletion is preceded by a planted violation that confirms the rule fires, since a stale rule name also reports nothing.

**The census lints a disposable copy, because oxlint has no flag that ignores inline directives.** The copy has its directive keywords neutralised so every suppressed finding surfaces with its rule and message. A static comment count alone would miss which selector entry a directive silences, since the directive names the plugin rule and the entries share it. Rejected: editing the working tree and restoring it, which collides with the other sessions that commit in the same checkout. If oxlint ships such a flag, the copy is deleted and the flag is the census.

**The categories stay wholesale.** An oxlint bump that enables a rule is read as an improvement and adopted, as the lint-toolchain design and the configuration reference already decide. Rejected: an explicit rule allowlist, which would stop new rules arriving and trade the bump surprise for a rule set that quietly ages.

**The settled lint decisions stand.** No type-aware rule of our own, no roster in a rule, `oxc/no-map-spread` off and `typescript/no-unsafe-type-assertion` kept. That last rule is the one that makes an irreducible cast visible and reasoned; switching it off would let casts go unexplained, which is the cost it exists to prevent.

**Each part lands whole and no part adds a noticeable share to the lint.** A rule lands on the whole tree with every site it reports fixed in the same change, as the plugin page requires, and a part that touches a rule's cost reads the `Calls` column of the timings table and the rule's milliseconds against the whole pass, since a rule is judged by what it adds in absolute time and not by its ratio to a native rule it replaces.

## The parts

```mermaid
flowchart LR
  CENSUS["1 census: counts, attribution, repeated reasons"] --> FIXES["2 rule fixes"]
  CENSUS --> LOOPS["3 loop dependency"]
  CENSUS --> TRIM["4 configuration trim"]
  FIXES --> POLICY["5 directive policy: kinds, check, specs and skills"]
  LOOPS --> POLICY
  TRIM --> POLICY
```

The census comes first because every later part reads its output: which clusters are rule bugs, what share of the loop directives are dependency shapes, which `off` entries are dead. The three middle parts touch different rules and can land in any order. The policy comes last because its check can only land on a tree whose rule bugs are already fixed, so the kinds it enforces describe what remains.

- [Census](../archive/2026-12-05-architecture-lint-redesign-census/design.md)
- [Rule fixes](../archive/2026-12-05-architecture-lint-redesign-rule-fixes/design.md)
- [Loop dependency](../archive/2026-12-05-architecture-lint-redesign-loop-dependency/design.md)
- [Configuration trim](../archive/2026-12-05-architecture-lint-redesign-config-trim/design.md)
- [Directive policy](../archive/2026-12-01-architecture-lint-redesign-directive-policy/design.md)

## Key files

| File                                                               | Role                                                                                        |
| :----------------------------------------------------------------- | :------------------------------------------------------------------------------------------ |
| `oxlint.config.ts`                                                 | the one configuration whose entries, overrides and categories the parts trim, fix and probe |
| `oxlint/jsPlugins.ts`                                              | loads the local plugins the parts rewrite or retire                                         |
| `scripts/src/oxlint/comments.ts`                                   | the plugin holding the directive-reason rule that part 5 extends                            |
| `scripts/src/oxlint/sequentialLoops.ts`                            | the sequential-loops plugin that part 3 widens                                              |
| `.agents/skills/oxlint/SKILL.md`                                   | the directive conventions that part 5 rewrites around the admission test                    |
| `.agents/skills/oxlint/references/custom-js-plugins.md`            | the plugin decision tree that gains the repeated-reason gate                                |
| `.agents/skills/runtime-efficiency/references/sequential-loops.md` | the shape table that marks which shapes the loop rule now recognises                        |
| `openspec/specs/architecture/lint-toolchain/design.md`             | rewritten at archive with the directive section and the decisions that survive              |

## Notes

- The census output is working evidence for the parts, so each part records its verdict as a decision in its own design, in magnitudes, and the figures themselves stay out of every page.
- A part archived before the next starts leaves the lint no worse than it found it, so the program can stop between parts without a half-state.
- **Open: the type-assertion override contradicts the program's settled decision.** `oxlint.config.ts` turns `typescript/no-unsafe-type-assertion` off for `**/test/**/*.ts` and `packages/db-mock/src/**/*.ts`, added in 6de1e1b57a. The decision above keeps that rule on, because switching it off lets casts go unexplained. Either the rule is restored for those globs and their casts carry reasons, or the program decision is amended with the reason the test doubles and the mock package cannot be reasoned. This is the owner's call and is not decided here. Until it is, the override stays as it is. The same paragraph also sits in the archived config-trim design's Notes; the archive is not rewritten, so this copy is the living one, and the amendment is made here.
