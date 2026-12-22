import type { KnipConfig } from "knip";

import { WORKSPACE_PROJECTS } from "#vite/services/workspaceProjects";

const knipConfiguration: KnipConfig = {
  ignoreBinaries: ["pwsh"],
  ignoreIssues: {
    // The persona's copy of genshin-text's models is held byte for byte to its source (getPersonaModuleSource), so it
    // Keeps the exports only the source's readers use
    "packages/genshin-persona/src/generated/**": ["exports"],
  },
  // A workspace's `entry` replaces knip's default `src/index.ts`, so a package that sets one lists its barrel too
  workspaces: {
    ".": {
      // The pre-commit hook runs its helper by path
      entry: [".githooks/*.ts"],
      // The composite action runs `wrangler` in a Worker app's directory, whose devDependency provides it
      // The `typecheck` tasks run `pnpm typecheck` in each project, and the root has no script of that name, so knip
      // Reads the bare name as a binary
      ignoreBinaries: ["wrangler", "typecheck"],
      // The OpenSpec skill invokes this CLI with `pnpm exec`, which Knip does not trace from skill prose
      // Vitest resolves the bench reporter from a path string at the repo root, which Knip does not trace
      ignoreDependencies: ["@esposter/shared-node", "@fission-ai/openspec", "@lerna-lite/publish"],
    },
    "apps/infra": { entry: ["src/**/*.ts"] },
    "apps/jobs": { entry: ["src/**/*.ts"] },
    "apps/realtime": { entry: ["src/**/*.ts"] },
    "apps/web": {
      // A development route's handler is registered by its path from a module under `nuxt dev` alone, so nothing
      // Imports it `service-worker/sw.ts` is bundled by the PWA module from `srcDir`, which knip does not follow
      entry: [
        "app/App.vue",
        "app/components/**/*.vue",
        "server/development/*.ts",
        // The bindings' declaration is ambient for the server program and named from inside the browser programs'
        // `declare module "cloudflare:workers"`, which knip does not read
        "server/types/cloudflare.d.ts",
        "server/services/devSession/postDevSession.ts",
        // Nitro imports each polyfill before its entry by the path `configuration/nitro.ts` names, which knip does not
        // Read as a use
        "server/polyfills/*.ts",
        "service-worker/sw.ts",
      ],
      // Tiled reads these external tileset definitions through the TMX and JSON map files, which Knip does not follow
      ignore: ["app/assets/dungeons/tilesets/**/*.tsx", "public/**", "shared/generated/**"],
      ignoreDependencies: [
        // The PWA engine's register code is a virtual module that imports it, which Vite resolves from the app's root,
        // So the app declares it and nothing in the app imports it (vite-pwa/unplugin-pwa#48)
        "@vite-pwa/workbox-window",
        // `useRouteQuery` and the other route helpers are auto-imported from this package by `@vueuse/nuxt`, which knip
        // Does not follow
        "@vueuse/router",
        // The app's Nuxt stylesheet list names the package's stylesheet as a string in `configuration/css.ts`, which
        // Knip does not read as a use, and Nuxt resolves it from the app, so the app declares the package and nothing
        // Imports it
        "genshin-interface",
        // Nitro's dev runner loads `miniflare` by name from the app root, so the app declares it and nothing in the app
        // Imports it. Nitro's own error names this as the fix for a missing runner package
        "miniflare",
        // Nuxt loads it by name when `nuxt analyze` turns `build.analyze` on, for the dependency score's bundle column,
        // So nothing in the app imports it
        "rollup-plugin-visualizer",
        "temporal-polyfill",
      ],
    },
    // Each Durable Object's schema has its own drizzle config, which `db:gen` passes to drizzle-kit by path
    "packages/db-schema": { entry: ["src/index.ts", "drizzle.*.config.ts"] },
    "packages/follow-ups": { entry: ["scripts/**/*.ts"] },
    "packages/genshin-interface": {
      entry: ["src/index.ts", "src/**/*.reference.ts", "src/**/*.visual.ts"],
      // The server build compiles each component to `@vue/server-renderer`'s helpers, which the build's dependency gate
      // Needs declared. Knip reads the source's `vue/server-renderer` imports only, so it cannot see that one
      ignoreDependencies: ["@vue/server-renderer"],
    },
    "packages/genshin-mods": { entry: ["src/register.ts"], ignoreDependencies: ["claude-code"] },
    "packages/genshin-persona": {
      entry: [
        "mod/register.ts",
        "scripts/*.mjs",
        "scripts/**/*.ts",
        "src/localizations/*.ts",
        "src/personaCards/**/*.ts",
        "src/services/**/*.ts",
      ],
      // The module name genshin-db declares its types under, which no package of that name provides
      ignoreDependencies: ["@genshin-db/tcg", "claude-code"],
    },
    "packages/genshin-world": {
      entry: ["parity/*.visual.ts", "src/index.ts", "src/**/*.reference.ts", "src/workers/*.ts"],
    },
    // The components suite loads MJML's preset through createRequire, since the preset ships no types, and knip cannot
    // Follow it
    "packages/mjml-blocks": { ignoreDependencies: ["mjml-preset-core"] },
    "packages/nuxt-security-module": {
      // Nitro loads these by the paths `module.ts` resolves, so nothing imports them
      entry: ["src/runtime/nitro/plugins/*.ts", "src/runtime/server/middleware/*.ts"],
    },
    "packages/shared": { entry: ["src/index.ts", "src/**/*.typebench.ts"] },
    // The benchmark reporter imports vitest's types alone, so a consumer that never benches needs no vitest: the peer
    // Is optional on purpose
    "packages/shared-node": { ignoreDependencies: ["vitest"] },
    "packages/trpc-nuxt-module": { entry: ["test/fixture/nuxt.config.ts"] },
    "packages/unplugin-pwa-nuxt": {
      // The build test runs `nuxt build` over the fixture app, so its config, its server route and its worker are named
      // By path
      entry: [
        "test/fixture/nuxt.config.ts",
        "test/fixture/server/api/hello.get.ts",
        "test/fixture/service-worker/sw.ts",
      ],
      // The fixture app builds the engine's register code, a virtual module that imports it, so nothing here does
      ignoreDependencies: ["@vite-pwa/workbox-window"],
    },
    // A type bench is run by `pnpm bench:types` and imported by nothing, as its fixture is imported by the benches
    // Alone
    "packages/vue-block-editor-headless": { entry: ["src/index.ts", "src/**/*.typebench.ts"] },
    scripts: {
      // Knip follows each `node` command entry from the manifest; the oxlint plugins load by path from the root config.
      // The sorting plugin reads its rules' folder at load and imports each rule by a path knip cannot follow, so each
      // Rule module is an entry, its test left out
      entry: [
        "src/oxlint/**/*.ts",
        "src/services/oxlint/sorting/rules/!(*.test).ts",
        // Loaded by the probe page's own HTML, which knip does not read
        "src/services/engineProbe/page/main.ts",
      ],
      // Loaded by path through createRequire, which knip cannot follow
      ignoreDependencies: ["jscpd"],
    },
  },
};

const workspaces = (knipConfiguration.workspaces ??= {});
for (const { manifest, path } of WORKSPACE_PROJECTS) {
  // Knip's Vitest plugin discovers the default config but reads --config only from a direct Vitest command.
  const browserConfig = / --config (?<path>\S+)/u.exec(manifest.scripts?.["test:browser:ci"] ?? "")?.groups?.path;
  if (browserConfig) {
    const workspace = (workspaces[path] ??= {});
    workspace.vitest ??= { config: ["vitest.config.ts", browserConfig] };
  }
  // Knip skips ignored default entries. The manifest names each generated public barrel before a build writes it.
  const rootExport = manifest.exports?.["."];
  if (typeof rootExport !== "object" || rootExport.source !== "./src/index.ts") continue;
  const workspace = (workspaces[path] ??= {});
  workspace.entry ??= [rootExport.source.slice(2)];
}

export default knipConfiguration;
