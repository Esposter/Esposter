import type { OxlintConfig } from "oxlint";

import { AUTO_IMPORT_PACKAGE_OVERRIDES } from "#oxlint/autoImportPackageOverrides";
import {
  BROWSER_GLOBALS,
  FETCH_GLOBAL,
  RESTRICTED_GLOBALS,
  USE_ROUTE_GLOBAL,
  USE_UI_STYLE_GLOBAL,
} from "#oxlint/globals";
import { HOOKS_MODULE_FILES } from "#oxlint/hooksModules";
import {
  APP_RESTRICTED_IMPORT_PATHS,
  MOD_IMPORT_PATTERN,
  OTHER_RESTRICTED_IMPORT_PATHS,
  PACKAGE_IMPORT_PATTERNS,
  PARITY_IMPORT_PATTERN,
  RESTRICTED_IMPORT_PATHS,
  SHARED_APP_IMPORT_PATTERN,
  VUETIFY_IMPORT_PATH,
  VUETIFY_IMPORT_PATTERN,
  WEB_ALIAS_IMPORT_PATTERNS,
  WEB_IMPORT_PATTERNS,
  WEB_LOADER_IMPORT_PATTERNS,
  WORKER_SECRETS_IMPORT_PATTERNS,
} from "#oxlint/importRestrictions";
import { JS_PLUGINS } from "#oxlint/jsPlugins";
import { POLLING_MESSAGE, USE_ROUTER_PAGE_MESSAGE } from "#oxlint/messages";
import { defineConfig } from "oxlint";

import { AGENT_ALIAS_DIRECTORY, AGENT_WORKTREES_DIRECTORY } from "./packages/configuration/src/services/constants.ts";

// The type-aware rules run on `tsrs-lint`, which oxlint launches with no flags, so its switches are set through the
// Environment it inherits. Every `vp lint` loads this file before oxlint starts its backend, so this is the one place.
// They are `--runExternalCode` and `--fast`, the two the typecheck scripts pass. The first runs the content mapper that
// Nuxt's generated tsconfig and the Vue packages' `tsconfig.vue.json` name, and the second is the fast preset.
// @TODO: https://github.com/voidzero-dev/vite-plus/issues/3476
process.env.TSRS_FAST = "1";
process.env.TSRS_LINT_RUN_EXTERNAL_CODE = "1";
// The Tiled tileset `.tsx` files are XML, not code, so oxlint skips them.
const TILESET_IGNORE_PATTERN = "**/assets/dungeons/tilesets/**/*.tsx";
const ID_DENYLIST = ["acc", "created", "curr", "dir", "existing", "idx", "me", "myId", "parsed", "updated"];

