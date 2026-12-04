# Rule fixes

## Why

Several rules report code that something outside the rule requires, so the tree answers with a directive at every site. The clearest is the annotation rule: a package that builds with isolated declarations must annotate an exported regular expression or interpolated template, and the rule that bans a redundant annotation reports exactly those, so each one carries a directive naming the compiler setting. Others follow the same shape in smaller numbers: a style rule the hooks bundler contradicts, a rule that wants a target origin on a worker's message call, a typing rule that misreads a graphics library's node classes. The [program](../2026-12-05-architecture-lint-redesign-program/design.md) calls these rule bugs and fixes them where they live.

## What Changes

Each cluster takes the cheapest of an option, a scope for the construct, or a rule of our own, and its directives are deleted in the same change. The known clusters are the annotation rule against isolated declarations, the function-style rule in hooks modules, the message-origin rule against workers, and the graphics library's assignment defect. The census then names the rest, and each further cluster of two or more directives sharing a reason is fixed the same way. What the fixes leave are directives that argue for the code, not against the rule.

## Capabilities

- `architecture/lint-toolchain`: its rules stop reporting code the compiler settings, the hooks bundler and the browser's message API require.

## Out of scope

- The loop rule and the selector bans, which the [loop dependency](../archive/2026-12-05-architecture-lint-redesign-loop-dependency/design.md) and [configuration trim](../archive/2026-12-05-architecture-lint-redesign-config-trim/design.md) parts own.
- Any rule that needs types to be right. A cluster only a type-aware plugin could remove is a `limit` directive.
