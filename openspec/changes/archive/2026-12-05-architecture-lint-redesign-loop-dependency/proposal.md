# Loop dependency rule

## Why

The loop rule is the single largest source of directives. It reports every await inside a loop, and a loop is allowed to await in sequence only when the next iteration depends on the last. The [sequential-loops page](../../../../.agents/skills/runtime-efficiency/references/sequential-loops.md) names the shapes that qualify, and several are dependencies the code itself shows: a cursor read from the previous page, a retry that runs again only when the last attempt threw, a probe loop that stops at the first answer. For those the directive repeats what the loop's own text already proves, and the reason is written once per site.

## What Changes

A rule of our own replaces the stock loop rule. It reports an await in a loop unless the loop carries a dependency through that await, which it recognises syntactically in three forms. The shapes the code cannot show, such as a device that runs one job at a time or an order something else reads, still report and still take a directive whose reason opens with the shape's name. The directives for the recognised shapes are deleted, and the shape page marks which shapes the rule now reads.

## Capabilities

- `architecture/lint-toolchain`: the loop rule recognises a dependency across iterations and reports everything else.

## Out of scope

- A dependency the code carries only through a mutated collection or a function call the rule cannot see into. Those loops keep a directive.
- The self-call rule and the shape-name check of the same plugin, which are unchanged.
- Rewriting any loop to run in parallel. A loop the new rule still reports is converted or justified as before.