const oxlintConfiguration: OxlintConfig = defineConfig({
  categories: {
    correctness: "error",
    pedantic: "error",
    perf: "error",
    restriction: "error",
    style: "error",
    suspicious: "error",
  },
  ignorePatterns: ["public", TILESET_IGNORE_PATTERN, AGENT_WORKTREES_DIRECTORY, AGENT_ALIAS_DIRECTORY],
  jsPlugins: JS_PLUGINS,
  options: { reportUnusedDisableDirectives: "error", typeAware: true },
  overrides: [
    // The app's own trees each narrow this further below
    {
      files: ["apps/web/**"],
      rules: {
        "no-restricted-imports": [
          "error",
          {
            paths: [...RESTRICTED_IMPORT_PATHS, VUETIFY_IMPORT_PATH],
            patterns: [VUETIFY_IMPORT_PATTERN, ...WEB_IMPORT_PATTERNS],
          },
        ],
      },
    },
    {
      files: ["**/*.d.ts", "**/*.d.mts", "**/*.d.cts"],
      rules: { "literal-union/no-string-literal-union": "off", "unicorn/require-module-specifiers": "off" },
    },
    // A cloud resource is named as its portal names it, spelled out so the one file is found from the portal
    { files: ["apps/infra/**"], rules: { "naming/no-site-name-literal": "off" } },
    // The one definition the route rule protects: `RoutePath` spells each route once for the rest to name
    { files: ["packages/shared/src/models/router/RoutePath.ts"], rules: { "routing/no-route-literal": "off" } },
    // The one definition the site-name rule protects: `SITE_NAME` is the spelling every other use derives from
    { files: ["packages/shared/src/services/app/constants.ts"], rules: { "naming/no-site-name-literal": "off" } },
    // A vendored DefinitelyTyped declaration file, kept verbatim so it diffs against upstream: its type aliases are
    // The upstream names, which the type-alias ban would rename
    { files: ["apps/web/app/types/desmos.d.ts"], rules: { "selector-ban/no-restricted-syntax": "off" } },
    // The one definition each wrapper protects: `getResult` and `getResultAsync` wrap every other Result.
    // The object stub names every object, and the build mode is read once for every other file to import.
    {
      files: [
        "packages/shared/src/services/error/getResult.ts",
        "packages/shared/src/services/error/getResultAsync.ts",
        "packages/db/src/services/realtime/getObjectStub.ts",
        "apps/web/shared/util/environment/constants.ts",
      ],
      rules: { "selector-ban/no-restricted-syntax": "off" },
    },
    {
      files: ["**/*.vue"],
      rules: {
        // A component's script bindings are read by its template, which oxlint does not see
        "no-useless-assignment": "off",
        "props-interface/no-exported-type": "error",
        "props-interface/no-unread-destructure": "error",
        "props-interface/require-props-name": "error",
      },
    },
    {
      files: ["apps/web/configuration/**", "apps/web/modules/**", "apps/web/nuxt.config.ts"],
      rules: {
        "no-restricted-imports": [
          "error",
          {
            paths: [...RESTRICTED_IMPORT_PATHS, VUETIFY_IMPORT_PATH],
            patterns: [VUETIFY_IMPORT_PATTERN, ...WEB_LOADER_IMPORT_PATTERNS],
          },
        ],
      },
    },
    { files: ["apps/web/server/**/*.ts"], rules: { "trpc-procedure/no-hand-rolled-error": "error" } },
    { files: ["apps/web/server/trpc/guards/*.ts"], rules: { "trpc-procedure/no-hand-rolled-error": "off" } },
    {
      files: ["apps/web/server/trpc/**/*.ts"],
      rules: {
        "trpc-procedure/no-prototype-key": "error",
        "trpc-procedure/require-query-verb": "error",
        "trpc-procedure/require-return-type": "error",
      },
    },
    { files: ["apps/web/server/trpc/**/*.test.ts"], rules: { "trpc-procedure/require-query-verb": "off" } },
    { files: ["**/*.test.ts", "**/*.test-d.ts", "**/*.bench.ts"], rules: { "test-values/no-typed-date": "error" } },
    // A fixture class: test suites whose subject is the text a rule reads, so their fixtures spell out the violation.
    // It follows the test override above, which would otherwise re-enable the rule for these files.
    {
      files: [
        "scripts/src/oxlint/naming.test.ts",
        "scripts/src/oxlint/testValues.test.ts",
        "scripts/src/services/identifiers/rename/renameSource.test.ts",
        "packages/shared/src/util/text/dedent.test.ts",
        "packages/mjml-blocks/src/services/createMjmlAttributeSchema.test.ts",
        "apps/web/shared/services/pageBuilder/renderWebpageDocument.test.ts",
      ],
      rules: {
        "naming/no-site-name-literal": "off",
        "no-script-url": "off",
        "no-template-curly-in-string": "off",
        "test-values/no-typed-date": "off",
        "unicorn/escape-case": "off",
        "unicorn/no-hex-escape": "off",
      },
    },
    // A test's mocks and fakes are shaped for each consumer, which the rule reads as an unchecked assertion.
    // The fixtures, the `test/` folders' setup and the mock package that stands in for the platform are shaped alike
    {
      files: [
        "**/*.test.ts",
        "**/*.test-d.ts",
        "**/*.bench.ts",
        "**/*.fixture.ts",
        "**/test/**/*.ts",
        "packages/db-mock/src/**/*.ts",
      ],
      rules: { "typescript/no-unsafe-type-assertion": "off" },
    },
    // A test's store double stands in for the real store by its id, which a module mock's type asks it to carry
    { files: ["**/*.test.ts"], rules: { "pinia/no-duplicate-store-ids": "off" } },
    // A test's double stands in for a class instance without its constructor, which is what the rule reports
    { files: ["**/*.test.ts", "**/*.fixture.ts"], rules: { "typescript/no-unsafe-class-instance-assignment": "off" } },
    // The game's published numbers are not math constants: a talent multiplier of 0.434 is not LOG10E, and the tests
    // Quote them as the game gives them
    { files: ["packages/genshin-world/**/*.test.ts"], rules: { "oxc/approx-constant": "off" } },
    // Three's node classes are declared on a base whose instance is an intersection, which the rule does not read as
    // A subclass, so each site carried its own directive. The defect is one upstream one, so the rule is off for the
    // Trees that build on three instead. Upstream closed it as not planned, so the entry stays:
    // https://github.com/typescript-eslint/typescript-eslint/issues/13214
    {
      files: [
        "apps/web/app/composables/visual/useFluidSimulator.ts",
        "packages/genshin-engine/**/*.ts",
        "packages/genshin-world/**/*.ts",
      ],
      rules: { "typescript/no-unsafe-class-instance-assignment": "off" },
    },
    { files: ["**/*.test.ts"], rules: { "testing/fake-clock-only": "error", "testing/require-suite": "error" } },
    {
      // Nuxt auto-imports Vue into the app tree alone: a package, the Nuxt configuration and `shared/` reach it by
      // Import
      files: ["apps/web/app/**"],
      rules: {
        "no-restricted-imports": [
          "error",
          {
            paths: [...APP_RESTRICTED_IMPORT_PATHS, VUETIFY_IMPORT_PATH],
            patterns: [VUETIFY_IMPORT_PATTERN, ...WEB_IMPORT_PATTERNS],
          },
        ],
      },
    },
    {
      files: [
        "apps/web/app/components/Ui/**",
        "apps/web/app/composables/ui/**",
        "apps/web/app/models/ui/**",
        "apps/web/app/plugins/03.ui.ts",
        "apps/web/app/services/ui/**",
      ],
      rules: {
        "no-restricted-globals": [
          "error",
          ...RESTRICTED_GLOBALS.filter((restrictedGlobal) => restrictedGlobal !== USE_UI_STYLE_GLOBAL),
        ],
        "no-restricted-imports": ["error", { paths: APP_RESTRICTED_IMPORT_PATHS, patterns: WEB_IMPORT_PATTERNS }],
      },
    },
    {
      // A page's own `useRoute()` is pinned to the page reading it and narrowed to its own params by the typed router
      files: ["apps/web/app/pages/**/*.vue"],
      rules: {
        "no-restricted-globals": [
          "error",
          ...RESTRICTED_GLOBALS.filter((restrictedGlobal) => restrictedGlobal !== USE_ROUTE_GLOBAL),
          { message: USE_ROUTER_PAGE_MESSAGE, name: "useRouter" },
        ],
        // `no-restricted-globals` sees only the auto-imported `useRouter`, so an explicit import is banned beside it
        "no-restricted-imports": [
          "error",
          {
            paths: [
              ...APP_RESTRICTED_IMPORT_PATHS,
              VUETIFY_IMPORT_PATH,
              { importNames: ["useRouter"], message: USE_ROUTER_PAGE_MESSAGE, name: "#imports" },
              { importNames: ["useRouter"], message: USE_ROUTER_PAGE_MESSAGE, name: "vue-router" },
            ],
            patterns: [VUETIFY_IMPORT_PATTERN, ...WEB_IMPORT_PATTERNS],
          },
        ],
      },
    },
    {
      files: ["scripts/src/**/*.ts"],
      rules: { "no-restricted-globals": ["error", ...RESTRICTED_GLOBALS, FETCH_GLOBAL] },
    },
    {
      files: ["**/*.test.ts"],
      rules: {
        "no-restricted-globals": [
          "error",
          ...RESTRICTED_GLOBALS.filter(
            (restrictedGlobal) =>
              !BROWSER_GLOBALS.includes(restrictedGlobal) && restrictedGlobal !== USE_UI_STYLE_GLOBAL,
          ),
        ],
        "setup-scope/no-detached-mutation": "off",
      },
    },
    {
      files: ["apps/web/shared/**"],
      rules: {
        "no-restricted-imports": [
          "error",
          {
            paths: [...RESTRICTED_IMPORT_PATHS, VUETIFY_IMPORT_PATH],
            patterns: [VUETIFY_IMPORT_PATTERN, SHARED_APP_IMPORT_PATTERN, ...WEB_IMPORT_PATTERNS],
          },
        ],
      },
    },
    {
      files: ["**/*.bench.ts", "**/*.test.ts"],
      rules: { "error-handling/no-bare-error": "off", "pass-through-helper/no-forwarding-wrapper": "off" },
    },
    { files: ["**/*.bench.ts"], rules: { "vitest/expect-expect": "off", "vitest/prefer-expect-assertions": "off" } },
    {
      files: ["apps/web/app/services/trpc/createErrorAlert.ts", "apps/web/app/services/trpc/errorLink.ts"],
      rules: { "error-alert/no-raw-error-alert": "off" },
    },
    {
      // Splitting a string into code points is this folder's job, so the rule's `allow` option names that spread here
      // Alone; a string spread anywhere else still reports
      files: ["apps/web/app/services/message/emoji/**"],
      rules: { "typescript/no-misused-spread": ["error", { allow: ["string"] }] },
    },
    {
      // The HTML standard's element `dir` is a key of this table, so the denylist lifts that one name here and keeps
      // The rest of the list
      files: ["vite/services/htmlElementAttributes.ts"],
      rules: { "id-denylist": ["error", ...ID_DENYLIST.filter((name) => name !== "dir")] },
    },
    {
      // Every source file of a package or the scripts, not only its `src`: a harness beside it (a parity page, a root
      // Config) reaches its own files through a subpath import too, such as `#parity/*`. The root config's own folders
      // Do the same through the root manifest's `#oxlint/*` and `#vite/*`
      files: ["apps/*/src/**", "packages/*/**/*.{ts,vue}", "scripts/**/*.ts", "oxlint/**/*.ts", "vite/**/*.ts"],
      rules: {
        "no-restricted-imports": ["error", { paths: RESTRICTED_IMPORT_PATHS, patterns: PACKAGE_IMPORT_PATTERNS }],
      },
    },
    {
      // The built source of genshin-world may not import the parity page's `#parity/*`. Its tests and fixtures are
      // Never built, so they keep the import. The excluded suffixes are the ones the barrel generator and the
      // Declaration program leave out (`NON_SOURCE_SUFFIXES` in `packages/configuration/src/services/constants.ts`),
      // Repeated here since this config cannot import them without a build, and pinned against it by
      // `scripts/src/workspace/source/oxlintParityExcludes.test.ts`
      excludeFiles: [
        "**/*.bench.ts",
        "**/*.fixture.ts",
        "**/*.reference.ts",
        "**/*.test-d.ts",
        "**/*.test.ts",
        "**/*.typebench.program.ts",
        "**/*.typebench.ts",
      ],
      files: ["packages/genshin-world/src/**/*.{ts,vue}"],
      rules: {
        "no-restricted-imports": [
          "error",
          { paths: RESTRICTED_IMPORT_PATHS, patterns: [...PACKAGE_IMPORT_PATTERNS, PARITY_IMPORT_PATTERN] },
        ],
      },
    },
    {
      // The Worker deploy gate reads each Worker's environment model by path, the one reach up a scripts tree makes,
      // And `WORKER_SECRETS_IMPORT_PATTERNS` allows nothing else across it
      files: ["scripts/src/services/workerSecrets/**/*.ts"],
      rules: {
        "no-restricted-imports": [
          "error",
          { paths: RESTRICTED_IMPORT_PATHS, patterns: WORKER_SECRETS_IMPORT_PATTERNS },
        ],
      },
    },
    ...AUTO_IMPORT_PACKAGE_OVERRIDES,
    {
      // The wrappers are the one place node's child_process is imported, and two plugins keep it, each passing
      // `windowsHide` itself: genshin-persona's source installs from its own package-lock.json, and follow-ups installs
      // As A pinned snapshot, neither with a workspace dependency, so each joins the ban once shared-node is on npm.
      // Persona's `mod` tree is left to the mod override, which bans relative specifiers the engine would refuse.
      files: [
        "packages/shared-node/src/services/childProcess/*.ts",
        "packages/genshin-persona/src/**/*.ts",
        "packages/follow-ups/scripts/**/*.ts",
      ],
      rules: {
        "no-restricted-imports": ["error", { paths: OTHER_RESTRICTED_IMPORT_PATHS, patterns: PACKAGE_IMPORT_PATTERNS }],
      },
    },
    {
      // A Claude Code hooks module imports only its own files by relative path, plus `claude-code`: the engine refuses
      // A subpath import at load, so the mod trees keep every other import restriction and lose the
      // Relative-specifier ban
      files: HOOKS_MODULE_FILES,
      rules: {
        "no-restricted-imports": ["error", { paths: RESTRICTED_IMPORT_PATHS, patterns: [MOD_IMPORT_PATTERN] }],
        // Asking whether an async hook fits the engine's `On` overloads costs this rule tens of seconds over these
        // Trees alone, where tsrs checks the program in under a second. See
        // `openspec/specs/architecture/lint-toolchain/design.md`
        "typescript/strict-void-return": "off",
      },
    },
    {
      // The bundle follows an imported helper that takes `$` only as a function declaration, so the rule that prefers
      // An arrow reports the one form the bundler requires. The trees are listed once in `oxlint/hooksModules.ts`
      files: HOOKS_MODULE_FILES,
      rules: { "func-style": "off" },
    },
  ],
  plugins: ["import", "oxc", "promise", "typescript", "unicorn", "vitest", "vue"],
  rules: {
    "annotations/no-inferrable-types": "error",
    "class-methods-use-this": "off",
    "comments/no-capitalized-identifier": "error",
    "comments/no-over-width-comment": "error",
    "comments/no-padded-comment": "error",
    "comments/no-repeated-disable-next-line": "error",
    "comments/no-trailing-comment": "error",
    "comments/require-directive-kind": "error",
    "comments/require-directive-reason": "error",
    complexity: "off",
    curly: ["error", "multi"],
    "error-alert/no-raw-error-alert": "error",
    "error-handling/no-bare-error": "error",
    "error-handling/no-uncommented-fallback": "error",
    "error-handling/no-unfinalized-resource": "error",
    "func-names": "off",
    "id-denylist": ["error", ...ID_DENYLIST],
    "id-length": "off",
    "immutability/no-map-mutation": "error",
    // Vite's `?url` and `?worker` imports have a default export the bundler makes and the resolver
    // Cannot see, so the rule reports every one of them
    "import/default": "off",
    "import/exports-last": "off",
    "import/group-exports": "off",
    "import/max-dependencies": "off",
    "import/newline-after-import": ["error", { considerComments: true }],
    "import/no-anonymous-default-export": "off",
    "import/no-default-export": "off",
    "import/no-dynamic-require": "off",
    "import/no-named-export": "off",
    "import/no-namespace": "off",
    "import/no-nodejs-modules": "off",
    "import/no-relative-parent-imports": "off",
    "import/no-unassigned-import": [
      "error",
      {
        allow: [
          "**/*.css",
          "**/*.d.ts",
          "**/*.i18n",
          "apexcharts/features/*",
          "crossws",
          "phaser",
          "temporal-polyfill/global",
          "vue-phaserjs",
        ],
      },
    ],
    "import/prefer-default-export": "off",
    "import/unambiguous": "off",
    "init-declarations": "off",
    "literal-union/no-string-literal-union": "error",
    "max-depth": "off",
    "max-lines": "off",
    "max-lines-per-function": "off",
    "max-params": "off",
    "max-statements": "off",
    "naming/no-call-named-binding": "error",
    "naming/no-site-name-literal": "error",
    "new-cap": "off",
    // `sequential-loops/no-await-in-loop` runs in its place, since it reads the dependencies a loop's own text shows
    "no-await-in-loop": "off",
    "no-bitwise": "off",
    "no-console": "off",
    "no-continue": "off",
    "no-duplicate-imports": "off",
    "no-else-return": "off",
    "no-empty-function": "off",
    "no-inline-comments": "off",
    "no-magic-numbers": "off",
    "no-multi-assign": "off",
    "no-nested-ternary": "off",
    "no-plusplus": "off",
    "no-redeclare": "off",
    "no-restricted-globals": ["error", ...RESTRICTED_GLOBALS],
    "no-restricted-imports": [
      "error",
      {
        paths: [...RESTRICTED_IMPORT_PATHS, VUETIFY_IMPORT_PATH],
        patterns: [VUETIFY_IMPORT_PATTERN, ...WEB_ALIAS_IMPORT_PATTERNS],
      },
    ],
    "no-restricted-properties": [
      "error",
      // Property alone, so `crypto.randomUUID()`, `globalThis.crypto.randomUUID()` and `window.crypto` all match
      {
        message:
          "Mint an id with `v7` from `uuid`, never `randomUUID`: a version 4 is refused by the id validators. See openspec/specs/architecture/id-validation/design.md.",
        property: "randomUUID",
      },
      {
        message:
          "Avoid `expect.any` — capture the real value from the mock call and assert it exactly (or toBeTypeOf).",
        object: "expect",
        property: "any",
      },
      {
        message:
          "`toStrictEqual(expect.objectContaining(…))` is `toMatchObject` under a longer name — assert the whole value, or each field the test is about.",
        object: "expect",
        property: "objectContaining",
      },
      { message: POLLING_MESSAGE, object: "expect", property: "poll" },
      {
        message:
          "Use `jsonDateParse` from `@esposter/shared` — plain `JSON.parse` leaves every Date as an ISO string. Disable this rule with a reason where blanket revival is wrong (see openspec/specs/architecture/serialization/README.md).",
        object: "JSON",
        property: "parse",
      },
      {
        message:
          "A command line is a citty command, which reads the arguments itself — declare them in its `args`. See the cli skill.",
        object: "process",
        property: "argv",
      },
      { message: POLLING_MESSAGE, object: "vi", property: "waitFor" },
      { message: POLLING_MESSAGE, object: "vi", property: "waitUntil" },
    ],
    "no-ternary": "off",
    "no-undefined": "off",
    "no-underscore-dangle": ["error", { allow: ["_def"] }],
    "no-unused-expressions": ["error", { allowShortCircuit: true, allowTernary: true }],
    "no-use-before-define": "off",
    "no-useless-assignment": "error",
    "no-useless-return": "off",
    "one-var": "off",
    "oxc/no-async-await": "off",
    // Its only alternative is mutating the element, which `immutability/no-map-mutation` bans, and `Object.assign` is
    // `prefer-object-spread`'s error
    "oxc/no-map-spread": "off",
    "oxc/no-optional-chaining": "off",
    "oxc/no-rest-spread-properties": "off",
    "pass-through-helper/no-forwarding-wrapper": "error",
    "pinia-store/require-store-binding": "error",
    "pinia/never-export-initialized-store": "error",
    "pinia/no-duplicate-store-ids": "error",
    "pinia/no-return-global-properties": "error",
    "pinia/no-store-to-refs-in-store": "error",
    "pinia/prefer-use-store-naming-convention": "error",
    "post-message/require-window-target-origin": "error",
    "prefer-destructuring": "off",
    "promise/avoid-new": "off",
    "promise/no-return-wrap": "off",
    "promise/param-names": ["error", { rejectPattern: "^_?reject", resolvePattern: "^_?resolve" }],
    "promise/prefer-await-to-callbacks": "off",
    "promise/prefer-await-to-then": "off",
    // The core `require-await` reports the same sites as `typescript/require-await`, which is type-aware and alone
    // Reads a function returning a promise as awaited, so the core copy is off
    "require-await": "off",
    "routing/no-route-literal": "error",
    // Each list under `scripts/src/services/oxlint/selectorBan/syntaxes/` states the paths it runs over, so the rule
    // Needs no options and no override
    // @TODO: https://github.com/oxc-project/oxc/issues/2180 — enable `typescript/naming-convention` once oxlint ships
    // It: variables of a primitive or array type in camelCase, PascalCase or UPPER_CASE, with a leading underscore
    // Allowed
    "selector-ban/no-restricted-syntax": "error",
    "sequential-loops/no-async-self-call": "error",
    "sequential-loops/no-await-in-loop": "error",
    "sequential-loops/require-loop-shape": "error",
    "setup-scope/no-detached-mutation": "error",
    "sort-imports": "off",
    "sort-keys": "off",
    "sorting/sort-array-includes": "error",
    "sorting/sort-classes": "error",
    "sorting/sort-enums": "error",
    "sorting/sort-export-attributes": "error",
    "sorting/sort-exports": "error",
    "sorting/sort-heritage-clauses": "error",
    "sorting/sort-import-attributes": "error",
    "sorting/sort-interfaces": "error",
    "sorting/sort-intersection-types": "error",
    "sorting/sort-jsx-props": "error",
    "sorting/sort-maps": "error",
    "sorting/sort-modules": "error",
    "sorting/sort-named-exports": "error",
    "sorting/sort-named-imports": "error",
    "sorting/sort-object-types": "error",
    "sorting/sort-objects": "error",
    "sorting/sort-sets": "error",
    "sorting/sort-switch-case": "error",
    "sorting/sort-union-types": "error",
    "sorting/sort-variable-declarations": "error",
    "template-ref/require-ref-name": "error",
    "trpc-procedure/no-empty-input": "error",
    "typescript/ban-types": "off",
    "typescript/consistent-type-imports": [
      "error",
      { disallowTypeAnnotations: false, fixStyle: "separate-type-imports" },
    ],
    "typescript/explicit-function-return-type": "off",
    "typescript/explicit-member-accessibility": ["error", { accessibility: "no-public" }],
    "typescript/explicit-module-boundary-types": "off",
    "typescript/no-dynamic-delete": "off",
    "typescript/no-empty-interface": "off",
    "typescript/no-empty-object-type": ["error", { allowInterfaces: "with-single-extends" }],
    // The stock rule reports the annotations `isolatedDeclarations` asks for, so `annotations/no-inferrable-types` runs
    // In its place
    "typescript/no-inferrable-types": "off",
    "typescript/no-invalid-void-type": "off",
    "typescript/no-redundant-type-constituents": "off",
    "typescript/no-restricted-types": [
      "error",
      {
        types: {
          Omit: "Use `Except` from `type-fest` instead of `Omit` — `Except` errors when a key is absent from the source type, catching the typos `Omit` silently ignores.",
        },
      },
    ],
    "typescript/no-unsafe-argument": "off",
    "typescript/no-unsafe-assignment": "off",
    "typescript/no-unsafe-call": "off",
    // A class of our own is built by its constructor, never an object literal of its shape, so its defaults are set
    "typescript/no-unsafe-class-instance-assignment": "error",
    // The repository declares no `enum` (`erasableSyntaxOnly` refuses one), so this rule only asks the checker for
    // Types it can never report on, and it is the costliest rule of the type-aware pass
    "typescript/no-unsafe-enum-assignment": "off",
    "typescript/no-unsafe-enum-comparison": "off",
    "typescript/no-unsafe-member-access": "off",
    "typescript/no-unsafe-return": "off",
    "typescript/prefer-nullish-coalescing": "off",
    "typescript/prefer-optional-chain": "error",
    "typescript/prefer-readonly-parameter-types": "off",
    // Type-aware copy of `unicorn/prefer-string-starts-ends-with`: the same sites, so only the syntactic rule runs
    "typescript/prefer-string-starts-ends-with": "off",
    "typescript/promise-function-async": "off",
    "typescript/restrict-plus-operands": "off",
    "typescript/strict-boolean-expressions": "off",
    "typescript/switch-exhaustiveness-check": ["error", { considerDefaultExhaustiveForUnions: true }],
    "typescript/unbound-method": "off",
    "unicorn/filename-case": "off",
    "unicorn/import-style": "off",
    "unicorn/max-nested-calls": "off",
    "unicorn/no-array-reduce": "off",
    "unicorn/no-array-reverse": ["error", { allowExpressionStatement: false }],
    "unicorn/no-array-sort": ["error", { allowExpressionStatement: false }],
    "unicorn/no-await-expression-member": "off",
    // The core `no-negated-condition` reports the same sites, so this copy is off
    "unicorn/no-negated-condition": "off",
    "unicorn/no-nested-ternary": "off",
    "unicorn/no-null": "off",
    "unicorn/no-object-as-default-parameter": "off",
    "unicorn/no-process-exit": "off",
    "unicorn/no-useless-undefined": "off",
    "unicorn/number-literal-case": "off",
    "unicorn/numeric-separators-style": ["error", { onlyIfContainsSeparator: true }],
    "unicorn/prefer-add-event-listener": "off",
    "unicorn/prefer-event-target": "off",
    "unicorn/prefer-export-from": "off",
    "unicorn/prefer-global-this": "off",
    "unicorn/prefer-query-selector": "off",
    "unicorn/prefer-ternary": "off",
    // Its message is the same for a worker's call as for a window's, and it reads only the argument count, so
    // `post-message/require-window-target-origin` runs in its place
    "unicorn/require-post-message-target-origin": "off",
    "unicorn/switch-case-braces": "off",
    "value-set-map/no-literal-map-key": "error",
    "vitest/consistent-test-it": ["error", { fn: "test" }],
    "vitest/max-expects": "off",
    "vitest/no-conditional-in-test": "off",
    "vitest/no-hooks": "off",
    "vitest/no-importing-vitest-globals": "off",
    "vitest/no-interpolation-in-snapshots": "off",
    "vitest/no-large-snapshots": "off",
    "vitest/no-restricted-matchers": [
      "error",
      {
        "rejects.toBeInstanceOf":
          "Assert a rejection with `.rejects.toThrowErrorMatchingInlineSnapshot()` — it captures the exact message. See the testing skill.",
        "rejects.toThrow":
          "Assert a rejection with `.rejects.toThrowErrorMatchingInlineSnapshot()` — it captures the exact message. See the testing skill.",
        "rejects.toThrowError":
          "Assert a rejection with `.rejects.toThrowErrorMatchingInlineSnapshot()` — it captures the exact message. See the testing skill.",
        toBeInstanceOf:
          "Assert the whole value with `toStrictEqual`, which checks the class too — `toBeInstanceOf` passes whatever the fields hold. See the testing skill.",
        toMatchObject:
          "Use `toStrictEqual` — `toMatchObject` passes while the fields it does not name drift. See the testing skill.",
        toMatchSnapshot:
          "Assert the value with `toStrictEqual` or an inline snapshot, or keep a shipped output beside its code with `toMatchFileSnapshot` — a `__snapshots__` file is one nobody reads. See the testing skill.",
        toThrow:
          "Assert a throw with `toThrowErrorMatchingInlineSnapshot()` — it captures the exact message. See the testing skill.",
        toThrowError:
          "Assert a throw with `toThrowErrorMatchingInlineSnapshot()` — it captures the exact message. See the testing skill.",
        toThrowErrorMatchingSnapshot:
          "Assert a throw with `toThrowErrorMatchingInlineSnapshot()` — the message belongs at the call site, not in a `__snapshots__` file. See the testing skill.",
      },
    ],
    "vitest/prefer-called-once": "off",
    "vitest/prefer-describe-function-title": "off",
    "vitest/prefer-to-be-falsy": "off",
    "vitest/prefer-to-be-truthy": "off",
    "vitest/require-hook": "off",
    "vitest/require-test-timeout": "off",
    "vitest/require-top-level-describe": "off",
    "vitest/valid-title": ["error", { ignoreTypeOfDescribeName: true, ignoreTypeOfTestName: true }],
    "vitest/warn-todo": "off",
    "vue/define-props-destructuring": "off",
    "vue/max-props": "off",
    "vue/require-default-prop": "off",
  },
});

export default oxlintConfiguration;
