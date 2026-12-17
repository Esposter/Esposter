# Vite+ Test Runner

`vp test` can run the Nuxt test environment with the existing imports from `vitest`. A Vite+ 1.11.0 run of the Button component's Nuxt suite passed using `--shard=1/1` and `--reporter=blob`. The runner wrote the report at the requested path and read it back with `--merge-reports`. The scripts project's task suite passed the same check.

The root `test` and `coverage` scripts keep their direct Vitest entry points. Both runners already resolve the same catalog version, and the task cache is independent of that choice. [Vite+ tool versions](../../../specs/architecture/vite-plus/design.md)

## Revisit when

A Vite+ test feature earns a runner change. Verify the root multi-project configuration, changed-file selection and the full multi-shard coverage merge before switching CI.
