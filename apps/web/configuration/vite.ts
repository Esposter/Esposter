/* oxlint-disable error-handling/no-bare-error -- runtime: the Nuxt config loads before @esposter/shared is built */
import type { NuxtConfig } from "nuxt/schema";

import { BUILD_ASSETS_DIRECTORY, ENGINE_ASSETS_DIRECTORY } from "#configuration/constants";
import { VUE_RENDER_MODE } from "#configuration/vue";
import { vueRendererCheckPlugin } from "#configuration/vueRendererCheck";

interface BuildLog {
  code?: string;
  message: string;
  plugin?: string;
}
type OnLog = NonNullable<
  NonNullable<NonNullable<NonNullable<NuxtConfig["vite"]>["build"]>["rolldownOptions"]>["onLog"]
>;
// The call backgrounds' folder, whose files stay urls: the call rasterises only a `.svg` url, and the picker names one
// Unquoted inside `url()`, which an inlined data url's quotes break
const CALL_BACKGROUNDS_REGEX = /(?:^|[/\\])message[/\\]room[/\\]call[/\\]backgrounds[/\\]/u;
// The bundler's warnings the web build lets through. A warning matches an entry by each field the entry names, and
// Every other warning fails the build, so each entry says why its warning is information rather than a finding
export const TOLERATED_BUILD_WARNINGS: readonly Partial<BuildLog>[] = [
  // Rolldown's timing summary: how much of the build its JavaScript plugins took, printed on every build
  { code: "PLUGIN_TIMINGS" },
  // Vite's notice for a chunk over 500 kB has no code. No build budget reads the web app's chunks
  // (`openspec/deferred/architecture/bundle-budgets/design.md`), so the size is information until one does
  { message: "Some chunks are larger than 500 kB", plugin: "builtin:vite-reporter" },
];
const isToleratedBuildWarning = (log: BuildLog) =>
  TOLERATED_BUILD_WARNINGS.some(
    (tolerated) =>
      (tolerated.code === undefined || tolerated.code === log.code) &&
      (tolerated.plugin === undefined || tolerated.plugin === log.plugin) &&
      (tolerated.message === undefined || log.message.includes(tolerated.message)),
  );
// Each environment's bundler reports through its own `onLog`, and Nuxt hands `build.rolldownOptions` to the client
// Alone, so the one rule is given to the SSR and Nitro environments as well. It throws rather than printing an error,
// Since Vite's logger prints an error and carries on, and the build would then finish and ship
const failOnUntoleratedWarning: OnLog = (level, log, handler) => {
  if (level === "warn" && !isToleratedBuildWarning(log))
    throw new Error(
      `A build warning outside TOLERATED_BUILD_WARNINGS fails the build: [${log.code ?? log.plugin}] ${log.message}`,
    );
  handler(level, log);
};

