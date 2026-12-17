# Vite+ Test Runner

`vp test` can run the Nuxt test environment with the existing imports from `vitest`. A root Vite+ 1.11.0 probe split the Button component and task-configuration suites across two shards. The blob merge reported all eleven tests and wrote coverage for both requested source files. The root `list --filesOnly --changed` probe selected the same two test files and project names as direct Vitest.

The root `test` and `coverage` scripts keep their direct Vitest entry points. Both runners already resolve the same catalog version, and the task cache is independent of that choice. [Vite+ tool versions](../../../specs/architecture/vite-plus/design.md)

## Revisit when

Revisit when a Vite+ feature removes a step from test selection, execution or reporting. Compare the full CI coverage matrix with direct Vitest before switching the runner.
