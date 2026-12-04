# Rule fixes

This part of the [lint redesign](../2026-12-05-architecture-lint-redesign-program/design.md) fixes the rules that are wrong about the repository's own code. Each cluster of directives is traced to one cause, and the cause is repaired where the rule lives.

## How it works

A cluster is a set of directives under one rule whose reasons say the same thing. The census ranks them. For each, the part asks the admission test's first question, and for the rules that fail it, picks the cheapest repair that holds: an option the rule already takes, then a scope for the construct the rule misreads, then a rule of our own that is the stock rule minus the misreading.

```mermaid
flowchart TD
  CLUSTER["a cluster of directives with one reason"] --> OPTION{"does the stock rule take an option that removes it?"}
  OPTION -->|yes| CONFIG["set the option in oxlint.config.ts"]
  OPTION -->|no| DOMAIN{"is the misread a construct with its own domain, such as a kind of file?"}
  DOMAIN -->|yes| SCOPE["an overrides entry for that domain, from a constant the config already shares"]
  DOMAIN -->|no| OWN{"is it syntactic, with no list of the repo's own names?"}
  OWN -->|yes| RULE["a rule of our own, the stock rule minus the misreading, with its fixtures"]
  OWN -->|no| KEEP["not a rule bug: a limit or runtime directive stays"]
```

### The annotation rule against isolated declarations

A package built with isolated declarations must annotate an exported declaration whose initializer the compiler cannot type from the declaration alone. A regular expression literal and a template literal with substitutions are two such initializers, and the stock rule reports both as an annotation that repeats what the value already says. The rule takes no option for it, so the repair is a rule of our own that behaves as the stock rule does except on exactly the initializers the compiler demands an annotation for. The exempt set is not guessed: the first task compiles a fixture of initializer kinds under the setting and records which ones the compiler flags, and the rule exempts that set and no more. An annotation on a plain number or string literal, which the compiler never demands, is still reported.

### The function-style rule in hooks modules

A hooks module is bundled so that an imported helper taking the engine's `$` parameter, the engine interface every hook receives first, can enter only a function declaration, and the style rule that prefers an arrow reports the declaration. The misread is a kind of file, the hooks modules, which the lint configuration already names for the strict-void-return override. The repair is the same scope: one constant for the trees that are hooks modules, shared by both overrides, with the style rule off there and on everywhere else.

### The message-origin rule against workers

The stock rule asks every `postMessage` call for a target origin. A worker's message call takes none, and a rule with no types cannot tell a worker from a window. The repair is a rule of our own that reports only a receiver the DOM itself names as a window: the global `window`, `parent`, `top`, `opener`, and a `contentWindow`. That list is the DOM's own vocabulary, which the repository cannot outgrow, not a list of the repository's names. `self` is left out because it is a window in a page and a worker scope in a worker, which syntax cannot settle.

### The graphics library's assignment defect

A dozen-odd directives cite one upstream typing defect (typescript-eslint issue 13214) in how three.js's node classes are assigned. The first task re-tests the defect against the current type-aware backend. If it is fixed, every directive is deleted. If it stands, one scoped entry for the trees that build on that library replaces the directives, citing the upstream issue in a plain comment (upstream closed it as not planned, so no `@TODO`) and with the cost named: the rule is off for non-graphics code in those packages too. A scoped override is chosen over per-site directives only when the cause is one defect, since it makes the expiry one deletion.

### The long tail

The remaining clusters are read off the census. A cluster of two or more directives sharing a reason takes the same ladder. A directive that stands alone, or whose reason names the host, an upstream issue or a limit, is not a rule bug and stays for the policy part to classify.

## Decisions

**The annotation rule is replaced, not switched off in packages.** Switching it off where isolated declarations is on would lose the ban on `x: number = 0`, which is most of what the rule catches there. Rejected: leaving the directives as the documented cost of two toolchain settings that disagree.

**The exempt set comes from the compiler, not from memory.** The set of initializers that need an annotation is a fact about the compiler, and a rule that exempts more hides redundant annotations while one that exempts less keeps the directives. Rejected: exempting every non-literal initializer, which would let `x: string = String(y)` through.

**The message-origin rule uses the DOM's receivers, not a list of worker variables.** The repository's worker variable names are a roster that fails the first time one is renamed. Rejected: scoping the stock rule off by file, which would let a missing origin through in the page code that does need one.

**A scope reuses the one constant the configuration already shares.** A second list of the hooks trees beside the first would drift from it, so both overrides read one constant. Rejected: a glob written out in each override.

**Each cluster lands whole.** The rule, its fixtures and every deleted directive are one change, with the fix proved by a planted violation that still fires and a passing twin, as the plugin page requires.

## Key files

| File                                                    | Role                                                                                      |
| :------------------------------------------------------ | :---------------------------------------------------------------------------------------- |
| `oxlint.config.ts`                                      | turns off the stock rules the replacements supersede and holds the scoped overrides       |
| `oxlint/jsPlugins.ts`                                   | loads the local plugin that gains the replacement rules                                   |
| `.agents/skills/oxlint/references/rule-notes.md`        | where a rule whose fix is not what its message says is recorded, updated for each cluster |
| `.agents/skills/oxlint/references/plugin-rules.md`      | the vitest and promise rule notes updated for the mock-import cluster                     |
| `.agents/skills/oxlint/references/custom-js-plugins.md` | the plugin gates each replacement rule is checked against                                 |

## Notes

- Deleting the directives of a settled rule uses the fix script, since it removes a directive that suppresses nothing. The fix pass runs only after the rule is committed, never while the rule is being decided.
- A replacement rule is re-verified after every oxlint bump with a planted violation, since the plugin API is alpha.
