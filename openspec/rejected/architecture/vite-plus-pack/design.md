# Vite+ Pack

Use `vp pack` in the package build scripts.

## Why not

The command runs tsdown through the Vite+ core, while this workspace resolves Vite to the catalog's plain Vite package. A package build stops before bundling with that resolution. Giving Vite+ its own scoped core alias still fails if plain Vite resolves first from the project. With the core resolving first, the command reads a Vite `pack` block and skipped the standalone tsdown config in the probe.

The workspace already caches the library builds through `vp run`. Switching the packaging entry point would change the Vite resolution and move the package configs while keeping the same bundler. [Vite+ Pack guide](https://viteplus.dev/guide/pack)
