import type { RestrictedImportPath } from "#oxlint/models/RestrictedImportPath";
import type { RestrictedImportPattern } from "#oxlint/models/RestrictedImportPattern";

import {
  CONTEXT_MESSAGE,
  NEVERTHROW_MESSAGE,
  SHARED_COMPOSABLE_MESSAGE,
  USE_ROUTE_MESSAGE,
  VUETIFY_MESSAGE,
} from "#oxlint/messages";
import { createIdMintMessage } from "#oxlint/services/createIdMintMessage";
import { getAutoImportedPaths } from "#oxlint/services/getAutoImportedPaths";
import { existsSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
// Every temporary file and folder lives under one root, so a stray one is found and cleared by deleting that folder,
// And the operating system's own temp folder is left to other programs
const TEMP_ROOT_MESSAGE =
  "Make a temporary folder with `createTempDirectory` or `createTempDirectorySync` from `@esposter/shared-node/cache`, or name a path under its `TEMP_ROOT`: every temporary file of the workspace lives in that one folder, so none is left behind in the operating system's temp folder. A package that cannot depend on `@esposter/shared-node`, a published plugin or the shared configuration, keeps `tmpdir` under a file directive of the `exception` kind.";
const TEMP_ROOT_IMPORT_PATHS: RestrictedImportPath[] = [
  { importNames: ["tmpdir"], message: TEMP_ROOT_MESSAGE, name: "node:os" },
  { importNames: ["tmpdir"], message: TEMP_ROOT_MESSAGE, name: "os" },
];
// Banned in every tree, the child process ones aside: the Vuetify 0 bans hold everywhere but the UI library and the
// Packages
export const OTHER_RESTRICTED_IMPORT_PATHS: RestrictedImportPath[] = [
  { importNames: ["randomUUID"], message: createIdMintMessage("randomUUID"), name: "crypto" },
  { importNames: ["randomUUID"], message: createIdMintMessage("randomUUID"), name: "node:crypto" },
  { importNames: ["v4"], message: createIdMintMessage("v4"), name: "uuid" },
  // `@tiptap/html` resolves its browser build in a Worker, whose `generateHTML` throws wherever `window` is absent, so
  // A render reached from the server fails in production while a Node test, which resolves the happy-dom build, passes
  {
    importNames: ["generateHTML", "getHTMLFromFragment"],
    message:
      "Render a document to HTML with `renderToHTMLString` from `@tiptap/static-renderer/pm/html-string`, never `@tiptap/html`'s `generateHTML` or `getHTMLFromFragment`, which throw in the web Worker. See the tiptap skill.",
    name: "@tiptap/html",
  },
  // `drizzle-zod` is the v1 package; the v2 relations API the repo is on ships its own schema builders, and the two
  // Generate from different table metadata
  {
    message:
      "Import `createSelectSchema` from `drizzle-orm/zod`, never the v1 `drizzle-zod` package. See the drizzle skill.",
    name: "drizzle-zod",
  },
  // The repo is on the v2 relations API, which v1's `relations()` is incompatible with — a part written with it is not
  // One `defineRelations` can compose
  {
    importNames: ["relations"],
    message:
      "Write a relations part with v2's `defineRelationsPart`, never the v1 `relations()` from `drizzle-orm`. See the drizzle skill.",
    name: "drizzle-orm",
  },
  {
    importNames: ["parseArgs"],
    message:
      "A command line is a citty command (the `cli` skill): `parseArgs` stops at parsing, with no usage, help or subcommands to go with it.",
    name: "node:util",
  },
  { importNames: ["useRoute"], message: USE_ROUTE_MESSAGE, name: "vue-router" },
  { importNames: ["inject", "provide"], message: CONTEXT_MESSAGE, name: "vue" },
  { importNames: ["createSharedComposable"], message: SHARED_COMPOSABLE_MESSAGE, name: "@vueuse/core" },
  {
    importNames: ["fromAsyncThrowable", "fromPromise", "fromThrowable"],
    message: NEVERTHROW_MESSAGE,
    name: "neverthrow",
  },
  // Three's MaterialX noise hashes eight corners a call, which a shader's compiler takes most of a second over once a
  // Material calls it a few times, on the frame that first draws it
  {
    importNames: ["mx_fractal_noise_float", "mx_fractal_noise_vec3", "mx_noise_float", "mx_noise_vec3"],
    message:
      "Read noise from the engine's one volume with `createNoiseNode`, or its slope with `createNoiseSlopeNode`, never three's MaterialX noise, which takes a shader's compiler twenty times as long. See the genshin-engine skill.",
    name: "three/tsl",
  },
  {
    importNames: ["Editor"],
    message:
      "Type an editor as `@tiptap/core`'s `Editor`: every tiptap callback hands that one over, and the Vue editor extends it, so either passes where it is named. Only `useEditorMount` constructs the Vue editor, for its reactive state and storage. See the tiptap skill.",
    name: "@tiptap/vue-3",
  },
];
// A console child of a windowless parent, or any `detached` child, opens its own terminal window on Windows unless
// `windowsHide` is set. The wrappers force it, so every child process goes through them; a type import stays free.
const CHILD_PROCESS_MESSAGE =
  "Import the hidden-window wrappers from `@esposter/shared-node/child-process` — a child process spawned without `windowsHide` opens its own terminal window on Windows.";
const CHILD_PROCESS_IMPORT_PATHS: RestrictedImportPath[] = [
  { allowTypeImports: true, message: CHILD_PROCESS_MESSAGE, name: "child_process" },
  { allowTypeImports: true, message: CHILD_PROCESS_MESSAGE, name: "node:child_process" },
];
export const RESTRICTED_IMPORT_PATHS: RestrictedImportPath[] = [
  ...OTHER_RESTRICTED_IMPORT_PATHS,
  ...TEMP_ROOT_IMPORT_PATHS,
  ...CHILD_PROCESS_IMPORT_PATHS,
];
// For the trees that cannot depend on `@esposter/shared-node`, which the temp root and the hidden-window wrappers need:
// A package the shared one is built with, and the Nuxt configuration that loads before any package is built. They keep
// The operating system's temp folder, and every other ban holds
export const INDEPENDENT_RESTRICTED_IMPORT_PATHS: RestrictedImportPath[] = [
  ...OTHER_RESTRICTED_IMPORT_PATHS,
  ...CHILD_PROCESS_IMPORT_PATHS,
];
// The app's imports are Nuxt's, written on `nuxt prepare` (the install's postinstall)
export const APP_RESTRICTED_IMPORT_PATHS: RestrictedImportPath[] = [
  ...RESTRICTED_IMPORT_PATHS,
  ...getAutoImportedPaths("apps/web/.nuxt/types/imports.d.ts"),
];
export const VUETIFY_IMPORT_PATH: RestrictedImportPath = { message: VUETIFY_MESSAGE, name: "@vuetify/v0" };
export const VUETIFY_IMPORT_PATTERN: RestrictedImportPattern = { group: ["@vuetify/v0/*"], message: VUETIFY_MESSAGE };
// Every workspace library, read from the manifests under `packages/`, so a new one is banned with no list kept here.
// The `@esposter/*` scope also reaches `scripts` and the apps' packages, which live outside `packages/`
const WORKSPACE_LIBRARY_NAMES = readdirSync(new URL("../packages/", import.meta.url))
  .map((name) => new URL(`../packages/${name}/package.json`, import.meta.url))
  .filter((manifestUrl) => existsSync(manifestUrl))
  .flatMap((manifestUrl) => {
    const manifest: unknown = require(fileURLToPath(manifestUrl));
    return typeof manifest === "object" && manifest !== null && "name" in manifest && typeof manifest.name === "string"
      ? [manifest.name]
      : [];
  });
const WORKSPACE_LIBRARY_IMPORT_PATTERN: RestrictedImportPattern = {
  allowTypeImports: true,
  // `*` stops at a `/` as in a gitignore, so each name is matched with and without a subpath export
  group: ["@esposter/**", ...WORKSPACE_LIBRARY_NAMES.flatMap((name) => [name, `${name}/**`])],
  message:
    "The Nuxt configuration and the app's local modules load in `nuxt prepare`, the app's postinstall, before any workspace library is built — a runtime import of one by its name fails every fresh install. Import the npm package the library wraps, or the library's source file by its path; types are fine.",
};
export const SHARED_APP_IMPORT_PATTERN: RestrictedImportPattern = {
  group: ["#src/**"],
  message:
    "`shared/` is parsed by the server too, so it may not reach into the client-only app tree — see openspec/specs/architecture/module-boundaries/design.md. Move the code to `shared/`, or give the client concern its own twin under `app/`.",
};
// The parity page's modules are dev-only: `packages/genshin-world/tsdown.config.ts` exports their subpaths only when
// Not publishing, so a built module that imports one ships a path into the dev tree
export const PARITY_IMPORT_PATTERN: RestrictedImportPattern = {
  group: ["#parity/**"],
  message:
    "The parity page's `#parity/*` is dev-only, and a module the build reaches must not import it. A model the published entry exports belongs in `src`, as `models/witness/WitnessTarget` does. See packages/genshin-world/tsdown.config.ts.",
};
const PACKAGE_ALIAS_IMPORT_PATTERN: RestrictedImportPattern = {
  group: ["@/**", "~/**"],
  message:
    "A package addresses its own source through the `#src/*` subpath imports its manifest declares, never a tsconfig `paths` alias — a `paths` entry re-points into whichever package is compiling, so a sibling bundling this one from source resolves it to nothing. See openspec/specs/architecture/build-pipeline/design.md.",
};
// A query is part of the specifier a subpath import substitutes into its pattern, so `#src/a.html?raw` names
// `./app/a.html?raw.ts`, a file that does not exist
const SUBPATH_QUERY_IMPORT_PATTERN: RestrictedImportPattern = {
  message:
    'A `#` name takes no query — the manifest pattern swallows it. Pass it as a glob option: `import.meta.glob("#src/…", { eager: true, import: "default", query: "?raw" })`. See the file-organization skill, references/import-aliases.md.',
  regex: String.raw`^#[^?]*\?`,
};
const RELATIVE_IMPORT_GROUP = ["./*", "./**", "../*", "../**"];
const RELATIVE_IMPORT_MESSAGE =
  "A package addresses its own source through the subpath imports its manifest declares (`#src/*`; the root config's folders `#oxlint/*` and `#vite/*`; the web app's `#shared/*`, `#server/*`, `#scripts/*`, `#configuration/*`), never a relative specifier — a relative path breaks the moment the file moves, and a `#` name is resolved from the importing file's own package.json, so it survives being compiled by a sibling. See the file-organization skill, references/import-aliases.md.";
// The web app's own source is named by its manifest's subpath imports, which Node resolves as Nuxt does. Every tree
// Refuses Nuxt's aliases and a query on a `#` name, since a root file and the shared configuration's lint entries
// Reach out of their package by path and only the app's own files refuse a relative import
export const WEB_ALIAS_IMPORT_PATTERNS: RestrictedImportPattern[] = [
  {
    group: ["@/**", "@@/**", "~/**", "~~/**"],
    message:
      "The web app addresses its own source through the subpath imports its manifest declares — `#src/*` for `app/`, `#shared/*`, `#server/*`, `#scripts/*`, `#configuration/*`, `#modules/*` — each naming its file (`/index` for a folder), so a script runs under bare `node`. See the file-organization skill, references/import-aliases.md.",
  },
  SUBPATH_QUERY_IMPORT_PATTERN,
];
const RELATIVE_IMPORT_PATTERN: RestrictedImportPattern = {
  group: RELATIVE_IMPORT_GROUP,
  message: RELATIVE_IMPORT_MESSAGE,
};
export const WEB_IMPORT_PATTERNS: RestrictedImportPattern[] = [...WEB_ALIAS_IMPORT_PATTERNS, RELATIVE_IMPORT_PATTERN];
// The files Nuxt loads at install, before any workspace package is built, reach a package's code by its path, since
// Its name resolves to the `dist` a fresh clone does not have yet (`WORKSPACE_LIBRARY_IMPORT_PATTERN`), and a subpath
// Import never targets a file outside its own package
export const WEB_LOADER_IMPORT_PATTERNS: RestrictedImportPattern[] = [
  ...WEB_ALIAS_IMPORT_PATTERNS,
  WORKSPACE_LIBRARY_IMPORT_PATTERN,
  {
    group: [...RELATIVE_IMPORT_GROUP, "!../../packages/**", "!../../../packages/**", "!../../../../packages/**"],
    message: RELATIVE_IMPORT_MESSAGE,
  },
];
export const PACKAGE_IMPORT_PATTERNS: RestrictedImportPattern[] = [
  PACKAGE_ALIAS_IMPORT_PATTERN,
  RELATIVE_IMPORT_PATTERN,
  SUBPATH_QUERY_IMPORT_PATTERN,
];
// The Worker deploy gate reads each Worker's environment model from its app's source by path.
// A subpath import of the scripts package never targets an app's files, so `WORKER_SECRETS_IMPORT_PATTERNS` allows only
// Those models.
export const WORKER_SECRETS_IMPORT_PATTERNS: RestrictedImportPattern[] = [
  PACKAGE_ALIAS_IMPORT_PATTERN,
  {
    group: [
      ...RELATIVE_IMPORT_GROUP,
      "!../../../../apps/*/src/models/environment/*.ts",
      "!../../../../apps/web/shared/models/environment/*.ts",
    ],
    message: RELATIVE_IMPORT_MESSAGE,
  },
  SUBPATH_QUERY_IMPORT_PATTERN,
];
export const MOD_IMPORT_PATTERN: RestrictedImportPattern = {
  group: ["#src/*", "@/**", "~/**"],
  message:
    "A Claude Code hooks module imports its own files by relative path alone: the engine refuses any other specifier at load. See the claude-mods skill.",
};
