# Loop dependency rule

This part of the [lint redesign](../architecture-lint-redesign-program/design.md) gives the loop rule the understanding the shape page already has. A loop may await in sequence when its next iteration depends on the last one. The rule today cannot see that, so every such loop carries a directive saying so.

## How it works

The rule visits an await inside a loop body, outside any nested function, and asks whether the loop carries a dependency through it. Three syntactic forms answer yes.

```mermaid
flowchart TD
  AWAIT["await in a loop body"] --> CARRIED{"carried binding?"}
  CARRIED -->|yes| PASS["not reported: a cursor or previous result"]
  CARRIED -->|no| GUARD{"guarded exit?"}
  GUARD -->|yes| PASS2["not reported: stops at the first answer"]
  GUARD -->|no| TRY{"retry try?"}
  TRY -->|yes| PASS3["not reported: a retry"]
  TRY -->|no| REPORT["reported: convert it, or name a shape"]
```

The three forms are the shapes the shape page calls pagination, each step reads the last, stop at the first and retry.

- **A carried binding.** A binding declared outside the loop body takes a value derived from the await, and the loop's test or an awaited call's arguments read it.
- **A guarded exit.** The awaited result, or a local derived from it, is tested by an `if` whose consequent leaves the loop.
- **A retry try.** The await sits in a `try` block that leaves the loop on success.

They share one property: the loop's own text shows the next iteration reading something the await produced, or being decided by it. The rule recognises nothing it cannot read in the loop's text.

An accumulator is not a dependency. A loop that adds each awaited result into a running total reads nothing the await produced on the next iteration, so it can run in parallel and is reported. The same holds for pushing each result into a list: the list is only read after the loop.

## Decisions

**The rule replaces the stock one rather than sitting beside it.** Two rules would report the same await twice, and a directive can only silence the stock rule. The stock rule is switched off and the replacement is turned on once. Rejected: a second rule that deletes directives for the loops it recognises, which a plugin cannot do, and a plugin that only checks the stock rule's reasons.

**It recognises dependency, not intent.** A loop held in order because one device runs a job at a time, because a lock must be taken in a sorted order, or because the order is the contract has no dependency visible in its text, so the rule reports it and the directive carries the shape. Rejected: exempting by a list of function names or paths, which fails the roster gate the first time a helper is renamed.

**A false negative is the cost to watch.** An exemption that is too wide lets a loop that could run in parallel pass without a word. So the part reads every loop the rule newly accepts, and the carried-binding form requires the read to be in the loop's test or an awaited call's arguments, never merely anywhere in the body. Rejected: accepting any loop that assigns an outer variable, which would pass every accumulator.

**The shape page marks what the rule reads.** The table of shapes that stay sequential gains a column saying which the rule recognises and which still need a directive, so a reader knows where a directive is still expected.

**The cost is compared by calls.** The rule runs only on awaits in loops, a rare node, so its cost should sit near the stock rule's. The part compares the timings table's calls column before and after and keeps the replacement only if no slower on the repository's real sizes, as the rule-cost page requires.

## Key files

| File                                                               | Role                                                                                     |
| :----------------------------------------------------------------- | :--------------------------------------------------------------------------------------- |
| `scripts/src/oxlint/sequentialLoops.ts`                            | the plugin entrypoint that gains the loop rule beside the self-call and shape-name rules |
| `oxlint.config.ts`                                                 | turns the stock loop rule off and the replacement on                                     |
| `.agents/skills/runtime-efficiency/references/sequential-loops.md` | the shape table that marks which shapes the rule now reads                               |
| `.agents/skills/oxlint/references/rule-cost.md`                    | the cost measures the replacement is compared with                                       |

## Notes

- The shape-name check still applies to every directive that remains, so a loop the rule cannot read keeps a named shape.
- A loop that mixes a recognised dependency with an unrelated await is judged per await, so the unrelated await is still reported.