export const vite: NonNullable<NuxtConfig["vite"]> = {
  // A glTF model is imported for its URL like an image, which Vite knows as an asset only by this
  assetsInclude: ["**/*.gltf"],
  build: {
    // Every other small asset is inlined as a data url. The consumers that take one are an image's `src`, a quoted CSS
    // `url()` and the clicker's icons, while no font or sound is under the limit, which the policy would refuse as data
    assetsInlineLimit: (filePath) => (CALL_BACKGROUNDS_REGEX.test(filePath) ? false : undefined),
    rolldownOptions: { onLog: failOnUntoleratedWarning },
  },
  environments: {
    // @TODO: https://github.com/unjs/env-runner/issues/110 — the dev server runs Nitro in Miniflare, whose module
    // Fallback serves a `require`d `.json` file as CommonJS source, so juice's `require("./package.json")` under mjml
    // Throws "Unexpected token ':'" and every page answers 500. mjml is pre-bundled into ESM for the Nitro environment,
    // And kept off the externals so that bundle is the one loaded
    nitro: {
      build: {
        rolldownOptions: {
          onLog: (level, log, handler) => {
            // @TODO: https://github.com/rolldown/rolldown/issues/11040 — remove this exception once the generated
            // SSR entry's Vue Router re-export no longer blocks Nitro's redundant chunk-load optimization
            if (level === "warn" && log.code === "INEFFECTIVE_CHUNK_OPTIMIZATION") handler(level, log);
            else failOnUntoleratedWarning(level, log, handler);
          },
        },
      },
      optimizeDeps: { include: ["mjml"] },
      resolve: { noExternal: ["mjml"] },
    },
    ssr: { build: { rolldownOptions: { onLog: failOnUntoleratedWarning } } },
  },
  // The render mode the app declares is held against its client bundle at build time (`vueRendererCheck.ts`)
  plugins: [vueRendererCheckPlugin(VUE_RENDER_MODE)],
  // The extern-wasm build of onnxruntime-web emits no wasm: its binary is hosted as the image studio's parts
  // The runtime is joined from them, and its glue is the one file the bundle emits (image-studio-client-generation)
  resolve: { conditions: ["onnxruntime-web-use-extern-wasm"] },
  ...(process.env.APP_ENV === undefined ? {} : { mode: process.env.APP_ENV }),
  optimizeDeps: {
    exclude: [
      // Three's inspector loads extension assets relative to import.meta.url, which breaks from Vite's cache.
      "three/examples/jsm/inspector/Inspector.js",
    ],
    // JSON Forms' Ajv is CommonJS and the schema forms only load in a dialog, so it is named through its importer,
    // Whose own copy it is
    // The image studio's worker is the one importer of the last three, and it starts only once its model is held: found
    // Then, they reload the page the reader is on, emptying what they typed
    include: [
      "@jsonforms/core > ajv",
      "@jsonforms/core > ajv-formats",
      "@huggingface/tokenizers",
      "image-diffusion > onnxruntime-common",
      "onnxruntime-web/webgpu",
    ],
  },
};
// The app assets the three.js scenes load by URL at runtime, the textures the bundle names into the engine folder
const ENGINE_ASSET_REGEX = /(?:^|[/\\])assets[/\\]visual[/\\]/u;
// Nuxt resolves a client chunk's imported asset against the chunk (`new URL(file, import.meta.url)`, an absolute URL
// Once read) where the server render writes it through `__buildAssetsURL`, root-relative: every server-rendered
// `<img>` of an imported asset then hydrated as a mismatch. The client resolves its assets through the same helper
export const viteHooks: NuxtConfig["hooks"] = {
  "vite:extend": ({ config, nuxt }) => {
    const buildAssetsDirectory = `${nuxt.options.app.buildAssetsDir.replaceAll(/^\/|\/$/gu, "")}/`;
    // Nuxt defines the helper in its entry only, so a worker, which never loads the entry, would call an undefined
    // Function the moment its chunk reads an asset: the build folder is root-relative, which is what the helper
    // Answers where there is no base or CDN, so a worker takes that path. The folder is the shared constant, a literal
    // Of plain characters, so no configured value is written into the code
    const buildAssetsUrl = `(globalThis.__buildAssetsURL ?? ((file) => "/${BUILD_ASSETS_DIRECTORY}/" + file))`;
    // The service worker's precache leaves the engine folder out, so an engine's file is named under it. A dev build
    // Names its assets by Vite's own rule and has no `assetFileNames` function here, so it is left as it is
    const output = config.build?.rolldownOptions?.output;
    if (output && !Array.isArray(output) && typeof output.assetFileNames === "function") {
      const assetFileNames = output.assetFileNames;
      output.assetFileNames = (asset) => {
        const fileName = assetFileNames(asset);
        return asset.originalFileNames.some((path) => ENGINE_ASSET_REGEX.test(path))
          ? fileName.replace(buildAssetsDirectory, `${buildAssetsDirectory}${ENGINE_ASSETS_DIRECTORY}/`)
          : fileName;
      };
    }
    const renderBuiltUrl = config.experimental?.renderBuiltUrl;
    if (!renderBuiltUrl) return;
    config.experimental = {
      ...config.experimental,
      renderBuiltUrl: (filename, context) =>
        !context.ssr && context.hostType === "js" && context.type === "asset"
          ? { runtime: `${buildAssetsUrl}(${JSON.stringify(filename.replace(buildAssetsDirectory, ""))})` }
          : renderBuiltUrl(filename, context),
    };
  },
};
