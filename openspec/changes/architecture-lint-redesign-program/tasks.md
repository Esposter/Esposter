# Tasks

## 1. The parts, in order

- [x] 1.1 Land the [census](../archive/2026-12-05-architecture-lint-redesign-census/tasks.md) and run it over the repository once, so the parts below start from its ranking. Verify: `pnpm ai:sweep:directives` prints the per-rule counts, the per-entry attribution and the ranked repeated reasons, and every task of the census change is ticked.
- [x] 1.2 Land the [rule fixes](../archive/2026-12-05-architecture-lint-redesign-rule-fixes/tasks.md). Verify: the census lists no directive whose reason says the rule misreads the code, and every task of that change is ticked.
- [x] 1.3 Land the [loop dependency rule](../archive/2026-12-05-architecture-lint-redesign-loop-dependency/tasks.md). Verify: the census lists no loop directive whose shape the rule recognises, and every task of that change is ticked.
- [x] 1.4 Land the [configuration trim](../archive/2026-12-05-architecture-lint-redesign-config-trim/tasks.md). Verify: the census probe lists no dead `off` entry, and every task of that change is ticked.
- [x] 1.5 Land the [directive policy](../archive/2026-12-01-architecture-lint-redesign-directive-policy/tasks.md). Verify: the root lint passes with the kind check on the whole tree, and every task of that change is ticked.

## 2. Closing the program

- [ ] 2.1 Fold the program's decisions into the capability designs it leaves behind and delete the program folder once every part is archived. Verify: `pnpm exec openspec validate --all --strict --no-interactive` passes and a search of `openspec/changes` for the program's prefix finds nothing.
