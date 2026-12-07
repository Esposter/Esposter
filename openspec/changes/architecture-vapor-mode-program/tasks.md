## 1. Phase one, on the current Vue line

- [ ] 1.1 Ship the instance-free composables, built as [their capability page](../../specs/architecture/instance-free-composables/design.md), and [the instance-free component tests](../../specs/architecture/instance-free-component-tests/design.md) in either order. Verify: both parts' tasks are ticked and the suites they touched pass on the current Vue line.

## 2. Phase two, gated on the release candidate

- [ ] 2.1 Ship [the toolchain part](../architecture-vapor-toolchain/design.md) through its gate: the release candidate installed, every touched suite green with no component converted, the interop switch on. Verify: the part's own tasks are ticked and the driven-browser run in its last task passes.
- [ ] 2.2 Run the boundary benchmark in [the components part](../architecture-vapor-components/design.md) and record which of its three outcomes holds. Verify: the benchmark page it writes states the outcome, and the components part's task 1.1 is ticked.

## 3. Close the program

- [ ] 3.1 Archive each part as it ships, rewriting its capability's design as built, and delete this folder with the last archive. Verify: `pnpm exec openspec validate --all --strict --no-interactive` passes and `openspec/changes/` holds no "architecture-vapor-" folder.
- [ ] 3.2 When the benchmark's outcome is that interop costs more than it saves, write the stop outcome into `openspec/deferred/architecture/` with its revisit trigger instead of leaving the components part open. Verify: the deferred page names the trigger and the components part is removed in the same change.
