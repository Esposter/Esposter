# Dependencies

Every catalog entry, each with its verdict: kept, replaced by the platform or by something already installed, absorbed into our own code, or removed. The rubric and the score behind a verdict are `openspec/specs/architecture/dependency-admission/design.md`, and `pnpm ai:dependencies:score` scores every entry out of 100. The catalog derives the rows (`scripts/src/services/sweeps/ledgerCoverage/LedgerUnitsMap.ts`), so a new dependency opens here at `—` until it is judged. A Keep row is swept once judged. Any other row is swept by the commit that carries out its verdict, which also deletes the catalog entry and its row.

| Unit | Verdict | Reason |
| --- | --- | --- |
| `@arethetypeswrong/core` | Keep — tooling | tsdown's types check on every published package |
| `@better-auth/api-key` | Keep — security | authentication, on the stop list |
| `@better-auth/drizzle-adapter` | Keep — security | authentication, on the stop list |
| `@cloudflare/realtimekit` | Keep — SDK | RealtimeKit's client SDK the call store drives; its surface follows the service |
| `@cloudflare/realtimekit-virtual-background` | Keep — engine | RealtimeKit's TFLite segmentation and blur, a model-driven pipeline the camera track runs through |
| `@cloudflare/workers-types` | Replace — undecided | `wrangler types` writes these runtime types, but nine source files and the apps' tsconfig types import this package, and miniflare's types import it as a peer (the `packageExtensions` entry in `pnpm-workspace.yaml`), so the swap needs a call |
| `@codemirror/lang-vue` | Keep — engine | the Vue language mode the code editor loads lazily |
| `@codemirror/language` | Keep — engine | the code editor engine, on the stop list for accessibility |
| `@codemirror/language-data` | Keep — engine | the registry of language grammars the code editor loads on demand |
| `@codemirror/state` | Keep — engine | the code editor engine, on the stop list for accessibility |
| `@dxup/nuxt` | Keep — tooling | a TypeScript language-service plugin |
| `@dxup/unimport` | Keep — tooling | a TypeScript language-service plugin |
| `@fission-ai/openspec` | Keep — tooling | validates and archives the repository's specifications |
| `@fontsource/signika` | Keep — data | the Signika font files the app loads and the parity page imports; they track the font's releases |
| `@hpcc-js/wasm-graphviz` | Keep — engine | Graphviz layout for the dependency graph |
| `@huggingface/tokenizers` | Keep — engine | the prompt tokenizer for the image studio's text encoder: the model's merge rules and vocabulary, which its weights fix |
| `@huggingface/transformers` | Keep — engine | model inference |
| `@iconify-json/lucide` | Keep — data | an icon set UnoCSS reads |
| `@iconify-json/mdi` | Keep — data | an icon set UnoCSS reads by class name; it tracks the set's releases, so a copy would drift |
| `@iconify-json/pixelarticons` | Keep — data | an icon set UnoCSS reads by class name; it tracks the set's releases, so a copy would drift |
| `@jsonforms/core` | Keep — engine | the form engine under the schema form, which draws its own fields in place of the Vue bindings |
| `@kjanat/actionlint` | Keep — tooling | workflow lint |
| `@lerna-lite/cli` | Keep — tooling | fixed-mode versioning and publishing, which pnpm does not do |
| `@lerna-lite/publish` | Keep — tooling | fixed-mode versioning and publishing, which pnpm does not do |
| `@lezer/highlight` | Keep — engine | the highlight tags the code viewer's theme maps, the engine's own vocabulary |
| `@modelcontextprotocol/sdk` | Keep — spec | the MCP protocol |
| `@nuxt/fonts` | Keep — framework | the framework's own module |
| `@nuxt/image` | Keep — framework | the framework's own module |
| `@nuxt/kit` | Keep — framework | the framework's own module |
| `@nuxt/nitro-server` | Keep — framework | the framework's own module |
| `@nuxt/schema` | Keep — framework | the framework's own module |
| `@nuxt/scripts` | Keep — framework | the framework's own module |
| `@nuxt/test-utils` | Keep — tooling | the app's test environment |
| `@nuxtjs/seo` | Keep — framework | the framework's SEO module |
| `@oxlint/plugins` | Keep — tooling | the repo's own oxlint rules load through it |
| `@pinia/nuxt` | Keep — framework | the store's Nuxt module |
| `@pulumi/cloudflare` | Keep — SDK | the Cloudflare provider apps/infra declares every resource with; its surface follows Cloudflare's API |
| `@pulumi/github` | Keep — SDK | the infrastructure SDK |
| `@pulumi/pulumi` | Keep — SDK | the infrastructure SDK |
| `@standard-schema/spec` | Keep — types | the Standard Schema interface |
| `@tiptap/core` | Keep — engine | the rich-text editor engine, on the stop list for accessibility |
| `@tiptap/extension-code-block-lowlight` | Keep — engine | the rich-text editor engine, on the stop list for accessibility |
| `@tiptap/extension-file-handler` | Keep — engine | the rich-text editor engine, on the stop list for accessibility |
| `@tiptap/extension-image` | Keep — engine | the rich-text editor engine, on the stop list for accessibility |
| `@tiptap/extension-list` | Keep — engine | the rich-text editor engine, on the stop list for accessibility |
| `@tiptap/extension-mention` | Keep — engine | the rich-text editor engine, on the stop list for accessibility |
| `@tiptap/extension-table` | Keep — engine | the rich-text editor engine, on the stop list for accessibility |
| `@tiptap/extensions` | Keep — engine | the rich-text editor engine, on the stop list for accessibility |
| `@tiptap/html` | Keep — engine | the rich-text editor engine, on the stop list for accessibility |
| `@tiptap/pm` | Keep — engine | the rich-text editor engine, on the stop list for accessibility |
| `@tiptap/starter-kit` | Keep — engine | the rich-text editor engine, on the stop list for accessibility |
| `@tiptap/static-renderer` | Keep — engine | the editor's schema rendered to HTML with no DOM, the one render a Worker can run |
| `@tiptap/suggestion` | Keep — engine | the rich-text editor engine, on the stop list for accessibility |
| `@tiptap/vue-3` | Keep — engine | the rich-text editor engine, on the stop list for accessibility |
| `@trpc/client` | Keep — framework | the API layer |
| `@trpc/server` | Keep — framework | the API layer |
| `@tsdown/css` | Keep — tooling | tsdown's CSS handling |
| `@tsrs/win32-x64` | Keep — tooling | the Windows build of `tsrs`, which the editor's TypeScript 7 extension starts as `tsgo.exe` and which stays at `tsrs`'s version |
| `@types/esquery` | Keep — types | declarations for `esquery` |
| `@types/mjml` | Keep — types | declarations for `mjml` |
| `@types/node` | Keep — types | declarations for `node` |
| `@types/three` | Keep — types | declarations for `three` |
| `@types/web-push` | Keep — types | declarations for `web-push` |
| `@typesafe-ai/sdk` | Keep — SDK | the typed-decision client behind the scripts' Jev and triage tools; the persona pins its own copy |
| `@unocss/nuxt` | Keep — framework | the styling engine's integration |
| `@unplugin-pwa/core` | Keep — framework | the PWA engine's options and context, under `unplugin-pwa-nuxt` |
| `@unplugin-pwa/vite` | Keep — framework | the PWA engine's Vite plugins, under `unplugin-pwa-nuxt` |
| `@vite-pwa/workbox-build` | Keep — framework | the engine's Workbox build, which `unplugin-pwa-nuxt` names for its option types |
| `@vite-pwa/workbox-swkit` | Keep — framework | the service worker's precache and navigation route, as the engine's runtime subpaths |
| `@vite-pwa/workbox-window` | Keep — framework | the window half of the engine's register code, which the app installs itself since Vite resolves the virtual module from its root |
| `@vitest/browser` | Keep — tooling | pinned for vite-plus's own vitest |
| `@vitest/browser-playwright` | Keep — tooling | the browser provider our browser-mode config imports, at the version vite-plus's peer names |
| `@vitest/browser-preview` | Keep — tooling | pinned for vite-plus's own vitest |
| `@vitest/coverage-v8` | Keep — tooling | the coverage provider the root's coverage script runs |
| `@vitest/mocker` | Keep — tooling | pinned for vite-plus's own vitest |
| `@vitest/pretty-format` | Keep — tooling | pinned for vite-plus's own vitest |
| `@vitest/snapshot` | Keep — tooling | pinned for vite-plus's own vitest |
| `@vitest/spy` | Keep — tooling | pinned for vite-plus's own vitest |
| `@vitest/utils` | Keep — tooling | pinned for vite-plus's own vitest |
| `@vizejs/native` | Keep — tooling | the Vue file parser the scripts read script blocks through, which `vize` does not re-export |
| `@vizejs/nuxt` | Keep — tooling | the app's Vue components, compiled in native batches through the Nuxt module the vize-compiler design owns |
| `@vizejs/unplugin` | Keep — tooling | Vue SFCs in the packages' builds, through its rolldown entry, which tsdown runs |
| `@vizejs/vite-plugin` | Keep — tooling | Vue SFCs in the packages' Vitest runs, through its Vite entry, which the unplugin package lacks |
| `@vue/compiler-core` | Keep — framework | Vue's compiler, read by the app's tooling |
| `@vue/test-utils` | Keep — tooling | component tests |
| `@vue/server-renderer` | Keep — framework | The compiled output of an SFC imports it in a published component package, so its manifest names it though no source does |
| `@vuetify/v0` | Keep — framework | the UI library's headless base, on the stop list for accessibility |
| `@vueuse/core` | Keep — framework | the composable library |
| `@vueuse/nuxt` | Keep — framework | auto-imports the composables |
| `@vueuse/router` | Keep — framework | route-query composables, auto-imported |
| `apexcharts` | Keep — engine | the chart engine, in a chunk of its own that only the routes drawing a chart load |
| `better-auth` | Keep — security | authentication, on the stop list |
| `citty` | Keep — tooling | the CLI framework every command uses |
| `codemirror` | Keep — engine | the code editor's base setup |
| `crossws` | Keep — framework | the server's WebSocket layer |
| `defu` | Keep — framework | the unjs deep-default merge the framework is built on; the chart resolvers merge with it |
| `drizzle-kit` | Keep — framework | migrations |
| `drizzle-orm` | Keep — framework | the ORM |
| `emojilib` | Keep — data | emoji keywords, tracking Unicode |
| `esquery` | Keep — tooling | the selector grammar the oxlint selector-ban check parses its selectors with, which the lint tooling delegates rather than rebuilds |
| `fake-indexeddb` | Keep — tooling | IndexedDB in the test environment |
| `fflate` | Keep — spec | the zip format `CompressionStream` does not write: a DEFLATE codec, kept as an engine is |
| `h3` | Keep — framework | the server framework nitro is built on; the security module augments its route-rule types |
| `happy-dom` | Keep — tooling | the DOM test environment |
| `imagetracerjs` | Keep — engine | raster tracing for the glyph pipeline |
| `jscpd` | Keep — tooling | the duplicate-code finder |
| `jsonc-parser` | Keep — spec | the JSONC reader for a Worker's wrangler config, read the way wrangler reads it, a file-format codec kept as fflate is |
| `knip` | Keep — tooling | unused files, exports and dependencies |
| `link-preview-js` | Keep — security | the SSRF guard it applies by default, which the repo keeps by passing no resolver, a security-shaped feed the stop list keeps |
| `linkifyjs` | Keep — data | URL detection over the TLD list |
| `lowlight` | Keep — engine | required by the tiptap code-block extension |
| `marked` | Keep — engine | the client's markdown parser |
| `mime-db` | Keep — data | the IANA-derived dataset our `@esposter/shared` lookup reads, which changes without us |
| `miniflare` | Keep — tooling | the local Workers runtime the tests run mock D1, R2 and Queues on, at the build wrangler pins |
| `minisearch` | Keep — engine | the search index |
| `mjml` | Keep — engine | the MJML compiler, which the email editor's server and mjml-blocks' tests run under strict validation |
| `module-replacements` | Keep — data | the community's replacement catalogue the dependency ban reads, which changes without us |
| `mjml-preset-core` | Keep — data | MJML's component set and nesting map, which mjml-blocks' tables and slots are held equal to |
| `msw` | Keep — tooling | request mocking |
| `neverthrow` | Keep — framework | the `Result` the error-handling convention is built on |
| `nitro` | Keep — framework | the server framework |
| `node-html-parser` | Keep — engine | HTML parsing with CSS selectors in the app, the server and the functions; parse5 has none |
| `nuxt` | Keep — framework | the framework |
| `ohash` | Keep — framework | the unjs hashing the framework is built on |
| `onnxruntime-common` | Keep — engine | the inference interface pitch transcription takes as its peer, which Transformers.js already installs |
| `onnxruntime-web` | Keep — engine | the browser ONNX Runtime the image studio's worker runs its denoiser on, through its WebGPU build |
| `onnxruntime-node` | Keep — engine | the Node runtime that runs pitch transcription's model and the Genshin music fit |
| `oxc-parser` | Keep — tooling | Nuxt's optional peers resolve to one forced copy until Nuxt pins the parser itself |
| `oxfmt` | Keep — tooling | the formatter |
| `oxlint` | Keep — tooling | the linter |
| `parse5` | Keep — spec | the WHATWG HTML parser the sanitiser is built on, an engine the sanitiser does not write for itself |
| `pdfjs-dist` | Keep — engine | the PDF renderer, on the stop list |
| `phaser` | Keep — engine | the game engine |
| `pinia` | Keep — framework | the store |
| `playwright` | Keep — tooling | browser automation for the visual suites and parity |
| `publint` | Keep — tooling | tsdown's publish check |
| `re2js` | Keep — engine | RE2's linear-time matcher for user patterns in computed columns and survey answers, so no pattern stalls a read |
| `read-excel-file` | Keep — spec | the spreadsheet format |
| `rolldown` | Keep — tooling | the bundler under tsdown and Vite |
| `rollup-plugin-visualizer` | Keep — tooling | the analyzer `nuxt analyze` reads the client bundle through |
| `rou3` | Keep — framework | h3's own router, the unjs base nuxt-security-module reuses |
| `sharp` | Keep — engine | image processing |
| `superjson` | Keep — spec | tRPC's wire transformer |
| `temporal-polyfill` | Keep — hold | until every target ships `Temporal` |
| `three` | Keep — engine | the 3D engine |
| `three-mesh-bvh` | Keep — engine | the landmark collider's bounding volume hierarchy |
| `tinybench` | Keep — tooling | the bench runner under Vitest's benchmark mode, driven directly by the smoke provider in `@esposter/shared-node` |
| `tsdown` | Keep — tooling | the package bundler |
| `tsrs` | Keep — tooling | the type checker the typecheck scripts run, and the backend the type-aware lint runs on |
| `type-fest` | Keep — types | type utilities |
| `unicode-emoji-json` | Keep — data | the emoji list, tracking Unicode |
| `unocss` | Keep — framework | the styling engine |
| `uuid` | Keep — spec | the reference implementation of RFC 9562, the v7 with the monotonic sequence every id sorts on: an id format is a universal standard, kept like a platform primitive until the platform ships a v7; the score's type shims beside it are the Durable Object test casts on the lines that call `v7`, not a seam with uuid |
| `vite` | Keep — tooling | the dev server and bundler |
| `vite-plus` | Keep — tooling | the task runner, lint and format |
| `vitest` | Keep — tooling | the test runner |
| `vitest-browser-vue` | Keep — tooling | browser-mode component tests |
| `vize` | Keep — tooling | the compiler behind both plugins and the Vue content mapper `tsrs` runs over `.vue` files, owned by the build pipeline and monorepo tooling designs |
| `vue` | Keep — framework | the UI framework |
| `vue-router` | Keep — framework | routing |
| `web-push` | Keep — security | push encryption, on the stop list |
| `wrangler` | Keep — tooling | the Workers CLI: dev, deploy and secret upload for the three Workers |
| `write-excel-file` | Keep — spec | the spreadsheet format |
| `yaml` | Keep — spec | the YAML grammar the pnpm workspace file is read through, a file-format codec kept as fflate is |
| `zod` | Keep — framework | the schema library |
