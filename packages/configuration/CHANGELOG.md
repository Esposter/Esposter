# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

# [4.27.0](https://github.com/Esposter/Esposter/compare/v4.26.0...v4.27.0) (2026-12-31)

**Note:** Version bump only for package @esposter/configuration

# [4.26.0](https://github.com/Esposter/Esposter/compare/v4.25.0...v4.26.0) (2026-12-27)

**Note:** Version bump only for package @esposter/configuration

# [4.25.0](https://github.com/Esposter/Esposter/compare/v4.24.2...v4.25.0) (2026-12-26)

**Note:** Version bump only for package @esposter/configuration

## [4.24.2](https://github.com/Esposter/Esposter/compare/v4.24.1...v4.24.2) (2026-12-19)

**Note:** Version bump only for package @esposter/configuration

## [4.24.1](https://github.com/Esposter/Esposter/compare/v4.24.0...v4.24.1) (2026-12-17)

**Note:** Version bump only for package @esposter/configuration

# [4.24.0](https://github.com/Esposter/Esposter/compare/v4.23.0...v4.24.0) (2026-12-16)

**Note:** Version bump only for package @esposter/configuration

# [4.23.0](https://github.com/Esposter/Esposter/compare/v4.22.0...v4.23.0) (2026-12-14)

### Bug Fixes

* **browser:** the browser job checks out its history, and the Linux channel typechecks ([25feda5](https://github.com/Esposter/Esposter/commit/25feda5dea88af6e913a657494cd421f042234c6))
* **configuration:** a *.test.vue component is left out of the component barrel ([48bcd4f](https://github.com/Esposter/Esposter/commit/48bcd4fb2c2913a364bcefc88a85091e1acb825e))
* **configuration:** a node-environment test resolves a sibling through its source export, so the changed-file selection reaches the app and every consumer ([eefb603](https://github.com/Esposter/Esposter/commit/eefb603a97332cb6ffa4e425818b36c616fd3b8f))
* **configuration:** the build passes with its yaml dependency and keeps the package manifest export ([96d58db](https://github.com/Esposter/Esposter/commit/96d58dbda248af209ac01baf9372a663e2e1e2db))
* **configuration:** the Vitest source conditions are one array, and the app's config comments sit beside the code they describe ([916e253](https://github.com/Esposter/Esposter/commit/916e2535f615265f1d30769bb1667cc144449d59))
* **genshin-world:** the red lint and typecheck on ai/queue, the post pipeline host typed as the engine's ([78bb8d2](https://github.com/Esposter/Esposter/commit/78bb8d2b4c65a90110d764b123d106338e4dad62))
* **packages:** the lint errors the explicit imports left are cleared ([381ac0d](https://github.com/Esposter/Esposter/commit/381ac0d543ef35921f1f82935e5a18d5640e50fd))
* the lint errors the whole-repo check reports once CI's earlier lint tasks pass ([7254164](https://github.com/Esposter/Esposter/commit/72541641dd66a8966652f27676f5bd4cbcaf8b87))

# [4.22.0](https://github.com/Esposter/Esposter/compare/v4.21.0...v4.22.0) (2026-12-05)

**Note:** Version bump only for package @esposter/configuration

# [4.21.0](https://github.com/Esposter/Esposter/compare/v4.20.0...v4.21.0) (2026-12-03)

**Note:** Version bump only for package @esposter/configuration

# [4.20.0](https://github.com/Esposter/Esposter/compare/v4.19.0...v4.20.0) (2026-12-02)

### Bug Fixes

* **build:** every package warning fails the build, and the tsrs notice is the one it suppresses ([e064e41](https://github.com/Esposter/Esposter/commit/e064e41c4378afc6ffab94202353cb6076ebccfb))
* **configuration,db-mock,realtime:** the new helpers declare their return types and the comments open on capitals ([280ea98](https://github.com/Esposter/Esposter/commit/280ea98766b8ee04f83b8cc29e72c963d9b92950))
* **configuration:** the auto-import declarations are lint clean, so oxlint reads them ([59627eb](https://github.com/Esposter/Esposter/commit/59627eb5ac7e3d28233aaf2eb1c9ba0cc4d6de15))
* **configuration:** the constants subpath is raw TypeScript, so a stale build cannot break the root config ([fcd8d77](https://github.com/Esposter/Esposter/commit/fcd8d771e5e12b8083cad1114484c3785337bb6f))
* **configuration:** the declarations writer's comments say what oxlint and tsrs read, and a test holds the ignored names out ([f6bdebe](https://github.com/Esposter/Esposter/commit/f6bdebe731a482a058c50ccca9517775f920a1ec))
* **configuration:** the services share one auto-import option set and one temporary-directory fixture, and their comments hold each claim once ([bd290f8](https://github.com/Esposter/Esposter/commit/bd290f8c5fb4174196869b30ba1f87d714058a07))
* **db-mock:** a failed template removal logs as an error, and each mock definition has one home ([72e0574](https://github.com/Esposter/Esposter/commit/72e05742b1f7e77708d04423c8851ea478805f58))
* **lint:** the lockfile comment opens its continuation on a capital, the invite store returns its members sorted, and the Vize marker fits the print width ([53a17f1](https://github.com/Esposter/Esposter/commit/53a17f1e73c943bd5bb084199286516ba671b217))
* **test:** drain shared work before teardown ([fd2b563](https://github.com/Esposter/Esposter/commit/fd2b5635145cc7f66f8c5e690b1fbc72786a5246))
* **test:** expose db-mock setup subpath use ([e1cc91a](https://github.com/Esposter/Esposter/commit/e1cc91a5d3694f652bc27df97fe815d4e6021265))

# [4.19.0](https://github.com/Esposter/Esposter/compare/v4.18.0...v4.19.0) (2026-11-27)

**Note:** Version bump only for package @esposter/configuration

# [4.18.0](https://github.com/Esposter/Esposter/compare/v4.17.0...v4.18.0) (2026-11-27)

### Bug Fixes

* **configuration:** the auto-import declarations are written to Vite's root, not the working directory ([aa86078](https://github.com/Esposter/Esposter/commit/aa860784b54ca18816b67bf962d793c2d5183aad))
* **sweeps:** the stale-name scan skips generated files again, not every component ([7a1f65c](https://github.com/Esposter/Esposter/commit/7a1f65c9ad93716662891f05699ed9289444b7b1))

### Features

* **configuration:** the Vue packages type-check their templates strictly ([8083805](https://github.com/Esposter/Esposter/commit/8083805b6565fbcbe6d28b41926c9b74306db32e))
* **format:** vize fmt formats the components and oxfmt the rest ([355750f](https://github.com/Esposter/Esposter/commit/355750fbd2d35e6fc91d631bb1e90ff9a3f62d39)), closes [vize#13682](https://github.com/vize/issues/13682) [vize#13701](https://github.com/vize/issues/13701) [vize#13679](https://github.com/vize/issues/13679) [vize#13666](https://github.com/vize/issues/13666) [vize#13714](https://github.com/vize/issues/13714)
* **typecheck:** the Vue packages and the app run every template check that can fire here ([5bca6c7](https://github.com/Esposter/Esposter/commit/5bca6c7562a055e6e8c06e1aa581bac703480703))
* **typecheck:** the Vue packages declare the data-* attributes they pass to a root ([fe51edf](https://github.com/Esposter/Esposter/commit/fe51edf24aa41f9efc5fd4d233588e0c0789f710)), closes [vize#13721](https://github.com/vize/issues/13721)

### Performance Improvements

* **configuration:** the vize content mapper skips Options API binding resolution ([553a383](https://github.com/Esposter/Esposter/commit/553a383586ee6c6ce19a2941d9f78ee5d7d5508a))

# [4.17.0](https://github.com/Esposter/Esposter/compare/v4.16.0...v4.17.0) (2026-11-25)

### Bug Fixes

* **build:** a workspace sibling a devDependency inlines is written under vendor, so no dist carries the checkout's path ([e13c6dd](https://github.com/Esposter/Esposter/commit/e13c6dd595d423e5932c57be7c46258e468d913f))
* **build:** no built package inlines a workspace sibling, so the factory writes no sibling's output under vendor ([dce4ea3](https://github.com/Esposter/Esposter/commit/dce4ea33906f52d00e7494a5e86aa58dcc8209f2))
* **ci:** a shard records each file's whole time, imports included, so the split stops piling import-only files onto one shard ([eee11f2](https://github.com/Esposter/Esposter/commit/eee11f268b712327e65db136c67aba809ea479e1))
* **comments:** the comments name the code that now exists, or an example the scan can judge ([3a51a39](https://github.com/Esposter/Esposter/commit/3a51a3970ca57533ed3abf9f2688675413e94788))
* **configuration:** the rewrapped comments state each sentence whole ([488a02b](https://github.com/Esposter/Esposter/commit/488a02b5ca5b60f8c002402ec73a23a0c6b53c80))
* **configuration:** the shard split orders files by path and then project, so it is one split whatever order they arrive in ([79e09e1](https://github.com/Esposter/Esposter/commit/79e09e16c92925122007937e9d8606490cd7efb2))
* **configuration:** the test timings schema carries its type annotation, as isolatedDeclarations requires of an export ([ba2b3bd](https://github.com/Esposter/Esposter/commit/ba2b3bda4e409b7cb83ce105d22c8d629be74225))
* **configuration:** the test timings type reads an absent files record as the schema does ([1c15468](https://github.com/Esposter/Esposter/commit/1c1546834269ed1e5caf4a11f6df72601086656c))
* **configuration:** the Vue packages' auto-import declarations carry no lint directive, since the configuration writes them through unimport ([7a269fe](https://github.com/Esposter/Esposter/commit/7a269fe339e911252651bd6d8d7d08c28cd4dd27))
* **lint:** clear the oxlint and ESLint findings in the vize suites and the click-outside test ([cdf44d9](https://github.com/Esposter/Esposter/commit/cdf44d93a084d42bd047b115f3ae010f1e1ad8b6))
* **lint:** the autofixable findings of the first ESLint-free lint run, and the app scripts page loses its ESLint rows ([d9f469a](https://github.com/Esposter/Esposter/commit/d9f469acd304c7383613dbb5bf225d327173ace4))
* **lint:** the files the queue changed since the re-sort follow the collation, and the last ESLint list goes ([c39441c](https://github.com/Esposter/Esposter/commit/c39441cc61778a999681f32282f1fb3fd22f66ac))
* **lint:** the flagged keys, switch cases and comment openers are in the order and case the rules read ([3b4e1bd](https://github.com/Esposter/Esposter/commit/3b4e1bd38430ba1f2575414996e940fed933edb5))
* **scripts:** a fresh worktree carries every package's barrels, written before its install ([edc6d20](https://github.com/Esposter/Esposter/commit/edc6d2084b80c3ca1c2e4ebbf21ba89107be6e33))
* **testing:** a test's timeout is a named constant, since a literal in the timeout slot is now refused by the lint ([a055b44](https://github.com/Esposter/Esposter/commit/a055b449abada5f8cf5f3a721e2923900fbff6d8))

### Features

* **ci:** the coverage shards split their files by the durations the last run recorded ([207e42e](https://github.com/Esposter/Esposter/commit/207e42ed1e6608cf1004fbcd38316b4070cdf505))
* **configuration:** a blank test on raw text is a lint error, and checkIsBlankText is its trimmed form ([40a5919](https://github.com/Esposter/Esposter/commit/40a59198f2f8e2f7044d4db3186c321a4e57718b))
* **format:** oxfmt sorts the imports in place of perfectionist/sort-imports ([930432e](https://github.com/Esposter/Esposter/commit/930432e2f1890f107407c3e0327d05d6a0ff6f3d))
* **lint:** the UnoCSS blocklist is a vize ban, the Nuxt and link-checker rules go, and the JSON checks are workspace tests ([ea0443c](https://github.com/Esposter/Esposter/commit/ea0443cf39fd1c7fd436c817d9f01a4b785109e3))
* **lint:** the util package ban is a selector-ban list, no-useless-assignment runs in oxlint, and vize lint takes its default ([93b5f25](https://github.com/Esposter/Esposter/commit/93b5f251e053ae8f9849fbafa4da4b5e9fc5b888))
* **lint:** the vize-blocked template rules and the .vue type-import check leave ESLint ([c1a1976](https://github.com/Esposter/Esposter/commit/c1a1976dc500d687cdd93f9950e936fc278815f2))
* **lint:** vize bans undefined attributes in the scoped-style packages, and a workspace test holds template directive reasons ([f074f4c](https://github.com/Esposter/Esposter/commit/f074f4c8d6ce273454eb7519a3dc98c9097e6329))
* **lint:** vize lints every component's template as a leaf of the root lint, starting with vue/require-v-for-key ([5faaaa4](https://github.com/Esposter/Esposter/commit/5faaaa42428ecf734474e06b8c169818b1b036b1))
* **lint:** vize runs every Vue template and accessibility rule, and ESLint keeps only the ones vize cannot yet ([a9c29e7](https://github.com/Esposter/Esposter/commit/a9c29e76679c5575eddd7e8aaad57e91f763b26b))
* **oxlint:** comments/no-over-width-comment reports a comment line past the print width ([a07b61f](https://github.com/Esposter/Esposter/commit/a07b61f37ec1479e75990ac64fd451f0dc95b87d))
* **oxlint:** the selector-ban lists move to TypeScript, each scoped to its own paths and discovered by the plugin ([d5054e3](https://github.com/Esposter/Esposter/commit/d5054e30e21912f7341c1ce25b50578c51d372e8))

# [4.16.0](https://github.com/Esposter/Esposter/compare/v4.15.0...v4.16.0) (2026-11-22)

### Features

* **bench:** a CI bench run executes every bench once through a smoke provider and writes no report ([6154630](https://github.com/Esposter/Esposter/commit/615463083f0f270c612e7074cbb777bb6461ab66))

### Performance Improvements

* **shared:** a text's UTF-8 byte length is counted by getUtf8ByteLength, and lint bans encoding only to count ([3f0f7a3](https://github.com/Esposter/Esposter/commit/3f0f7a3f958d4db681bd7571614ecae497dfc2ca))

# [4.15.0](https://github.com/Esposter/Esposter/compare/v4.14.0...v4.15.0) (2026-11-22)

### Bug Fixes

* **configuration:** the generator's subpath is a customExports arm, so the build keeps it in the manifest ([184bdfa](https://github.com/Esposter/Esposter/commit/184bdfad4fdd65e48aa30f728c6daaf50ef5443a))
* **configuration:** the overload ban exempts only a declare module's ambient overloads, not every namespace's ([13d9210](https://github.com/Esposter/Esposter/commit/13d92108d6de1ff2169240cb1429f80afd5cde5e))
* **lint:** the thirteen errors of the CI lint red are fixed at their causes, with no directive ([9d58889](https://github.com/Esposter/Esposter/commit/9d588890d12a8b774e520278d47e35d5f200f842))
* **scripts:** the precheck's barrel generator is the checkout's own source, not the built package ([b8230d1](https://github.com/Esposter/Esposter/commit/b8230d185c7d55368c1db6f9f7412f893e2c4d67))

### Features

* **configuration:** an overload is banned outside a declaration file, class methods included ([3a0a846](https://github.com/Esposter/Esposter/commit/3a0a8462e121b64222d8be73b95deaca9beef8a8))
* **lint:** a store read by dot is banned in app .ts too, and a store's own source keeps its nested refs by dot ([a47d55c](https://github.com/Esposter/Esposter/commit/a47d55cf99988662fa4ff2c3f5fbd3ac965b5b7a))
* **overlay:** an optimistic entry that iterates its view or assigns a ref fails lint ([4b5b4ec](https://github.com/Esposter/Esposter/commit/4b5b4ece63771ed04efe2a304713a52a146c6e52))

# [4.14.0](https://github.com/Esposter/Esposter/compare/v4.13.0...v4.14.0) (2026-11-21)

### Bug Fixes

* **build:** a hand-written src/index.ts stays a build cache input, and its rule has one owner ([90caabb](https://github.com/Esposter/Esposter/commit/90caabbfe8c86c5193a5e32e6b45af5888c350d6))
* **configuration:** a subpath's source arm leaves its module out of the root barrel ([90d488f](https://github.com/Esposter/Esposter/commit/90d488fe333e4f7f7728e93f4f10148414716411))
* **configuration:** a test setup file takes the test bans, so the jobs setup's re-imports after mocking lint as the web setup's do ([9690c2b](https://github.com/Esposter/Esposter/commit/9690c2bfb6bdff6eee1775cc468760877f4fa51b))
* **configuration:** an unannotated is*/has* function whose body is a boolean is check* ([4085872](https://github.com/Esposter/Esposter/commit/408587267529ecb6e819acf92ad268d92cba1bc0))
* **configuration:** the Durable Object naming rule also bans getByName, and its comment names the Topic objects' two exceptions ([387b20f](https://github.com/Esposter/Esposter/commit/387b20f8bb4ce749035e8f94aeb3b32d301865dd))
* **configuration:** the package declares the eslint its ESLint configuration imports ([4b79911](https://github.com/Esposter/Esposter/commit/4b7991140d99b63e0b076e8700ccafa18f6b707c))
* **configuration:** vendored files stop naming the machine's pnpm store ([0fefd45](https://github.com/Esposter/Esposter/commit/0fefd45ea947fdb7e8f8fbac22951cf48be27110))

# [4.13.0](https://github.com/Esposter/Esposter/compare/v4.12.0...v4.13.0) (2026-11-19)

### Bug Fixes

* **build:** a Vue package's style.css keeps its rules in module-id order ([4ae7152](https://github.com/Esposter/Esposter/commit/4ae71523ddd67e08bdcfc9e9948029a984ff4c45))
* **scripts:** a new worktree builds every package the scripts commands load, read off the scripts manifest ([6258909](https://github.com/Esposter/Esposter/commit/62589095b25538ef4e8561622437d82fbc80fa8d))

### Features

* **genshin:** the world's entry leaves out the card game, which loads when a duel opens ([e322126](https://github.com/Esposter/Esposter/commit/e322126e5366be00971da396e8720effe3992b23))

### Performance Improvements

* **test:** Miniflare suites fake the clock only, so D1 calls stop stalling on frozen timers ([05c430a](https://github.com/Esposter/Esposter/commit/05c430abde67f2a2bec3251b3617c13eead9035a))

# [4.12.0](https://github.com/Esposter/Esposter/compare/v4.11.0...v4.12.0) (2026-11-16)

### Bug Fixes

* CI's lint and coverage reds on ai/queue ([01bb2f2](https://github.com/Esposter/Esposter/commit/01bb2f25a25bdd9fa4e4ffdfb0ad61a56da09f61))
* **configuration:** the focus rule exempts a Tiptap chain whatever command runs before its focus ([2a5a6ff](https://github.com/Esposter/Esposter/commit/2a5a6ff99cc50fd9902b745e6f56f0b0a777adb9))
* **configuration:** the oxfmt export is declared where tsdown generates the manifest's exports ([b56122f](https://github.com/Esposter/Esposter/commit/b56122fdfef71f518a4ef41a7ba83937a672254e))
* **web:** a note renders to HTML through tiptap's static renderer, which runs in the Worker ([a8a8a09](https://github.com/Esposter/Esposter/commit/a8a8a098524a97f1c782ab629be30746bd3eb534))

### Features

* **configuration:** exact optional property types are on, and a missing key and an undefined one mean the same ([82a62de](https://github.com/Esposter/Esposter/commit/82a62deea47571cfa22dfce1b29edb35fea0fdb9))
* **db-mock:** the test database runs on Miniflare's D1, R2 and Queues ([388a354](https://github.com/Esposter/Esposter/commit/388a35482c7b1c4d9c6a8048fd827f67f86b4701))
* **web:** one route for a control that asks for focus, and a composite field in one state ([35cdc48](https://github.com/Esposter/Esposter/commit/35cdc48797c58996b524ce11a17ed83486f823c3))

# [4.11.0](https://github.com/Esposter/Esposter/compare/v4.10.1...v4.11.0) (2026-11-14)

**Note:** Version bump only for package @esposter/configuration

## [4.10.1](https://github.com/Esposter/Esposter/compare/v4.10.0...v4.10.1) (2026-11-13)

**Note:** Version bump only for package @esposter/configuration

# [4.10.0](https://github.com/Esposter/Esposter/compare/v4.9.0...v4.10.0) (2026-11-12)

### Features

* **post:** a vote moves its like count at once and the count-write-after-settle rule is retired ([1f61db7](https://github.com/Esposter/Esposter/commit/1f61db7e10c23a2423a00bf6fd24728f15e0e670))

# [4.9.0](https://github.com/Esposter/Esposter/compare/v4.8.0...v4.9.0) (2026-11-11)

### Bug Fixes

* review findings: a z.uuid call is a lint error, and the id validation design records the block editor's strict ids and the column override ([c4c6823](https://github.com/Esposter/Esposter/commit/c4c6823dd92718c3d211de5a6204d83d06203878))
* review findings: private manifests carry no keywords and a test says so, the keyword lists drop a term the package does not use and gain h3 and one table-storage spelling, the homepage link has one source, and the skill keeps only the judgement the test cannot hold ([4dc8ba8](https://github.com/Esposter/Esposter/commit/4dc8ba82615a6ae39596866b4075a88e48039628))

# [4.8.0](https://github.com/Esposter/Esposter/compare/v4.7.0...v4.8.0) (2026-11-10)

**Note:** Version bump only for package @esposter/configuration

# [4.7.0](https://github.com/Esposter/Esposter/compare/v4.6.0...v4.7.0) (2026-11-08)

### Bug Fixes

* **ci:** a vendored package's folder is named by its version, so the declarations and the size record are the same on Windows and Linux ([304ce2c](https://github.com/Esposter/Esposter/commit/304ce2cb590886cc1a741967a59415eafbd9588b))
* **ci:** the lint findings and the three reds of a queue tip that carried a new parity variant ([43a45e1](https://github.com/Esposter/Esposter/commit/43a45e1f176d993e100eaf5c678b1a60491f6351))
* **ci:** the two lint findings the previous fix left, a named capture group and a stamp walk that awaits only promises ([1d08064](https://github.com/Esposter/Esposter/commit/1d080649f1c771c6a9250846c891cbf2ed3488a0))
* **ci:** vendored files carry no hidden folder and a Vue package's modules import no stylesheet ([e747b8a](https://github.com/Esposter/Esposter/commit/e747b8a66187c18dde33947858d2c799caa41c3f))

### Features

* **configuration:** a screen with a second approved image fails its resolve, naming the screen ([ba5a956](https://github.com/Esposter/Esposter/commit/ba5a95622dafad8984a13c1b4452ff914deeba95))
* **configuration:** packages build one file per module so a bundler loads only what an import reaches ([70581ec](https://github.com/Esposter/Esposter/commit/70581ec25ab5b4912841d2e7c7e0210e288a9670))

# [4.6.0](https://github.com/Esposter/Esposter/compare/v4.5.0...v4.6.0) (2026-11-07)

**Note:** Version bump only for package @esposter/configuration

# [4.5.0](https://github.com/Esposter/Esposter/compare/v4.4.0...v4.5.0) (2026-11-05)

### Bug Fixes

* **configuration:** the zod namespace rule refuses z under another name ([27a6c83](https://github.com/Esposter/Esposter/commit/27a6c83831527413edee8e1974a923398139be85))
* **vue:** every component's macros stand at the top of its script in the skill's order, which a lint rule now holds ([2d3b35b](https://github.com/Esposter/Esposter/commit/2d3b35b36269be715e8305e3a0a1e749f3d8a2d3))

### Features

* **lint:** an unpaired min(0) or min(1) and a nonempty() on a Zod schema are lint errors ([f094e7d](https://github.com/Esposter/Esposter/commit/f094e7d32bdaae572c0ad1904206e857a71228dc))

# [4.4.0](https://github.com/Esposter/Esposter/compare/v4.3.3...v4.4.0) (2026-10-30)

### Bug Fixes

* **ci:** the unused entity-metadata helper is deleted, and configuration declares the vue types its shim imports ([61204a1](https://github.com/Esposter/Esposter/commit/61204a12ba6df5f57911ac7387e9c24840800252))
* **configuration:** the browser suites launch Edge without GPU rasterization, so an update's captures repeat ([d165178](https://github.com/Esposter/Esposter/commit/d165178ddda65667c447b57f1abf23e03dbdc708))
* **configuration:** the count-delta lint rule covers a role's count again and names the design doc ([4716e25](https://github.com/Esposter/Esposter/commit/4716e25a537e604e6336d91afd9c2398ca8fb435))
* **configuration:** the factory's option order passes lint, and the bundle snapshot matches its build ([4dde208](https://github.com/Esposter/Esposter/commit/4dde2082bd19c9703cd8cef0bf60c940000a7199))
* **configuration:** the ignores comment rewraps so each line starts a sentence ([fe077e2](https://github.com/Esposter/Esposter/commit/fe077e2cabfa0542fc151c323ed5298815731632))
* **configuration:** the Vue build's `eager` and `vue` options move under dts.tsc ([6e82397](https://github.com/Esposter/Esposter/commit/6e82397969e6a430bfb1b343839c98dd00a2ca39))
* **configuration:** vitest config clears mock history before each test ([906cb49](https://github.com/Esposter/Esposter/commit/906cb49c7caf5bb616e3da321a2d8bc41daa25db))
* **configuration:** write the barrel in the order the lint rule sorts it ([f8b1f4f](https://github.com/Esposter/Esposter/commit/f8b1f4f92a8f717e4d210f8ea44e2640533e2643))
* **configuration:** writeBarrel's imports are sorted as perfectionist/sort-imports wants ([c4f3d22](https://github.com/Esposter/Esposter/commit/c4f3d22be616b5f2d9b3ff52de499b90975f74d8))
* **lint:** oxlint and ESLint are clean again across scripts, genshin-world and the shared packages ([ed206e7](https://github.com/Esposter/Esposter/commit/ed206e7956fb13fb5f022be337bfef8e447c9e01))
* **lint:** the scripts, functions and shared packages' findings are fixed, or kept with the constraint that holds ([def559c](https://github.com/Esposter/Esposter/commit/def559c12d5dfe372710fce37138f4d50da71b4b))
* **trpc-nuxt-module:** the README's handler subpath returns to the exports map, and the Nuxt-module factory takes its own excludes ([5b07f04](https://github.com/Esposter/Esposter/commit/5b07f04707d5dd1720a7e8cdb52db1824017cf01))
* **web:** satisfy the CI lint and typecheck jobs for the dungeon and call changes ([3050ad1](https://github.com/Esposter/Esposter/commit/3050ad13d28690c62870bebd925173e3717423f5))

### Features

* **lint:** a server-derived count written before its mutation settles fails the oxlint pass ([cb1bfc6](https://github.com/Esposter/Esposter/commit/cb1bfc6c2e06718a11c40ee5afbd3856f5ee50a3))
* **resource:** the editors' gzipped scripts beyond the explorer are held to 200 KiB by a test over the built chunks ([f2afe77](https://github.com/Esposter/Esposter/commit/f2afe771195fab414840dde8411d1a2c2fcdc209))

### Performance Improvements

* **configuration:** every core runs a Vitest worker ([5a0ad7a](https://github.com/Esposter/Esposter/commit/5a0ad7adc0cc7f73b7e97b7455b34bd27ed3f823))

## [4.3.3](https://github.com/Esposter/Esposter/compare/v4.3.2...v4.3.3) (2026-10-22)

**Note:** Version bump only for package @esposter/configuration

## [4.3.2](https://github.com/Esposter/Esposter/compare/v4.3.1...v4.3.2) (2026-10-21)

**Note:** Version bump only for package @esposter/configuration

## [4.3.1](https://github.com/Esposter/Esposter/compare/v4.3.0...v4.3.1) (2026-10-21)

**Note:** Version bump only for package @esposter/configuration

# [4.3.0](https://github.com/Esposter/Esposter/compare/v4.2.0...v4.3.0) (2026-10-21)

### Bug Fixes

* **ci:** resolve workspace lint and typecheck failures ([7a226bb](https://github.com/Esposter/Esposter/commit/7a226bb0be7d0a908b9ef8611a99243ce35d85fe))
* **configuration:** a Vue package bundles every stylesheet, a sibling package's one a style block names included ([290825b](https://github.com/Esposter/Esposter/commit/290825b742cc25b5d35a22734dbdd9d8f8120c75))
* **configuration:** the browser suite's exclude is written once, in the shared Vitest factory ([49cb6a0](https://github.com/Esposter/Esposter/commit/49cb6a03a8edb9ea7870765af7c5519f18935bc1))
* **configuration:** the stylesheet request pattern keeps the annotation isolatedDeclarations demands ([2401f80](https://github.com/Esposter/Esposter/commit/2401f807301d14c0e19239936d32cacd9a297000))
* **configuration:** the Vitest Vue plugins serve a style src the way the build does ([8257d36](https://github.com/Esposter/Esposter/commit/8257d3670d5510eb71ec6178c94ce63c49e97320))
* **configuration:** the Vue build serves a style src from its component ([c816ac2](https://github.com/Esposter/Esposter/commit/c816ac235fd236dcd275905ce1c3b19ff9650115))
* **genshin-engine:** boolean functions are check* across the engine, persona and world ([72d792d](https://github.com/Esposter/Esposter/commit/72d792d083ae3a7d37d8993c39f36e923ca67595))
* **workspace:** a required peer is listed once, and a test holds every manifest to it ([8823f95](https://github.com/Esposter/Esposter/commit/8823f95e44a66baaafc7684fb1a277b85c759e17))

### Features

* **configuration:** array methods reject a bare function reference as their callback ([bb73d82](https://github.com/Esposter/Esposter/commit/bb73d82b6abc21f3c15455c0abe1742d52efdbf8))
* **configuration:** the browser's dynamic JSON imports load without the type attribute Node needs ([0e24877](https://github.com/Esposter/Esposter/commit/0e2487710caa3e69d399624832a9384cf5ca26e1))

# [4.2.0](https://github.com/Esposter/Esposter/compare/v4.1.2...v4.2.0) (2026-10-14)

**Note:** Version bump only for package @esposter/configuration

## [4.1.2](https://github.com/Esposter/Esposter/compare/v4.1.1...v4.1.2) (2026-10-14)

**Note:** Version bump only for package @esposter/configuration

## [4.1.1](https://github.com/Esposter/Esposter/compare/v4.1.0...v4.1.1) (2026-10-14)

**Note:** Version bump only for package @esposter/configuration

# [4.1.0](https://github.com/Esposter/Esposter/compare/v4.0.0...v4.1.0) (2026-10-13)

### Bug Fixes

* **configuration:** a build removes the barrels its exports answer does not write, so a package that stops generating one keeps no stale copy ([56694e0](https://github.com/Esposter/Esposter/commit/56694e04ab77c27f46cb240a52f8758dc3d826fa)), closes [vite-task#504](https://github.com/vite-task/issues/504)
* **configuration:** a chunk module is a root of the declaration program, so rolldown-plugin-dts builds one program rather than one per chunk ([69335ed](https://github.com/Esposter/Esposter/commit/69335edd2e4f5353be6a3e5d0863e485ed495598))
* **configuration:** a Nuxt module's entries leave out every non-source file the barrels do, so a benchmark fixture beside a runtime file is no export ([f93dbc2](https://github.com/Esposter/Esposter/commit/f93dbc21da3614dd15674f38caa4d36848abfb63))
* **configuration:** a type bench is no source, so the barrel and the declaration build leave it out, and @esposter/shared stops publishing its benches ([1f621b0](https://github.com/Esposter/Esposter/commit/1f621b07850e7eacd30a7581a8f7f31a8680af25))
* **configuration:** playwright is a devDependency of the package whose browser provider loads it, not of the two genshin packages that run the suite ([b7e61e3](https://github.com/Esposter/Esposter/commit/b7e61e3af59bb8ea0f09a9ee30d73ed2c3cf5493))
* **configuration:** the bundle size snapshot is refreshed from a fresh build ([56b7a9c](https://github.com/Esposter/Esposter/commit/56b7a9c3c32ba5bc89cc46202fe8a2eb780af9af))
* **shared:** Operation and MentionType are enums again, the erasable-only Nuxt module base is gone ([6f6e834](https://github.com/Esposter/Esposter/commit/6f6e8341b26388d42b6105f602970a442dbf37b6))
* the reds CI's next run found, the lint, the docs, the graph and the Functions bundle ([56d625b](https://github.com/Esposter/Esposter/commit/56d625b33ea7c02f128f22f414751d83b9ec4aa3))

### Features

* **configuration:** a chunk module is outside the barrel, so its one dynamic import stays a chunk ([b3e9df2](https://github.com/Esposter/Esposter/commit/b3e9df23318989665aed2914e5136fdc6230834d))
* **configuration:** lint enforces the ban on await import ([7d5f577](https://github.com/Esposter/Esposter/commit/7d5f577e323679bcbb6ce36c97f09d6ca42bc6ee))
* **configuration:** the barrel leaves out the directories a package loads on demand ([afd8fd3](https://github.com/Esposter/Esposter/commit/afd8fd336e5d45eb9d8eb284c2567cd11dc635c6))
* **configuration:** the HTML tag names and element attributes the scoped-styles ban reads are our own typed constants ([566da3a](https://github.com/Esposter/Esposter/commit/566da3a847c332f708c6fc139095c036ec8288a5))
* **genshin:** the Profile tab and the book reader read their records from the hosted game data, not the bundle ([1be8bee](https://github.com/Esposter/Esposter/commit/1be8beefaca7cd3631ce5e463211f530f85fbc30))
* **web:** nuxt dev brings the app's packages up to date once at start through the build cache, and no tsdown watcher runs ([6b96b18](https://github.com/Esposter/Esposter/commit/6b96b18503a758fe29137a180da2aaf855d54735))

### Performance Improvements

* **genshin-world:** a kit's module loads only as its character joins the party ([f0e780f](https://github.com/Esposter/Esposter/commit/f0e780f9b7d1a20a11c17396634941a840283a82))

# [4.0.0](https://github.com/Esposter/Esposter/compare/v3.9.0...v4.0.0) (2026-10-06)

### Bug Fixes

* **configuration:** the Intl casing rule's digit class is spelled 0-9, since a string's \d reached the regex as a bare d ([3bae078](https://github.com/Esposter/Esposter/commit/3bae078a244d3f0a8d61ea1624fad90944ff987c))
* **configuration:** the module-scope Intl casing rule reads only a constructed instance, so a static Intl call's data stays camelCase ([5bb7d39](https://github.com/Esposter/Esposter/commit/5bb7d39a6fd6b1e429632899c0a8fea9110e6d82))
* **configuration:** the scoped-styles rule's element check reads its optional lookup as the boolean it already is ([8d35eab](https://github.com/Esposter/Esposter/commit/8d35eab3c5182b1378c8245660923122edf7c314))
* **eslint:** a boolean-returning callback parameter is check*, as a declarator already was ([cd14c47](https://github.com/Esposter/Esposter/commit/cd14c472b2e675a55fbc6c0f018e450fc5e83957))
* **genshin:** type the world's canvas ref, and drop the Tres ref ban whose helper is gone ([3c6fa94](https://github.com/Esposter/Esposter/commit/3c6fa94ffa99e0dfd3e3167afd3bc3f6d2594ead))
* main's red typecheck, oxlint and skill-docs test answered ([d2f2a64](https://github.com/Esposter/Esposter/commit/d2f2a64b952b9faf7b25e982f668899fc419a1ca))
* repair main's red — land the app's half of the Nuxt 5 migration ([5b7eb78](https://github.com/Esposter/Esposter/commit/5b7eb78387292e4a3e36520fd13f8fe9a9fcadef)), closes [#1423](https://github.com/Esposter/Esposter/issues/1423)
* tests ([97f379e](https://github.com/Esposter/Esposter/commit/97f379eb1da0aba15e1b058861e36ce134dd37ab))

### Features

* **configuration:** a Vue package reports an attribute HTML does not define on a native element ([3be1034](https://github.com/Esposter/Esposter/commit/3be1034d17a69810d2825c6d4bf08189320c0ebd))

# [3.9.0](https://github.com/Esposter/Esposter/compare/v3.8.1...v3.9.0) (2026-10-01)

**Note:** Version bump only for package @esposter/configuration

## [3.8.1](https://github.com/Esposter/Esposter/compare/v3.8.0...v3.8.1) (2026-09-30)

**Note:** Version bump only for package @esposter/configuration

# [3.8.0](https://github.com/Esposter/Esposter/compare/v3.7.0...v3.8.0) (2026-09-30)

### Bug Fixes

* **configuration:** an unchanged barrel is never rewritten ([0c38769](https://github.com/Esposter/Esposter/commit/0c3876948e11fd7926ac7d7c27486e8575b9adec))
* main goes green — lint, knip, constant scope, stale names, duplicate prose and size snapshots ([e4884d9](https://github.com/Esposter/Esposter/commit/e4884d9acb940783203b60b376fb35b6b9f51b4d))
* the cli skill's ledger row, and the checks today's changes owed ([3d5d6a6](https://github.com/Esposter/Esposter/commit/3d5d6a60d0c75a495ce3d95ffbe95a82111af8ef))

### Features

* **genshin-world:** the login screen in the opening, a first pass of its scene ([1ee2bc1](https://github.com/Esposter/Esposter/commit/1ee2bc100c72b2d8e89342c50b8775040b015cb8))
* **genshin:** references beside each component, the loss table, the line cost, and shader layouts named ([0dff3fe](https://github.com/Esposter/Esposter/commit/0dff3fe8e8583b2aa728fb4a70790629b7f8621e))
* **genshin:** the login screen's flight and door, and genshin-ui for the game's interface ([b53f509](https://github.com/Esposter/Esposter/commit/b53f509c9dc04833338c71cd30206704d68f8bc5))
* **oxlint:** process.argv read by citty alone ([27e836a](https://github.com/Esposter/Esposter/commit/27e836a3d5df47868eb6b0a0c47e46aa8a65081c))
* **scripts:** command lines on citty, the parity tool first ([f28499a](https://github.com/Esposter/Esposter/commit/f28499a50c940f4c63ac584b8152a8d097518f50))

# [3.7.0](https://github.com/Esposter/Esposter/compare/v3.6.0...v3.7.0) (2026-09-29)

### Bug Fixes

* bundle size ([a8dac80](https://github.com/Esposter/Esposter/commit/a8dac8033c2a651a0a9307459d5567f7e00288ed))
* lint after the genshin packages' rename ([6e6ddc8](https://github.com/Esposter/Esposter/commit/6e6ddc806458655cdf4c6305914febe99778ae62))

### Features

* genshin-world and genshin-persona published unscoped ([dcea88e](https://github.com/Esposter/Esposter/commit/dcea88ef73c01e14a87d250717e27d292fb701d5))

# [3.6.0](https://github.com/Esposter/Esposter/compare/v3.5.1...v3.6.0) (2026-09-29)

### Bug Fixes

* repair main's lint and coverage reds from the Genshin parity loop ([7f95d3b](https://github.com/Esposter/Esposter/commit/7f95d3baec5218d97b9f98f17f4c6c48cc4d8edd))

### Features

* the Genshin parity loop — references, tracing, scoring and a visual suite without Nuxt ([6c420ce](https://github.com/Esposter/Esposter/commit/6c420ce7970bcca281c03e93a949deb4b8551104))
* **trpc-nuxt-module:** absorb trpc-nuxt into a Nuxt module of our own ([650946d](https://github.com/Esposter/Esposter/commit/650946d223498994fa23e1dda6458a525264f37b)), closes [#221](https://github.com/Esposter/Esposter/issues/221) [#191](https://github.com/Esposter/Esposter/issues/191) [#239](https://github.com/Esposter/Esposter/issues/239) [#224](https://github.com/Esposter/Esposter/issues/224) [#175](https://github.com/Esposter/Esposter/issues/175) [#106](https://github.com/Esposter/Esposter/issues/106) [#253](https://github.com/Esposter/Esposter/issues/253) [#234](https://github.com/Esposter/Esposter/issues/234) [#227](https://github.com/Esposter/Esposter/issues/227) [#221](https://github.com/Esposter/Esposter/issues/221) [#191](https://github.com/Esposter/Esposter/issues/191) [#215](https://github.com/Esposter/Esposter/issues/215) [#191](https://github.com/Esposter/Esposter/issues/191)

## [3.5.1](https://github.com/Esposter/Esposter/compare/v3.5.0...v3.5.1) (2026-09-28)

**Note:** Version bump only for package @esposter/configuration

# [3.5.0](https://github.com/Esposter/Esposter/compare/v3.4.0...v3.5.0) (2026-09-28)

### Bug Fixes

* **ci:** main goes green — the configuration bundle snapshot and a node warning cited as a code name ([0cf5f73](https://github.com/Esposter/Esposter/commit/0cf5f73ce83806b88be237eb5fc2b6300d4edc83))
* **configuration:** restrictedDeleteSyntaxes refuses a delete called on a receiver too ([91dc54d](https://github.com/Esposter/Esposter/commit/91dc54da5aabafb8fc0563ad04e50f78a131364c))
* **test:** switch off node's Web Storage and drop the upstream Vue logs once, in the shared Vitest configuration ([dcbf23f](https://github.com/Esposter/Esposter/commit/dcbf23fcdf1ea452c537dea2f7af6594f9243a07))

### Features

* **ui:** every delete asks first, and a lint rule holds it ([9d5b31d](https://github.com/Esposter/Esposter/commit/9d5b31dc4cc2d01140e38271bbf25134af5c51b3))
* **web:** a click on a link or control inside a clickable row acts alone ([3664428](https://github.com/Esposter/Esposter/commit/3664428fc7ba06c9e6d4bfe60e326d4a180df668))

# [3.4.0](https://github.com/Esposter/Esposter/compare/v3.3.0...v3.4.0) (2026-09-26)

**Note:** Version bump only for package @esposter/configuration

# [3.3.0](https://github.com/Esposter/Esposter/compare/v3.2.0...v3.3.0) (2026-09-26)

### Bug Fixes

* **agent-console:** a figure's template ref reads the Three object, not its dev-only readonly proxy ([1a3db3b](https://github.com/Esposter/Esposter/commit/1a3db3b85c5be87d4a446b02103c292469c51443))
* **eslint:** the Vuetify tag ban reads the kebab-case spelling alone, with no list of other libraries' names ([0329528](https://github.com/Esposter/Esposter/commit/0329528bd4e451c072e9bbdc54c7fd9f85921297))
* **lint:** a bound hidden exempts the aria-hidden ban only when literally true ([9f61300](https://github.com/Esposter/Esposter/commit/9f61300a8016c9c3eaaa3f141cde78b4dbd834dd))
* **lint:** a Vuetify 0 image part renders through NuxtImg ([42a76d2](https://github.com/Esposter/Esposter/commit/42a76d2011d9bb061f6ea6581e4dce0ec2a13d13))
* **lint:** a Vuetify component written in PascalCase is banned as its kebab-case tag is ([d38f2df](https://github.com/Esposter/Esposter/commit/d38f2df8edd1b675ad5c02acdbb825f753a9e5f5))
* **lint:** an all-capitals enum member is refused like a lowercase one, and the Desmos colours are PascalCase ([e3e817f](https://github.com/Esposter/Esposter/commit/e3e817f63b8e9234bb03d07a8dab014a986f3a77))
* **lint:** the accessibility and image bans match bound attributes too ([f13c4a3](https://github.com/Esposter/Esposter/commit/f13c4a3c73e33d403e55a1bb2356dc6ae90e65d0))
* **lint:** the import sort treats a comment as a partition, so a line-1 directive never lands mid-block ([5d814ae](https://github.com/Esposter/Esposter/commit/5d814aec651d8e836742915fe27f7c16537eb5a2))
* **lint:** the sites today's rules caught follow them, and a declared namespace keeps a library's show option names ([b357142](https://github.com/Esposter/Esposter/commit/b3571424a33cb973a9ff2ee06dfb654ad63c6f9a))
* main's reds — the configuration size snapshot and a cited folder that does not exist ([28f1283](https://github.com/Esposter/Esposter/commit/28f12834abad0db1a8815a5513337973a82b3bd0))
* **ui:** schema forms render through a Vue shell of our own, and every test runs Vue without the Options API ([0060efd](https://github.com/Esposter/Esposter/commit/0060efd40300082faffc547ef2173e42460ede68))
* **ui:** show a server-rendered avatar once it loads, and never aria-hide a link a click can focus ([5f26f54](https://github.com/Esposter/Esposter/commit/5f26f549d23062858b028b5dd3e4c96bdfdc06b6))
* **ui:** the calendars pass the root lint ([ded87e3](https://github.com/Esposter/Esposter/commit/ded87e3878a99d3cee6d7bd3dfc30f1a9d11145d))
* **ui:** v-data-table-server keeps its ban for the recycle bin's unit ([e5df9ec](https://github.com/Esposter/Esposter/commit/e5df9ecdc185b5cefba00370e52514ea62231ae1))

### Features

* **eslint:** a nested describe fails lint, so every suite stays one flat block ([c0f56a1](https://github.com/Esposter/Esposter/commit/c0f56a1611f402e6db5489bd5f9c76d2d68fa735))
* **lint:** a comment directly under the imports is a lint error ([24cc9e6](https://github.com/Esposter/Esposter/commit/24cc9e6867c989319a14f9d07cdad240e1428ed2))
* **lint:** a component never trims, held in script and template, and the search composable trims its own query ([39c6e71](https://github.com/Esposter/Esposter/commit/39c6e71db1e01cb72d19b721f81fdec62909fb83))
* **lint:** a destructured event parameter is a lint error ([aa34caf](https://github.com/Esposter/Esposter/commit/aa34caf3ec9310e33425a740ea593a6cae3a309f))
* **lint:** a double cast through unknown in source is a lint error ([ebe50df](https://github.com/Esposter/Esposter/commit/ebe50df4ef7d94392458026cabc273ba2933e1ec))
* **lint:** a drizzle-zod import is a lint error ([16a51a2](https://github.com/Esposter/Esposter/commit/16a51a2fa7293e220a6e1453b14d43bffc69dfa2))
* **lint:** a literal localStorage key at the call is a lint error ([8fe15b5](https://github.com/Esposter/Esposter/commit/8fe15b56e1388ef3038c6dc8fd5c9642a3729bfa))
* **lint:** a module-scope regex without the _REGEX suffix is a lint error ([e355e2b](https://github.com/Esposter/Esposter/commit/e355e2b4f7ef3b18e6528e1f300e0c57cea597e1))
* **lint:** a name string passed to a column builder is a lint error ([ae59bfc](https://github.com/Esposter/Esposter/commit/ae59bfc349443c2293eccf70b076f8565bca1723))
* **lint:** a named import from a Pulumi package is a lint error ([6da8ef9](https://github.com/Esposter/Esposter/commit/6da8ef9251b1979f4b83d6059cb51666e4f51a93))
* **lint:** a named import from zod is a lint error ([a7d586c](https://github.com/Esposter/Esposter/commit/a7d586c15d57fe8fe9150c57f796ed0c1277188a))
* **lint:** a number literal as a relational read's limit is a lint error ([7037d03](https://github.com/Esposter/Esposter/commit/7037d0359a449258001672dd71c4a8eab83f4473))
* **lint:** a prosemirror-* import is a lint error ([df681e5](https://github.com/Esposter/Esposter/commit/df681e5500056fcc4dd1c28152d2923a79e00206))
* **lint:** a Result matched with noop on both arms is a lint error ([297104c](https://github.com/Esposter/Esposter/commit/297104cf744280139c216934714a8306d2b712f2))
* **lint:** a show-prefixed value is a lint error ([ddcb849](https://github.com/Esposter/Esposter/commit/ddcb849308f396598b52338d306d13af19fe2610))
* **lint:** a sort comparator's pair named a and b is a lint error ([dad825c](https://github.com/Esposter/Esposter/commit/dad825c171428c981b3f03d37bfd2b5bb8cdb1ab))
* **lint:** a string ref without its sentinel, and an undefined initial ref value, are lint errors ([0c964b9](https://github.com/Esposter/Esposter/commit/0c964b9892d5df6d3666f8e9bbb8c0f90adc427f))
* **lint:** a type argument on getTableNullClause is a lint error ([d194cda](https://github.com/Esposter/Esposter/commit/d194cda18645b27baf578cff6b44c3d1bef6d86e))
* **lint:** a z.enum schema without its satisfies clause is a lint error in source ([80e5e31](https://github.com/Esposter/Esposter/commit/80e5e3185c59ea0c106308cada7fa1ba2fa4e6fe))
* **lint:** aliases on a Pulumi resource are a lint error ([712af95](https://github.com/Esposter/Esposter/commit/712af953c5f3ca2997b100682401ba5355f5f1a0))
* **lint:** an [@event](https://github.com/event) binding calls its handler or names the payload in an arrow ([cb805ee](https://github.com/Esposter/Esposter/commit/cb805eec986b9c4723bcecd3938933d529d18f57))
* **lint:** an export list without a source is a lint error ([f5c0ea5](https://github.com/Esposter/Esposter/commit/f5c0ea5a0e443d29097388148e98637ddc2a8a6b))
* **lint:** an inline no-op ok handler is a lint error ([59aac46](https://github.com/Esposter/Esposter/commit/59aac463f6df306530c235a7c73bc5e3c2ac4c24))
* **lint:** an underscore-prefixed import alias is a lint error ([9ed9dc7](https://github.com/Esposter/Esposter/commit/9ed9dc771e398c57fb1cbe3595b6c332c10d34ad))
* **lint:** every disable directive states its reason, held by a rule in each linter ([c1ddb8c](https://github.com/Esposter/Esposter/commit/c1ddb8ca2a6471e645345a6f7df1379b95d1d2ff))
* **lint:** every Vuetify tag the migration left unused is banned ([a5e979f](https://github.com/Esposter/Esposter/commit/a5e979f2b5723d885c5424c7f7743272653a02ff))
* **lint:** isOk and isErr on a Result are lint errors ([747fea3](https://github.com/Esposter/Esposter/commit/747fea33223f38c9c101084363e88dc17fe93087))
* **lint:** reading the build mode off import.meta is a lint error ([4d75979](https://github.com/Esposter/Esposter/commit/4d75979a4015489282ea77ee17cfff17fc294769))
* **lint:** RestError imported from a storage SDK is a lint error ([356ab0b](https://github.com/Esposter/Esposter/commit/356ab0b685d6f1178db9881b09588f7270247d3c))
* **lint:** spreading a tsdown configuration factory is a lint error ([258a92e](https://github.com/Esposter/Esposter/commit/258a92e9ee2c1164770610023308ba60669a9020))
* **lint:** the v1 drizzle relations import is a lint error ([4011296](https://github.com/Esposter/Esposter/commit/40112964d8ab266145a4b5e25eae3589df5df21d))
* **lint:** the Zod 3 builders and a refinement's message key are lint errors ([4175b6c](https://github.com/Esposter/Esposter/commit/4175b6c921471b77dd3333e69b17822fcd3e28f2))
* **lint:** watchEffect and its post and sync twins are lint errors ([c741920](https://github.com/Esposter/Esposter/commit/c7419201718dff4c96ef0fdfdd38741f7c941206))
* **lint:** wrapping with neverthrow's own constructors is a lint error ([98327c8](https://github.com/Esposter/Esposter/commit/98327c814481345e6b6af31cc57f8a53e88cb076))
* **post:** the feed, the post page and the editor on the UI library ([afda710](https://github.com/Esposter/Esposter/commit/afda7108f9a3c9a5fd6d81cc0e4d6f4fc1fda5fc))
* **resource:** the explorer's home, recycle bin and page wrappers on the UI library ([18b83dd](https://github.com/Esposter/Esposter/commit/18b83dd418d5fcdc6c45ad577dbf812d0a6abda0))
* **resource:** the resource area's page header on the UI library ([9de8d5c](https://github.com/Esposter/Esposter/commit/9de8d5c3303f6fe3ab0deb43f486362834e2010c))
* **resource:** the resource list on the UI library ([5fae577](https://github.com/Esposter/Esposter/commit/5fae577c2afd4f44b81d45ee15a9be37f08c5e65))
* **ui:** the library's first components on Vuetify 0 — frame, button, menu, select, suggestions, loading bar, theme scope ([06cba55](https://github.com/Esposter/Esposter/commit/06cba55f6bebda565d998baa545202d88f78614d))
* **ui:** the message search is a library token field ([a2746c5](https://github.com/Esposter/Esposter/commit/a2746c5ce049720c9daded64bcc6d65f043de6ca))

# [3.2.0](https://github.com/Esposter/Esposter/compare/v3.0.0...v3.2.0) (2026-09-17)

### Bug Fixes

* **ci:** the two breakages the branch head ships — a widened array literal and an import out of order ([632b9a1](https://github.com/Esposter/Esposter/commit/632b9a12eb83341f124b72ce41ba25f9d9b5d92f))
* **comments:** the generated-JSON note reads as a sentence again ([4f037fe](https://github.com/Esposter/Esposter/commit/4f037fe42b2c46744141d7d53b9716795d6875fa))
* **lint:** the type-import split keeps its import groups sorted, and two selectors stop over-matching ([3ed5095](https://github.com/Esposter/Esposter/commit/3ed50959bcda5f5469d77ccba8429fddce702eb0))
* **scripts:** pnpm is spawned as the file pnpm run names, never an args array under a shell ([f71d582](https://github.com/Esposter/Esposter/commit/f71d5820997eafede715d0bc1ba96c886da9df2c))
* **styling:** the empty-utility ban moves to the enforcer that can ask what a utility is ([ad321dd](https://github.com/Esposter/Esposter/commit/ad321ddfe5616acc1b2a9d477854888512b5576c))
* the bundle size snapshots move with the .toString() drop and the zod bump ([dc56e7d](https://github.com/Esposter/Esposter/commit/dc56e7d21c8a7580aec32978d3cf67bd258f05c7))

### Features

* **lint:** a getIs or getHas declarator is a no-restricted-syntax error ([c9f8ad3](https://github.com/Esposter/Esposter/commit/c9f8ad3c717bb89c16e1f37795ce38dfa8bd3805))
* **lint:** a name ending InMessages is an error ([b74484a](https://github.com/Esposter/Esposter/commit/b74484a0453559d52ecaf40e2ddbb510035b457a))
* **lint:** the selector lists a rule's scope decides — module scope, source only, util imports ([4a4b569](https://github.com/Esposter/Esposter/commit/4a4b569b9069136509fd3b56dd8f36d8c398de65))
* **naming:** the three decidable naming rules become lint, and the tree follows ([04d5214](https://github.com/Esposter/Esposter/commit/04d52140f64003db73705ca025a16f1aa5a65ade))
* **styling:** every rule a program can decide about a template is a test, a blocklist entry or a selector ([53875e5](https://github.com/Esposter/Esposter/commit/53875e570ba5c59af48c876b6767acf8a8798dcb))
* **unocss:** one spelling per utility family, held in the blocklist and refused by lint (2/2) ([f80ac51](https://github.com/Esposter/Esposter/commit/f80ac51a8b216dcfbd7a5b1822246e93428a0fdb))

### Performance Improvements

* **lint:** vitest file snapshots join the generated JSON the jsonc plugin skips ([e08d2d2](https://github.com/Esposter/Esposter/commit/e08d2d2c18f462425e67bbffed4326aa20135180))

# [3.1.0](https://github.com/Esposter/Esposter/compare/v3.0.0...v3.1.0) (2026-09-17)

### Bug Fixes

* **ci:** the two breakages the branch head ships — a widened array literal and an import out of order ([632b9a1](https://github.com/Esposter/Esposter/commit/632b9a12eb83341f124b72ce41ba25f9d9b5d92f))
* **comments:** the generated-JSON note reads as a sentence again ([4f037fe](https://github.com/Esposter/Esposter/commit/4f037fe42b2c46744141d7d53b9716795d6875fa))
* **lint:** the type-import split keeps its import groups sorted, and two selectors stop over-matching ([3ed5095](https://github.com/Esposter/Esposter/commit/3ed50959bcda5f5469d77ccba8429fddce702eb0))
* **scripts:** pnpm is spawned as the file pnpm run names, never an args array under a shell ([f71d582](https://github.com/Esposter/Esposter/commit/f71d5820997eafede715d0bc1ba96c886da9df2c))
* **styling:** the empty-utility ban moves to the enforcer that can ask what a utility is ([ad321dd](https://github.com/Esposter/Esposter/commit/ad321ddfe5616acc1b2a9d477854888512b5576c))
* the bundle size snapshots move with the .toString() drop and the zod bump ([dc56e7d](https://github.com/Esposter/Esposter/commit/dc56e7d21c8a7580aec32978d3cf67bd258f05c7))

### Features

* **lint:** a getIs or getHas declarator is a no-restricted-syntax error ([c9f8ad3](https://github.com/Esposter/Esposter/commit/c9f8ad3c717bb89c16e1f37795ce38dfa8bd3805))
* **lint:** a name ending InMessages is an error ([b74484a](https://github.com/Esposter/Esposter/commit/b74484a0453559d52ecaf40e2ddbb510035b457a))
* **lint:** the selector lists a rule's scope decides — module scope, source only, util imports ([4a4b569](https://github.com/Esposter/Esposter/commit/4a4b569b9069136509fd3b56dd8f36d8c398de65))
* **naming:** the three decidable naming rules become lint, and the tree follows ([04d5214](https://github.com/Esposter/Esposter/commit/04d52140f64003db73705ca025a16f1aa5a65ade))
* **styling:** every rule a program can decide about a template is a test, a blocklist entry or a selector ([53875e5](https://github.com/Esposter/Esposter/commit/53875e570ba5c59af48c876b6767acf8a8798dcb))
* **unocss:** one spelling per utility family, held in the blocklist and refused by lint (2/2) ([f80ac51](https://github.com/Esposter/Esposter/commit/f80ac51a8b216dcfbd7a5b1822246e93428a0fdb))

### Performance Improvements

* **lint:** vitest file snapshots join the generated JSON the jsonc plugin skips ([e08d2d2](https://github.com/Esposter/Esposter/commit/e08d2d2c18f462425e67bbffed4326aa20135180))

# [3.0.0](https://github.com/Esposter/Esposter/compare/v2.40.0...v3.0.0) (2026-09-12)

### Bug Fixes

* **lint:** match the device literal itself, not every object that contains one ([02664ae](https://github.com/Esposter/Esposter/commit/02664ae458afdc79a077d73dac001024c3d05734))

# [2.40.0](https://github.com/Esposter/Esposter/compare/v2.39.0...v2.40.0) (2026-09-10)

### Bug Fixes

* **lint:** five errors my own sweep introduced, one of them a wrong rule ([e67617a](https://github.com/Esposter/Esposter/commit/e67617abaaf71a78b2a2bf2c8e90e9c75c3491c6))
* **lint:** the test override carries the watch alias ban it replaces ([4c5b037](https://github.com/Esposter/Esposter/commit/4c5b037c74b4bfb142de975c3a2f63a5c8a0d704))
* **review:** the bench gate reads a subcommand, and the report names its own operation ([7443294](https://github.com/Esposter/Esposter/commit/744329442f1c36114236bb44470ccb15d26dfde1))
* types and tests ([7feaa01](https://github.com/Esposter/Esposter/commit/7feaa0196bda870d7a6cc30a27d10e9dd89384f4))
* **types:** the app names the global augmentation instead of counting directories ([a53bd38](https://github.com/Esposter/Esposter/commit/a53bd38b409cd691a923407dbb4a6cbf7c93eb71))

### Features

* **lint:** the hand-rolled plural suffix is a restricted syntax ([b38e732](https://github.com/Esposter/Esposter/commit/b38e7325eb2b49d592cf68a81f50a2b07811ec8b))

### Performance Improvements

* **test:** the transformed module graph persists across runs ([dcf9895](https://github.com/Esposter/Esposter/commit/dcf9895e20fde2fb2a6e4e80e07fc9d3afd73803))

# [2.39.0](https://github.com/Esposter/Esposter/compare/v2.38.1...v2.39.0) (2026-09-04)

### Bug Fixes

* **azure-functions:** declare the entry point the Functions host loads ([b3a3721](https://github.com/Esposter/Esposter/commit/b3a3721bd388d0787c4d5e483dddccb27f59f431))
* **build:** every package answers the side-effects question ([ecb4dc1](https://github.com/Esposter/Esposter/commit/ecb4dc1d6fb1610cb446fc0560a5ba62dca22f81))
* **build:** only the barrels ctix writes are excluded from the fingerprint ([1770e1d](https://github.com/Esposter/Esposter/commit/1770e1d4a1857c30dd687a41d32a83b77e5c163c))
* **ci:** unbreak the function deploy pnpm 12 broke, and pin the rule ([6c874d2](https://github.com/Esposter/Esposter/commit/6c874d274abeab8072e782838c709f9db86bff7f))
* **docs:** answer the review findings on the naming ledger, clicker page and lint rule ([8d65534](https://github.com/Esposter/Esposter/commit/8d65534942817992ae399f0b7f76ee5cc666e894))
* **lint:** let the map naming rule read the shape it is attached to ([9396684](https://github.com/Esposter/Esposter/commit/9396684822a617ced0658e4fd280a319b9493517))
* **lint:** restore the vue/require-default-prop ESLint disable ([a12e248](https://github.com/Esposter/Esposter/commit/a12e248270bfe62acc888d1e8c7f1a444e4e57c7))
* **lint:** stop the map naming rule firing on a by* function ([1cc9969](https://github.com/Esposter/Esposter/commit/1cc99698e4e5f84a03278346d7e273c750beb943))
* **lint:** take eslint-plugin-jsonc's configs through its named export ([231773f](https://github.com/Esposter/Esposter/commit/231773f69272f1ed4b663b7565a0fffac40a395d))
* **review:** the export bin reads source, and a mode is an own property ([f5708d2](https://github.com/Esposter/Esposter/commit/f5708d2765a269a07b7966d7f1c89d2181f591e2))
* **review:** the invite walk, the branch a rejected delete left unread, and a subtree count two deletes could share ([7c876a5](https://github.com/Esposter/Esposter/commit/7c876a5975a103012000e87726cb2ed6df39af3d))
* rewrap the comment lines capitalized-comments renamed an identifier on ([10c74e6](https://github.com/Esposter/Esposter/commit/10c74e6eed1706782c4851615d9f7a30cbd2653f))

### Features

* **lint:** lint JSON with eslint-plugin-jsonc and wire the staged config in ([90a19aa](https://github.com/Esposter/Esposter/commit/90a19aa41f3b124e0c8abdbdc3a81d3c2e5cd6c3))

### Performance Improvements

* **platform:** a private package emits no declarations ([fa31aa4](https://github.com/Esposter/Esposter/commit/fa31aa4b26d5ba1d3e1573e2d1464990dd9272cb))
* **platform:** the barrel guard sees the one content change a barrel depends on ([afff291](https://github.com/Esposter/Esposter/commit/afff2915613dfea7f814a6080fa3c9f3bae0a5e9))
* **platform:** the build generates its own barrel, and skips it when it can ([696835c](https://github.com/Esposter/Esposter/commit/696835c457837d8737b8cd09b940dc97577cfc24))

### Reverts

* **lint:** keep the unimported json ESLint plugin config ([0ab8a3e](https://github.com/Esposter/Esposter/commit/0ab8a3e70992b682dd19fdb9cd086763a08699be))

## [2.38.1](https://github.com/Esposter/Esposter/compare/v2.38.0...v2.38.1) (2026-08-23)

### Bug Fixes

* **build:** export source under a condition, so Node still resolves the build ([42fb8d4](https://github.com/Esposter/Esposter/commit/42fb8d471a8917cc53d9b105fddfc481fc58ddaf))
* **build:** type auto-imported symbols in the shipped declarations ([ba64193](https://github.com/Esposter/Esposter/commit/ba64193d34aeba0c1223bc1e6c7e2ee814e1b5a9)), closes [#1089](https://github.com/Esposter/Esposter/issues/1089)

# [2.38.0](https://github.com/Esposter/Esposter/compare/v2.37.2...v2.38.0) (2026-08-23)

### Bug Fixes

* answer the docs review, and correct three claims it caught ([934d624](https://github.com/Esposter/Esposter/commit/934d624f43ef339ea14f2b8e0b29867611c3f8ba))
* **coderabbit:** drain the review's findings at every severity ([3f6be53](https://github.com/Esposter/Esposter/commit/3f6be536a74978ad5bff2a71f10750ac01b8c0dc))
* **coderabbit:** drain the second review's findings ([9bba2f2](https://github.com/Esposter/Esposter/commit/9bba2f23688e9aa0c23046b61499093bc486ed7e))
* **dates:** correct what NuxtTime actually does on the server ([409e6da](https://github.com/Esposter/Esposter/commit/409e6dac74685ad7e71ea12ffaada49b563ec046))
* keep content.config.ts on a literal, since postinstall runs before the build ([c73e6df](https://github.com/Esposter/Esposter/commit/c73e6dfcaf9de1db7b4f10dac419a6397dbdf7e5))
* **store:** name the partition for the last four ambient writes ([7ea7b8c](https://github.com/Esposter/Esposter/commit/7ea7b8c26d254b8371337f4236d85e40ed3d0fe0))
* **vuetify:** ban per-field hide-details now every call site is clean ([81ddab2](https://github.com/Esposter/Esposter/commit/81ddab209b28d8846ad013e8fba56df1adb9a33a))

### Features

* **image:** move every image onto NuxtImg, and ban v-img ([7465881](https://github.com/Esposter/Esposter/commit/74658817bc9d9ff8b500f45caffd9999791824c4))
* **lint:** ban the bare `vi.fn()` in test files ([a4be8df](https://github.com/Esposter/Esposter/commit/a4be8df768b364537fd404d2de99df0c78d12ed8))
* **lint:** ban try/catch and .then, and stop restating what oxlint enforces ([5263dd3](https://github.com/Esposter/Esposter/commit/5263dd373647adeb3dc1c03290bf24b731db31fd))
* **lint:** decide the mutating-array bans that were still left to review ([d564d98](https://github.com/Esposter/Esposter/commit/d564d983c122c5144f9126df79c6c526ded9f576))

## [2.37.2](https://github.com/Esposter/Esposter/compare/v2.37.1...v2.37.2) (2026-08-14)

**Note:** Version bump only for package @esposter/configuration

## [2.37.1](https://github.com/Esposter/Esposter/compare/v2.37.0...v2.37.1) (2026-08-14)

**Note:** Version bump only for package @esposter/configuration

# [2.37.0](https://github.com/Esposter/Esposter/compare/v2.36.0...v2.37.0) (2026-08-14)

### Bug Fixes

* address the review round on the docs sync ([3995930](https://github.com/Esposter/Esposter/commit/39959306f109849abc41fb7a640f6d9fd5f7123e))
* **build:** stop the shared build preset from squatting on configuration's own build config ([7926319](https://github.com/Esposter/Esposter/commit/792631944592810a2a60eb24184fdd0c3de45555))
* exclude agent worktrees from every repo-wide tool glob ([597e7ce](https://github.com/Esposter/Esposter/commit/597e7ce5276ba08e8c68a054725c004963838167))
* **review:** address remaining CodeRabbit cleanup findings ([fd8aa84](https://github.com/Esposter/Esposter/commit/fd8aa845975f6b808ce5e324243af702792e4a29))
* **review:** answer the CodeRabbit findings on the Styled window ([9470340](https://github.com/Esposter/Esposter/commit/9470340e396e8f5e1d84632aca0fd396270e9001))
* **routing:** read the live route, and ban the API that froze it ([61430f3](https://github.com/Esposter/Esposter/commit/61430f321456d320d36e38831bbada6816732ece))
* test renames ([c106891](https://github.com/Esposter/Esposter/commit/c1068915c3c9e9f277332641a328e010ea7abe33))

### Features

* **lint:** enable accessibility linting on Vue templates ([8bef605](https://github.com/Esposter/Esposter/commit/8bef605af27985370c6380ffb6a355eba25a3d65))

# [2.36.0](https://github.com/Esposter/Esposter/compare/v2.35.0...v2.36.0) (2026-07-30)

### Bug Fixes

* add back project service for neverthrow ([a7a3715](https://github.com/Esposter/Esposter/commit/a7a37156f1cd8143a5fc264527e3f1a74453e175))
* address CodeRabbit PR 1008 review findings and lint ([91a43f8](https://github.com/Esposter/Esposter/commit/91a43f8724a09b2b56a61564b91e7dfa4805d42b))
* cleanup oxlint ([7dc6528](https://github.com/Esposter/Esposter/commit/7dc6528314e490df26fbe96dead2a37a75f9a5e2))
* close cross-feature gaps in guard, rollback and revert paths ([eac8e17](https://github.com/Esposter/Esposter/commit/eac8e17afc5be3d37a54605e4a2fa1d1e4b6b7db))
* code review comments ([420ea0c](https://github.com/Esposter/Esposter/commit/420ea0cd7fc89253d1ef2605a6f5cd358a28a6c2))
* code review comments ([da0c931](https://github.com/Esposter/Esposter/commit/da0c93177206f8337a1873c0ab2e9a12037d882a))
* consolidate app lint scripts + add storage-quotas proposal ([5ce7605](https://github.com/Esposter/Esposter/commit/5ce76057d85db12576fe46656ffa5fcd226b9afc))
* docs ([f7ae114](https://github.com/Esposter/Esposter/commit/f7ae114e45ec268afb6e23f1219812ed6433c275))
* imports ([2acb66c](https://github.com/Esposter/Esposter/commit/2acb66cac6ff5f1a95cc1b6d0668e0d41b220f17))
* imports ([dd71067](https://github.com/Esposter/Esposter/commit/dd71067e598ca1698355b9d2d5b4f9b114401ea8))
* lint ([88f6724](https://github.com/Esposter/Esposter/commit/88f67243af9536f409658d4a17aa481ba5b8657d))
* lint ([a4868db](https://github.com/Esposter/Esposter/commit/a4868db6ed6a8557dd796e3cc03a87689409a1bc))
* lint ([02e2c1f](https://github.com/Esposter/Esposter/commit/02e2c1f5ef10f225c6cd253ab7a1b30ea47f4829))
* lint ([cf249c1](https://github.com/Esposter/Esposter/commit/cf249c18d6e7b77fc0be76fbbb6217a5bfeba06d))
* lint ([a267140](https://github.com/Esposter/Esposter/commit/a267140ca8dc8d691db49ca89edd306ceae89faf))
* record the facts these fixes kept guessing at ([376dbb0](https://github.com/Esposter/Esposter/commit/376dbb0c56b264b4128e3da56377e6d9be5928b1))
* remove unused file ([e748545](https://github.com/Esposter/Esposter/commit/e748545fccf1f99a973084eade1559653b98f341))
* snapshots ([1fb43ed](https://github.com/Esposter/Esposter/commit/1fb43ede8f60c88b112083c5f01f06c3d8091808))
* snapshots ([d505054](https://github.com/Esposter/Esposter/commit/d505054f6b852fca4fb57131c682cc8a8e1d7466))
* snapshots ([e55471d](https://github.com/Esposter/Esposter/commit/e55471d43085dd03cc7f0cc8ba7866e09486767c))
* snapshots and options ([e274338](https://github.com/Esposter/Esposter/commit/e2743386cda848caad3377c1b199e7924c2cd0f0))
* some bugs ([ce9954b](https://github.com/Esposter/Esposter/commit/ce9954b2d1317fee34cf51419e0846ef528168b7))

### Features

* **resource:** soft delete, favorites, tags, activity log, trigram search ([f741b0f](https://github.com/Esposter/Esposter/commit/f741b0ff4d11082a14be098ab95d3ca9497b06ad))

### Performance Improvements

* stop double-linting oxlint-covered rules in eslint ([e30e92a](https://github.com/Esposter/Esposter/commit/e30e92aeee573c1a8bfe042fc137d9f1185b248e))

# [2.35.0](https://github.com/Esposter/Esposter/compare/v2.34.2...v2.35.0) (2026-07-15)

### Bug Fixes

* builds ([257b3e5](https://github.com/Esposter/Esposter/commit/257b3e505310d4dffb1676db75d8b0b8c7ff9bb3))
* code review comments ([90e6319](https://github.com/Esposter/Esposter/commit/90e6319e7f4b6e8f69ce9905705a676ede10bf3a))
* lint ([efca886](https://github.com/Esposter/Esposter/commit/efca886f54859c3284ef8f563f4b34c790177a18))
* lint ([a4c7288](https://github.com/Esposter/Esposter/commit/a4c7288c8ed94b34053c7284e40245dffa661de6))
* lint ([b048d55](https://github.com/Esposter/Esposter/commit/b048d55cf7f936c8012587c874607b16caa7f9da))
* lint + md files ([86b882a](https://github.com/Esposter/Esposter/commit/86b882a7f0f6bcce9b8fcc3a84c4e32c7db8f213))
* navigation ([75ffabc](https://github.com/Esposter/Esposter/commit/75ffabc0edcdcbca403c4bafe4fb3d1b5a0f7bca))
* optimize templates ([f712e55](https://github.com/Esposter/Esposter/commit/f712e558a4ed10823b5700e5e8dc28caaa97e923))
* scripts etc ([e84fe22](https://github.com/Esposter/Esposter/commit/e84fe2275dbb553c45ab5f16dfc438e4940a4dc9))
* use global imports ([598c717](https://github.com/Esposter/Esposter/commit/598c7173d577028471c090e7b1b1fce63a67d35e))

## [2.34.2](https://github.com/Esposter/Esposter/compare/v2.34.1...v2.34.2) (2026-07-05)

### Bug Fixes

* tests and types ([67fc659](https://github.com/Esposter/Esposter/commit/67fc6595f40dce01037dee4f1ee5c703b486d26a))

## [2.34.1](https://github.com/Esposter/Esposter/compare/v2.34.0...v2.34.1) (2026-07-04)

### Bug Fixes

* lint warnings ([0f5ba91](https://github.com/Esposter/Esposter/commit/0f5ba91bab503102af6772f53cf19eeb6efe3315))

# [2.34.0](https://github.com/Esposter/Esposter/compare/v2.33.0...v2.34.0) (2026-07-04)

**Note:** Version bump only for package @esposter/configuration

# [2.33.0](https://github.com/Esposter/Esposter/compare/v2.32.1...v2.33.0) (2026-07-03)

### Bug Fixes

* cleanup debug logs ([fa0a35d](https://github.com/Esposter/Esposter/commit/fa0a35daae80aadf3d32745aec9b4e5c165cc614))

## [2.32.1](https://github.com/Esposter/Esposter/compare/v2.32.0...v2.32.1) (2026-07-01)

**Note:** Version bump only for package @esposter/configuration

# [2.32.0](https://github.com/Esposter/Esposter/compare/v2.31.1...v2.32.0) (2026-07-01)

### Features

* fixed-iteration benchmark runner for machine-stable results ([6be4473](https://github.com/Esposter/Esposter/commit/6be4473066c634fd57ab854c59175316d24f9dde))

## [2.31.1](https://github.com/Esposter/Esposter/compare/v2.31.0...v2.31.1) (2026-06-25)

**Note:** Version bump only for package @esposter/configuration

# [2.31.0](https://github.com/Esposter/Esposter/compare/v2.30.0...v2.31.0) (2026-06-25)

### Bug Fixes

* lint ([594135c](https://github.com/Esposter/Esposter/commit/594135c537ffbdf8dd856437fd9cab37c3fa2905))
* snapshot ([23eeaa5](https://github.com/Esposter/Esposter/commit/23eeaa5de540983ba42dcdcdffe53ae1cfaa756d))

### Features

* add CodSpeed hosted benchmarking dashboard ([28efb0e](https://github.com/Esposter/Esposter/commit/28efb0e92eeb7865be9a54f52e25049dc08510fd))

# [2.30.0](https://github.com/Esposter/Esposter/compare/v2.29.0...v2.30.0) (2026-06-24)

### Bug Fixes

* lint ([d3f4f0c](https://github.com/Esposter/Esposter/commit/d3f4f0c40fb00cea162eef682eb35a113564eebe))
* wip ([b0aa40f](https://github.com/Esposter/Esposter/commit/b0aa40fc4865554a7ed6f3cb6b172409dcc0bfc8))

### Features

* shared-node bench reporter + migrate benches to vitest bench ([0e39cf7](https://github.com/Esposter/Esposter/commit/0e39cf713eea30d36d50879ba4d56a6bf00fe73e))

# [2.29.0](https://github.com/Esposter/Esposter/compare/v2.28.0...v2.29.0) (2026-06-21)

### Bug Fixes

* lint ([2c6623b](https://github.com/Esposter/Esposter/commit/2c6623b13812eabd091554ed9ee7e8f796979459))
* lint ([7f859de](https://github.com/Esposter/Esposter/commit/7f859deb27ee2043c70e7135fa55e4c1741f0820))
* lint + comments etc ([13de898](https://github.com/Esposter/Esposter/commit/13de898e802444afc16acd33145538c9034727ea))
* unifying vitest ([8e3e6bf](https://github.com/Esposter/Esposter/commit/8e3e6bf186a7fecbd3054cf5b9e80e5763d3c8b0))

### Features

* Add github resources ([81f1c0c](https://github.com/Esposter/Esposter/commit/81f1c0c0677321943fccd9c486332b549d756334))
* **infra:** finalize GitHub provider (v12) and harden repo settings ([76c6d98](https://github.com/Esposter/Esposter/commit/76c6d982bde4edf2c1c1319a53488c658e77720f))

### Performance Improvements

* fix lint + optimize ([0756cc6](https://github.com/Esposter/Esposter/commit/0756cc6f5fc6b2f067959cd484631a45d6e1ee00))

# [2.28.0](https://github.com/Esposter/Esposter/compare/v2.27.0...v2.28.0) (2026-06-14)

### Bug Fixes

* more tests + refactors ([4d060ba](https://github.com/Esposter/Esposter/commit/4d060bae8b00eeb8bfde2515ecac1a9b928bf85e))
* snapshots and dev env for now ([c774f1c](https://github.com/Esposter/Esposter/commit/c774f1c58f72f5274c74bc97eca204d30bbc09ee))
* tests ([25e6eda](https://github.com/Esposter/Esposter/commit/25e6edae501249b79b86401e7e65b93de1ab3cd6))
* vue build ([8acf1fb](https://github.com/Esposter/Esposter/commit/8acf1fb24b551f51a7803017770a5cbb4ed13d53))

### Performance Improvements

* snapshot mock db so we save huge amounts of wasted testing time ([dddd69a](https://github.com/Esposter/Esposter/commit/dddd69aee7c57f1a92490fd70c2fc7b77d02fe05))

# [2.27.0](https://github.com/Esposter/Esposter/compare/v2.26.0...v2.27.0) (2026-06-05)

### Bug Fixes

* deps wip ([3c6f204](https://github.com/Esposter/Esposter/commit/3c6f2048a3bc56abc7422e07eaca17dedd6f30e6))
* snapshot ([ab17d12](https://github.com/Esposter/Esposter/commit/ab17d1201b2bdee2d46711147b7f1fdb385fe1e8))
* ts6 ([a0e8448](https://github.com/Esposter/Esposter/commit/a0e84485b2ff8c50b8511a86f71006bbeb71d382))
* vite ([42c1162](https://github.com/Esposter/Esposter/commit/42c1162627ddf6b71047bfe7b7f708c127a983a2))

### Features

* upgrade to ts6 and unplugin-dts v1.0.2 ([adcba0e](https://github.com/Esposter/Esposter/commit/adcba0e5c651643044c543c1f35f52b68d391a37))

# [2.26.0](https://github.com/Esposter/Esposter/compare/v2.25.0...v2.26.0) (2026-06-01)

### Bug Fixes

* add file ([380c1ce](https://github.com/Esposter/Esposter/commit/380c1ce1553a205ec85adb8ff1eee2a7ac1276cb))
* add isWindows check ([2b101a5](https://github.com/Esposter/Esposter/commit/2b101a5b8d67bb0751d1c7ef01b0253e6aef8190))
* cleanup vitest config to also be shared package ([8c9e5c6](https://github.com/Esposter/Esposter/commit/8c9e5c6a9e2573485c899db3ccaf3b71f0320fe1))
* format + perms ([5231b9a](https://github.com/Esposter/Esposter/commit/5231b9a3ec19477ee70573477273d7ba312d3659))
* isomorphic bring back ([438b35c](https://github.com/Esposter/Esposter/commit/438b35cbb37ad558f014d9161d83e4e83e46c8cf))
* lint ([2e3a7d9](https://github.com/Esposter/Esposter/commit/2e3a7d9dcf2a85dda4963c27c54ec7d32d44bd73))
* lint ([a1c7d4c](https://github.com/Esposter/Esposter/commit/a1c7d4c98f6c8e20185935f8981db4d9bbc68076))
* lint and test snapshots to include linux ([2389fbc](https://github.com/Esposter/Esposter/commit/2389fbc9f692c65fcff37f5e4e766af6b3e3f722))
* make all [@esposter](https://github.com/esposter) internal packages external ([58dd2c1](https://github.com/Esposter/Esposter/commit/58dd2c1f789e6757e27a59e2e0e31f674866f730))
* remove node and plugins and use web native APIs ([a7d80a2](https://github.com/Esposter/Esposter/commit/a7d80a2d535231e8c989b82db25329817eca43fe))
* snapshot ([ddd5db0](https://github.com/Esposter/Esposter/commit/ddd5db08528104c8e4e445381139f0d516af0582))
* tests ([6b3c0e9](https://github.com/Esposter/Esposter/commit/6b3c0e99f921fa7e7528d83e9f89772b40127765))
* tsconfig ([976e797](https://github.com/Esposter/Esposter/commit/976e79781ed30784a59412aa44c1af8f33ebe4fa))
* tsconfig ([3f0f079](https://github.com/Esposter/Esposter/commit/3f0f0792781048f769967d9eced7dd7300293320))
* vitest config ts ([204792c](https://github.com/Esposter/Esposter/commit/204792cec21bf26495477d793f106dbd99f84ce6))
* wip tests ([87dcb4d](https://github.com/Esposter/Esposter/commit/87dcb4db2a8b0b2d3de7d9eca87d6daab9a47056))

### Features

* Add dep graph ([cfcaa09](https://github.com/Esposter/Esposter/commit/cfcaa0919e530ab4c7046e59ba00b95cb6cc5132))
* Add dts bundle size tests ([dfc255a](https://github.com/Esposter/Esposter/commit/dfc255a50259cc6364b6edd97dcd5403c775aa1d))
* Add remaining bundle tests ([d9b0f1a](https://github.com/Esposter/Esposter/commit/d9b0f1a0cd27ac92e8921bc23e0ed0ddcf337a1d))

# [2.25.0](https://github.com/Esposter/Esposter/compare/v2.24.0...v2.25.0) (2026-05-21)

### Bug Fixes

* allow own app builds and remove unnecessary config ts files ([e2e55a9](https://github.com/Esposter/Esposter/commit/e2e55a971775bce3c53418342a0ccb2ebf9c6537))
* types ([f628133](https://github.com/Esposter/Esposter/commit/f62813395668127f7e2cde48093bb1021a5f2d89))

# [2.24.0](https://github.com/Esposter/Esposter/compare/v2.23.0...v2.24.0) (2026-05-15)

### Bug Fixes

* tests ([ef2fa28](https://github.com/Esposter/Esposter/commit/ef2fa288910a7e5b53651e92a368b411fbbdfe82))

# [2.23.0](https://github.com/Esposter/Esposter/compare/v2.22.0...v2.23.0) (2026-05-07)

### Bug Fixes

* lint ([aefc823](https://github.com/Esposter/Esposter/commit/aefc8235dcce421041f9cd050fd916b9619c3a15))
* lint wip ([53f7f9e](https://github.com/Esposter/Esposter/commit/53f7f9e59d29a0120f261ac9c115caf88f78d50f))

### Features

* error handling wip ([74b7969](https://github.com/Esposter/Esposter/commit/74b796949376815f1f54982b7fc52d69bf31986f))
* upgrade to phaser 4 rex plugins ([88def4f](https://github.com/Esposter/Esposter/commit/88def4f478fe9c27d6b6548725c0d00de52ac0e0))

# [2.22.0](https://github.com/Esposter/Esposter/compare/v2.21.0...v2.22.0) (2026-04-28)

### Bug Fixes

* add types ([4e939f6](https://github.com/Esposter/Esposter/commit/4e939f638a1c692f0eca92bf47ca489f6f6bcdfc))

* move to db-mock package ([2df4164](https://github.com/Esposter/Esposter/commit/2df416413bb4385f050c81213193bff200f24a66))

# [2.21.0](https://github.com/Esposter/Esposter/compare/v2.20.0...v2.21.0) (2026-04-15)

### Features

* slash command params chip ([458dfbb](https://github.com/Esposter/Esposter/commit/458dfbbfd5a0e01727c9fc7d985e11c66eea8e4f))

# [2.20.0](https://github.com/Esposter/Esposter/compare/v2.19.2...v2.20.0) (2026-03-29)

### Bug Fixes

* add back rule since oxfmt enables it ([bd3717f](https://github.com/Esposter/Esposter/commit/bd3717f9a26290e025df141926b48e500aa978a7))

* cleanup types ([e323410](https://github.com/Esposter/Esposter/commit/e3234109352839da2a538a97687be08240c3cce5))

* edit name ([16ccadc](https://github.com/Esposter/Esposter/commit/16ccadc77d0c2247252131ab0544427dbd61176c))

* format + fix up some ignores ([6cd632f](https://github.com/Esposter/Esposter/commit/6cd632ff672ad8e0adee51b42cb6f6925f894b96))

* ignore md files ([d2255bb](https://github.com/Esposter/Esposter/commit/d2255bb2214428ccd4b39f8f53dd9d467bfe8f35))

* lint ([8e76d68](https://github.com/Esposter/Esposter/commit/8e76d689953131beb15892d20747efebbf819fea))

* lint ([7e81f71](https://github.com/Esposter/Esposter/commit/7e81f7145c3a052c273c2a06cbfe5a275985876e))

* lint ([2805841](https://github.com/Esposter/Esposter/commit/2805841bf558fa7a564275934d3e91afa8d3d52e))

* lint and remove unnecessary options ([619dac8](https://github.com/Esposter/Esposter/commit/619dac87654a95fc5c58d75c04999cd116f4e93d))

* lint, ignore md files ([c6edd09](https://github.com/Esposter/Esposter/commit/c6edd097f365ff168ab3755b28845b5ba403931e))

* override html self closing ([a2a6ee7](https://github.com/Esposter/Esposter/commit/a2a6ee712c2fe1d2baeb4274dbfc0937de4e093f))

* put options in root ([920882f](https://github.com/Esposter/Esposter/commit/920882f58743ab23cfbce541d33de521dbe326ef))

* remove unnecessary self closing tags ([b8d0e63](https://github.com/Esposter/Esposter/commit/b8d0e6372ca66d380646eafbfa7e8a3078b6575e))

* renames ([83abc7f](https://github.com/Esposter/Esposter/commit/83abc7fe92213c024702ce8668cb321b287bb017))

* types ([77147d6](https://github.com/Esposter/Esposter/commit/77147d616ac90f4b56ee2444f54bdce32ae89b0d))

* update oxlintrc options ([1375d2d](https://github.com/Esposter/Esposter/commit/1375d2d0635a1c882d87f12831b1f10920fc282c))

### Features

* Add oxlint type aware ([eb40e2d](https://github.com/Esposter/Esposter/commit/eb40e2d7da8c606c66053582284264e0fb3a2592))

* Add vue-phaserjs tests ([cd2100f](https://github.com/Esposter/Esposter/commit/cd2100f5c7fd98c8932a48f22f5601d1bba6a905))

* migrate to oxfmt ([e7a0212](https://github.com/Esposter/Esposter/commit/e7a0212f9ec18d7193c96cc6069ac6ecf168e8bb))

* migrate to unplugin-dts ([fddd059](https://github.com/Esposter/Esposter/commit/fddd0593fa0ab3edb8ddf0c969222fef87c7c639))

* switch to tsgo ([3137e2f](https://github.com/Esposter/Esposter/commit/3137e2f068cf03eb13c93e108736b034fbf9cea5))

* switch to tsgo ([1e504b3](https://github.com/Esposter/Esposter/commit/1e504b3a6ce5144dadbdd9bc543018a35e7b6808))

## [2.19.2](https://github.com/Esposter/Esposter/compare/v2.19.1...v2.19.2) (2026-02-05)

**Note:** Version bump only for package @esposter/configuration

## [2.19.1](https://github.com/Esposter/Esposter/compare/v2.19.0...v2.19.1) (2026-02-05)

**Note:** Version bump only for package @esposter/configuration

# [2.19.0](https://github.com/Esposter/Esposter/compare/v2.18.2...v2.19.0) (2026-02-05)

### Bug Fixes

* finally fix up all type issues ([179e963](https://github.com/Esposter/Esposter/commit/179e9639f3cfdf05e08aff88e4844748158f0a1c))

* lint ([cbe435c](https://github.com/Esposter/Esposter/commit/cbe435cd043ed53734efac8ae72058434ee2869b))

* lint ([e9c15a4](https://github.com/Esposter/Esposter/commit/e9c15a42d958fbc960ba343822808cd1ab6c92b3))

* lint ([37dc547](https://github.com/Esposter/Esposter/commit/37dc5471141f1823c88b522ae7c9083843b562e6))

* lint ([735fdaf](https://github.com/Esposter/Esposter/commit/735fdafcfae087a1325de4688342fbe4d92f2350))

* lint rule name ([cf238a9](https://github.com/Esposter/Esposter/commit/cf238a9cc7b6049edbd7d7e62e9c0ab335abc190))

* oxlint ([3df2ec1](https://github.com/Esposter/Esposter/commit/3df2ec1ad17f36d77780656e27d3034cd3ac32de))

* plugins + getEventName ([543b801](https://github.com/Esposter/Esposter/commit/543b801c7b11acde7081334b68bcf07b1786f7be))

* turn off rule ([0a8a5a6](https://github.com/Esposter/Esposter/commit/0a8a5a60f46178198e5063abdaa84bf02958919a))

* update rolldown-plugin-dts and remove resolve option ([251fe7d](https://github.com/Esposter/Esposter/commit/251fe7d7811121e514fcadaafeafd20a6460dca4))

### Features

* migrate to unplugin-dts ([2bedfa3](https://github.com/Esposter/Esposter/commit/2bedfa301872a9c371434e1a061e27757129609d))

* update eslint plugin perfectionist ([83ac04f](https://github.com/Esposter/Esposter/commit/83ac04f92b2c2e23d5fbbd1256658c431e0933ef))

## [2.18.2](https://github.com/Esposter/Esposter/compare/v2.18.1...v2.18.2) (2025-12-10)

**Note:** Version bump only for package @esposter/configuration

## [2.18.1](https://github.com/Esposter/Esposter/compare/v2.18.0...v2.18.1) (2025-12-10)

**Note:** Version bump only for package @esposter/configuration

# [2.18.0](https://github.com/Esposter/Esposter/compare/v2.17.0...v2.18.0) (2025-12-10)

### Bug Fixes

* revert vue rule, the issue is with the vue parser most likely ([732da00](https://github.com/Esposter/Esposter/commit/732da00b426248b6e1cd670b67a246d604a579b5))

* turn off time-consuming rule ([3033838](https://github.com/Esposter/Esposter/commit/3033838b2bae9630018f38af0aacd0dc85bd41bb))

### Features

* Migrate to builtin tsconfig paths ([48ba88e](https://github.com/Esposter/Esposter/commit/48ba88ea854157a6c9bde3d99f2f5f6757b85984))

# [2.17.0](https://github.com/Esposter/Esposter/compare/v2.16.0...v2.17.0) (2025-11-03)

### Bug Fixes

* lint ([bdbac7f](https://github.com/Esposter/Esposter/commit/bdbac7fa5e14b2ff333c897fed653090b1a9f975))

* webhook to be based on room id ([4f0a701](https://github.com/Esposter/Esposter/commit/4f0a7019cad8061bff1077711ff708434cb56283))

### Features

* Add json eslint plugin for now as backup ([28f73f3](https://github.com/Esposter/Esposter/commit/28f73f3238a793f5273b06104c884d8be9b71201))

# [2.16.0](https://github.com/Esposter/Esposter/compare/v2.15.1...v2.16.0) (2025-10-19)

### Bug Fixes

* cleanup pkgs and make parse-tmx a bit more browser-friendly ([ebd4702](https://github.com/Esposter/Esposter/commit/ebd47024e2f0676511b5971833935e90b3789ed9))

### Performance Improvements

* externalise common packages to minimize space ([62b4756](https://github.com/Esposter/Esposter/commit/62b475665ee55ec26f6a698c97df8bd60dd31723))

## [2.15.1](https://github.com/Esposter/Esposter/compare/v2.15.0...v2.15.1) (2025-10-10)

**Note:** Version bump only for package @esposter/configuration

# [2.15.0](https://github.com/Esposter/Esposter/compare/v2.14.0...v2.15.0) (2025-10-09)

### Bug Fixes

* add back json eslint, know the issue now was just imports ([8aeb3f1](https://github.com/Esposter/Esposter/commit/8aeb3f140ecae8f3f8f25fb726593c93351a8c27))

* bundle libs that are in node to be in node platform ([92c3875](https://github.com/Esposter/Esposter/commit/92c38752e6d5e2a481f0a2107d7143e00fe4e14d))

* ignore massive json files ([352092b](https://github.com/Esposter/Esposter/commit/352092b9951288ede10480d202953b2af4d7d9bc))

* lib of ts ([3ee0e66](https://github.com/Esposter/Esposter/commit/3ee0e66a3e188178f3cef88d19832f0b781107fa))

* lint ([437f01f](https://github.com/Esposter/Esposter/commit/437f01f31e381d85717db8e97b5e29d516bf92d8))

* lint ([19c81d7](https://github.com/Esposter/Esposter/commit/19c81d7ba3254365d5d7f00dd384e736d56449fc))

* lint ([8094cb7](https://github.com/Esposter/Esposter/commit/8094cb7c11331bc571ff24954867f319b1c58c05))

* lint and plugins ([402e1fc](https://github.com/Esposter/Esposter/commit/402e1fc09ec98e74f91f05593892a80a1f7b16e4))

* migrate to eslint defineConfig ([4c03b14](https://github.com/Esposter/Esposter/commit/4c03b1485604a24ef404c7bc0452ef6ab82e0f57))

* package json ([f3fbfed](https://github.com/Esposter/Esposter/commit/f3fbfedc9772b653d34b2f2621d9dbf2612c3bd1))

* remove eslint json, too slow sadly ([79bd318](https://github.com/Esposter/Esposter/commit/79bd318acbde1beca27eb86f23a94251b73ad5d7))

* remove extends ([19affaf](https://github.com/Esposter/Esposter/commit/19affaf0581e4763f14ad8a6b7879b05c63fe5e8))

* remove external ([0f546f9](https://github.com/Esposter/Esposter/commit/0f546f9ba1de7b8c80b7018e617d7154c5690ff4))

* remove json eslint for now ([aa2502d](https://github.com/Esposter/Esposter/commit/aa2502ded0fbc60f6c272bc70e7af15ed7d69912))

* remove unnecessary rule ([f44766d](https://github.com/Esposter/Esposter/commit/f44766d24c315f9b3b02b34293a789e47cee21a1))

* satisfy type ([2bdf82a](https://github.com/Esposter/Esposter/commit/2bdf82a592fcbd3cce48753758fda8bb3e6ea8ae))

* set azure functions pkg to be external ([9de5853](https://github.com/Esposter/Esposter/commit/9de58539771a3c781d284238ec11139d1d59ddf2))

* some unused vars ([e90ade6](https://github.com/Esposter/Esposter/commit/e90ade69d806b11879cdfe9dd01d1684696be916))

* tsconfig ([7fc2c46](https://github.com/Esposter/Esposter/commit/7fc2c4655f6c6b559c5b9f7e773b11957c4f8891))

* tsconfig ([024e507](https://github.com/Esposter/Esposter/commit/024e5075519528486f3c8325b7e8b530664fa441))

* types and lint ([6518c40](https://github.com/Esposter/Esposter/commit/6518c40541d214b22d72e691fbc1aeba56623c70))

* use isolated tsconfig ([665b7c2](https://github.com/Esposter/Esposter/commit/665b7c2964f0c36f60564eae3c3e79fcf630c709))

### Features

* Add eslint json + refactor common configs ([ae32da9](https://github.com/Esposter/Esposter/commit/ae32da903db702cab19004a1993f0398a78c2f0d))

* move db schema to package ([39895ca](https://github.com/Esposter/Esposter/commit/39895cab56fbe31d35f6178e2cdd7e5bf0a37ab7))

# [2.14.0](https://github.com/Esposter/Esposter/compare/v2.13.1...v2.14.0) (2025-09-14)

### Bug Fixes

* switch back to vite plugin dts ([52c9546](https://github.com/Esposter/Esposter/commit/52c9546cfa230916137767fb734b0138c19d043b))

## [2.13.1](https://github.com/Esposter/Esposter/compare/v2.13.0...v2.13.1) (2025-08-31)

**Note:** Version bump only for package @esposter/configuration

# [2.13.0](https://github.com/Esposter/Esposter/compare/v2.12.0...v2.13.0) (2025-08-31)

### Bug Fixes

* migrate to floating ui ([9cbb7f5](https://github.com/Esposter/Esposter/commit/9cbb7f591555605ac6360482188138a222302326))

* pin oxlint to v1.11.2 for now ([95d229b](https://github.com/Esposter/Esposter/commit/95d229be7db767d5cca616d1b772a529f4077de5))

# [2.12.0](https://github.com/Esposter/Esposter/compare/v2.11.0...v2.12.0) (2025-08-15)

**Note:** Version bump only for package @esposter/configuration

# [2.11.0](https://github.com/Esposter/Esposter/compare/v2.10.0...v2.11.0) (2025-08-11)

**Note:** Version bump only for package @esposter/configuration

# [2.10.0](https://github.com/Esposter/Esposter/compare/v2.9.0...v2.10.0) (2025-08-10)

### Bug Fixes

* lint ([c439748](https://github.com/Esposter/Esposter/commit/c43974847f2615160db145921858e05caf328f78))

* lint ([94d10dc](https://github.com/Esposter/Esposter/commit/94d10dc22e222676e8eb7208bcf7c548252c98d8))

* use get element by id, better API ([8186414](https://github.com/Esposter/Esposter/commit/8186414f0df5294e47b76c29d93a43811038c7b5))

* vue dts ([cb01c86](https://github.com/Esposter/Esposter/commit/cb01c8602da3d0ad10c01972ac77e5fd2c010964))

# [2.9.0](https://github.com/Esposter/Esposter/compare/v2.8.1...v2.9.0) (2025-07-19)

### Features

* Migrate to unplugin-dts ([53ac323](https://github.com/Esposter/Esposter/commit/53ac323c677bc0a1c35c27be77785cb4a9207d20))

## [2.8.1](https://github.com/Esposter/Esposter/compare/v2.8.0...v2.8.1) (2025-07-09)

**Note:** Version bump only for package @esposter/configuration

# [2.8.0](https://github.com/Esposter/Esposter/compare/v2.7.0...v2.8.0) (2025-07-09)

**Note:** Version bump only for package @esposter/configuration

# [2.7.0](https://github.com/Esposter/Esposter/compare/v2.6.0...v2.7.0) (2025-07-09)

### Bug Fixes

* links ([54b8d18](https://github.com/Esposter/Esposter/commit/54b8d1892eb340a7150286306a5d8ea44a0e0a43))

* readme + homepage ([15ea752](https://github.com/Esposter/Esposter/commit/15ea7529278f0cd82ceefc261baf0d232752c51e))

### Features

* Add azure-mock library ([7391d18](https://github.com/Esposter/Esposter/commit/7391d1822b7fc6249efc58f041e2c99fb77cef5c))

# [2.6.0](https://github.com/Esposter/Esposter/compare/v2.5.0...v2.6.0) (2025-07-09)

### Bug Fixes

* lint ([4c6e7b1](https://github.com/Esposter/Esposter/commit/4c6e7b11cf23b3aed2441fc12c07a07fa965d772))

* tsconfig ([693ad43](https://github.com/Esposter/Esposter/commit/693ad4368c17463865199e91ca9ea7df0ede0ded))

### Features

* Add oxlint rules to prep eslint migration later in the future ([45d8b00](https://github.com/Esposter/Esposter/commit/45d8b00c2223a92d937dc0734ff8702661c9882c))

### Performance Improvements

* disable time-consuming lint rules ([5a4c8b4](https://github.com/Esposter/Esposter/commit/5a4c8b4927a63c559cbaa1ae755045d996329b12))

# [2.5.0](https://github.com/Esposter/Esposter/compare/v2.4.1...v2.5.0) (2025-06-19)

### Bug Fixes

* Add oxlint files to turn off eslint ones ([bdc7aed](https://github.com/Esposter/Esposter/commit/bdc7aed1dfab9d0c8527588cec61a7eb073aa523))

* add withNuxt ([27cc5fc](https://github.com/Esposter/Esposter/commit/27cc5fc31bf5a7ae22a33e33bd9d7cf047afb8c8))

* lint + add base emoji tests ([7bee7b7](https://github.com/Esposter/Esposter/commit/7bee7b74c446ff456896145f36450383a8dc89b6))

* oxlint rules ([21d749d](https://github.com/Esposter/Esposter/commit/21d749d390fb30c86e285ed1d10e453cdb6d1fed))

### Performance Improvements

* Add oxlint ([2e92e38](https://github.com/Esposter/Esposter/commit/2e92e38522ba45bc223543e714010567aee6a0b2))

## [2.4.1](https://github.com/Esposter/Esposter/compare/v2.4.0...v2.4.1) (2025-05-28)

**Note:** Version bump only for package @esposter/configuration

# [2.4.0](https://github.com/Esposter/Esposter/compare/v2.3.0...v2.4.0) (2025-05-23)

### Features

* Add creating survey response ([dc70787](https://github.com/Esposter/Esposter/commit/dc70787c1822c879120af07526d58ca16cbdaa36))

# [2.3.0](https://github.com/Esposter/Esposter/compare/v2.2.1...v2.3.0) (2025-05-16)

**Note:** Version bump only for package @esposter/configuration

## [2.2.1](https://github.com/Esposter/Esposter/compare/v2.2.0...v2.2.1) (2025-05-14)

**Note:** Version bump only for package @esposter/configuration

# [2.2.0](https://github.com/Esposter/Esposter/compare/v2.1.0...v2.2.0) (2025-05-14)

### Bug Fixes

* add is preview to file container as well ([8585f26](https://github.com/Esposter/Esposter/commit/8585f26458f0e0e434d2ec0069f7a09b175a8f6e))

* floating promises ([7abd187](https://github.com/Esposter/Esposter/commit/7abd18741481fd448d45f6cf3c667caf93484ec1))

* lint ([a9472bd](https://github.com/Esposter/Esposter/commit/a9472bd1ffd8df63a9cd5a3988efc3a7c4657101))

* **lint:** turn off unnecessary rule ([9356141](https://github.com/Esposter/Esposter/commit/935614148c9f67e570805039e437cea89270cf82))

* remove unnecessary reporter ([2f20994](https://github.com/Esposter/Esposter/commit/2f20994a349288de12a81a8bc8001d7e9250e5ea))

* some lint rules ([1c049c2](https://github.com/Esposter/Esposter/commit/1c049c21cc7991723cb8608ea6732526c1c6904e))

### Features

* **test:** Add remaining comment endpoint tests ([78991e7](https://github.com/Esposter/Esposter/commit/78991e79a247ae365fff8c1017dee1a762e12618))

# [2.1.0](https://github.com/Esposter/Esposter/compare/v2.0.0...v2.1.0) (2025-04-25)

### Bug Fixes

* ctirc ([7e87801](https://github.com/Esposter/Esposter/commit/7e8780136b764998c4e3b17deb60f71fe9c3bf58))

* move vite-tsconfig-paths to root ([0af9b92](https://github.com/Esposter/Esposter/commit/0af9b921733824e3ec9f7a76b99432932088b1b9))

* remove rolldown plugin node polyfills for now ([5a792c7](https://github.com/Esposter/Esposter/commit/5a792c7c846f22aa1f1d67d9c379a8a202e17acc))

* specific tsconfig files to check ([32387e5](https://github.com/Esposter/Esposter/commit/32387e5ee456c857c9857dfc990f698d807f2537))

* specific tsconfig files to check ([d8533ef](https://github.com/Esposter/Esposter/commit/d8533ef18eea04854ab665e93f3a422b95ca6ebc))

### Features

* Add shared vitest.config and add basic test for parse-tmx ([5953090](https://github.com/Esposter/Esposter/commit/5953090532f3457647aec85cc2df3351a7689183))

### Performance Improvements

* remove unnecessary vite plugin node polyfills ([dfb299e](https://github.com/Esposter/Esposter/commit/dfb299e975a25f46b38136bcf8b04b6fe38c1a8d))

# [2.0.0](https://github.com/Esposter/Esposter/compare/v1.42.3...v2.0.0) (2025-04-19)

**Note:** Version bump only for package @esposter/configuration

## [1.42.3](https://github.com/Esposter/Esposter/compare/v1.42.2...v1.42.3) (2025-04-19)

**Note:** Version bump only for package @esposter/configuration

## [1.42.2](https://github.com/Esposter/Esposter/compare/v1.42.1...v1.42.2) (2025-04-19)

**Note:** Version bump only for package @esposter/configuration

## [1.42.1](https://github.com/Esposter/Esposter/compare/v1.42.0...v1.42.1) (2025-04-19)

**Note:** Version bump only for package @esposter/configuration

# [1.42.0](https://github.com/Esposter/Esposter/compare/v1.41.0...v1.42.0) (2025-04-19)

### Bug Fixes

* add eslint ([948ce6c](https://github.com/Esposter/Esposter/commit/948ce6c29136cb497ef71b8e4e60af299fe41b0f))

* add resolve tsConfig for dts ([d623f62](https://github.com/Esposter/Esposter/commit/d623f6207ede56cb19daf10a141dea9362a51454))

* add trying to resolve tsconfig ([594e874](https://github.com/Esposter/Esposter/commit/594e8746663057c3bd97f935d84226f35546b2f1))

* format ([403fb3c](https://github.com/Esposter/Esposter/commit/403fb3c9782c32f2a6980be73848587061a7b4da))

* should try and use build tsconfig ([3d5ab1f](https://github.com/Esposter/Esposter/commit/3d5ab1f391ecd5c9504f25713ed9a6d75cfaf9b6))

* update rolldown-plugin-dts to resolve external lib types ([ec85376](https://github.com/Esposter/Esposter/commit/ec8537604995279c0a97bd501410a6cf8867e6d9))

### Features

* Add polyfills ([f2e60ba](https://github.com/Esposter/Esposter/commit/f2e60baa41aacdf1d0f49ecfe0876312c7ad8f12))

* Add tsconfig.json at root to enable complete devtooling with eslint + tsconfig across the whole monorepo in both packages and at the root for scripts ([5b1e48c](https://github.com/Esposter/Esposter/commit/5b1e48c742a023852a7ab1ed5a53f2400228be20))

* Change to use symlinks ([6efc67a](https://github.com/Esposter/Esposter/commit/6efc67a13aa2aec0b3d2b494a857095106b9ad44))

* try migrate to rolldown ([378d3ff](https://github.com/Esposter/Esposter/commit/378d3ffff8f4e79675eb7956dadfb61d2c0f809e))

# [1.41.0](https://github.com/Esposter/Esposter/compare/v1.40.0...v1.41.0) (2025-04-06)

**Note:** Version bump only for package @esposter/configuration

# [1.40.0](https://github.com/Esposter/Esposter/compare/v1.39.0...v1.40.0) (2025-03-31)

**Note:** Version bump only for package @esposter/configuration

# [1.39.0](https://github.com/Esposter/Esposter/compare/v1.38.1...v1.39.0) (2025-03-28)

### Bug Fixes

* add back no-deprecated check & add vue expect errors ([0a70edb](https://github.com/Esposter/Esposter/commit/0a70edbc48737b7f668fe6fc6744010633e7aa6a))

* input hanging workaround + migrate in plugin instead ([c679635](https://github.com/Esposter/Esposter/commit/c679635d2d95320ae5d18dfb92ac313eab4fc026))

## [1.38.1](https://github.com/Esposter/Esposter/compare/v1.38.0...v1.38.1) (2025-03-12)

**Note:** Version bump only for package @esposter/configuration

# [1.38.0](https://github.com/Esposter/Esposter/compare/v1.37.1...v1.38.0) (2025-03-12)

**Note:** Version bump only for package @esposter/configuration

## [1.37.1](https://github.com/Esposter/Esposter/compare/v1.37.0...v1.37.1) (2025-02-15)

**Note:** Version bump only for package @esposter/configuration

# [1.37.0](https://github.com/Esposter/Esposter/compare/v1.35.0...v1.37.0) (2025-02-15)

### Bug Fixes

* linting rules ([41249de](https://github.com/Esposter/Esposter/commit/41249de7e766fc9cf334ba69b7bc9ce07497bd17))

* move single-use packages to their own package folder and build with rollup ([b8970e4](https://github.com/Esposter/Esposter/commit/b8970e4f4eb5872944693ebd73a75cd28ca4b94e))

# [1.35.0](https://github.com/Esposter/Esposter/compare/v1.34.0...v1.35.0) (2025-02-08)

**Note:** Version bump only for package @esposter/configuration

# [1.34.0](https://github.com/Esposter/Esposter/compare/v1.33.0...v1.34.0) (2025-01-23)

### Bug Fixes

* typescript eslint ([141b4e2](https://github.com/Esposter/Esposter/commit/141b4e217984fb3ebcb9a9b1cbce770e92100f50))

# [1.33.0](https://github.com/Esposter/Esposter/compare/v1.32.0...v1.33.0) (2025-01-14)

**Note:** Version bump only for package @esposter/configuration

# [1.32.0](https://github.com/Esposter/Esposter/compare/v1.31.0...v1.32.0) (2025-01-03)

**Note:** Version bump only for package @esposter/configuration

# [1.31.0](https://github.com/Esposter/Esposter/compare/v1.30.0...v1.31.0) (2024-12-06)

**Note:** Version bump only for package @esposter/configuration

# [1.30.0](https://github.com/Esposter/Esposter/compare/v1.29.2...v1.30.0) (2024-11-28)

**Note:** Version bump only for package @esposter/configuration

## [1.29.2](https://github.com/Esposter/Esposter/compare/v1.29.1...v1.29.2) (2024-11-27)

**Note:** Version bump only for package @esposter/configuration

## [1.29.1](https://github.com/Esposter/Esposter/compare/v1.29.0...v1.29.1) (2024-11-26)

**Note:** Version bump only for package @esposter/configuration

# [1.29.0](https://github.com/Esposter/Esposter/compare/v1.28.1...v1.29.0) (2024-11-26)

**Note:** Version bump only for package @esposter/configuration

## [1.28.1](https://github.com/Esposter/Esposter/compare/v1.28.0...v1.28.1) (2024-11-20)

**Note:** Version bump only for package @esposter/configuration

# [1.28.0](https://github.com/Esposter/Esposter/compare/v1.27.0...v1.28.0) (2024-11-16)

**Note:** Version bump only for package @esposter/configuration

# [1.27.0](https://github.com/Esposter/Esposter/compare/v1.26.0...v1.27.0) (2024-11-05)

### Bug Fixes

* overrides ([937ab6a](https://github.com/Esposter/Esposter/commit/937ab6aa893a5488502240a9d6f146c525cd499d))

# [1.26.0](https://github.com/Esposter/Esposter/compare/v1.25.0...v1.26.0) (2024-11-02)

**Note:** Version bump only for package @esposter/configuration

# [1.25.0](https://github.com/Esposter/Esposter/compare/v1.24.2...v1.25.0) (2024-10-22)

### Bug Fixes

* lint ([7bdea2f](https://github.com/Esposter/Esposter/commit/7bdea2f6b67423bfae6a4617faea2c5c50df10c9))

## [1.24.2](https://github.com/Esposter/Esposter/compare/v1.24.1...v1.24.2) (2024-10-17)

**Note:** Version bump only for package @esposter/configuration

## [1.24.1](https://github.com/Esposter/Esposter/compare/v1.24.0...v1.24.1) (2024-10-17)

### Bug Fixes

* lint ([99efc7e](https://github.com/Esposter/Esposter/commit/99efc7e8c074e2a66916c58c0ecc0a5c332becee))

# [1.24.0](https://github.com/Esposter/Esposter/compare/v1.23.0...v1.24.0) (2024-10-14)

### Bug Fixes

* lint ([6813e10](https://github.com/Esposter/Esposter/commit/6813e105c89767bca018b33f08d71635ee003b95))

### Features

* Add prettify tests ([7d740fe](https://github.com/Esposter/Esposter/commit/7d740fe6b7f73447df0b8ead66a77abe1034b4ad))

# [1.23.0](https://github.com/Esposter/Esposter/compare/v1.22.0...v1.23.0) (2024-10-08)

### Bug Fixes

* lint ([2b6c450](https://github.com/Esposter/Esposter/commit/2b6c4509c4ed32ea72b7eed0a64f409a1003bb1a))

* types ([56c2115](https://github.com/Esposter/Esposter/commit/56c2115249412c93334fcdab96fa6f9231d1759c))

* use  and fix up some [@vue-ignores](https://github.com/vue-ignores) ([e3ec037](https://github.com/Esposter/Esposter/commit/e3ec037f13c829130d0e0f968f95cb362e80d8d5))

# [1.22.0](https://github.com/Esposter/Esposter/compare/v1.21.5...v1.22.0) (2024-09-28)

### Bug Fixes

* lint ([7cf8e80](https://github.com/Esposter/Esposter/commit/7cf8e802d2ee7c86acecfdcf402d99e625580ca6))

* vitest lint ([f25a701](https://github.com/Esposter/Esposter/commit/f25a701da896e7a84abf7dde5d7681a71b178347))

## [1.21.5](https://github.com/Esposter/Esposter/compare/v1.21.4...v1.21.5) (2024-09-18)

**Note:** Version bump only for package @esposter/configuration

## [1.21.4](https://github.com/Esposter/Esposter/compare/v1.21.3...v1.21.4) (2024-09-18)

**Note:** Version bump only for package @esposter/configuration

## [1.21.3](https://github.com/Esposter/Esposter/compare/v1.21.2...v1.21.3) (2024-09-16)

### Bug Fixes

* Update dependencies + fix types ([e145bf8](https://github.com/Esposter/Esposter/commit/e145bf8c3b6b752df24c4d549017481206abecbf))

## [1.21.2](https://github.com/Esposter/Esposter/compare/v1.21.1...v1.21.2) (2024-09-14)

**Note:** Version bump only for package @esposter/configuration

## [1.21.1](https://github.com/Esposter/Esposter/compare/v1.21.0...v1.21.1) (2024-09-14)

**Note:** Version bump only for package @esposter/configuration

# [1.21.0](https://github.com/Esposter/Esposter/compare/v1.20.2...v1.21.0) (2024-09-14)

### Bug Fixes

* lint + settings types ([332ce48](https://github.com/Esposter/Esposter/commit/332ce484b19b9859b5cb2760e6635b96e6c708ed))

## [1.20.2](https://github.com/Esposter/Esposter/compare/v1.20.1...v1.20.2) (2024-09-13)

**Note:** Version bump only for package @esposter/configuration

## [1.20.1](https://github.com/Esposter/Esposter/compare/v1.20.0...v1.20.1) (2024-09-13)

**Note:** Version bump only for package @esposter/configuration

# [1.20.0](https://github.com/Esposter/Esposter/compare/v1.19.0...v1.20.0) (2024-09-13)

### Features

* Upgrade vue-tsc to v2 + enable same name shorthand + fix up workspace packages ([749c3c2](https://github.com/Esposter/Esposter/commit/749c3c2a8f99518460f624c80433fa7dae52326b))

# [1.19.0](https://github.com/Esposter/Esposter/compare/v1.18.0...v1.19.0) (2024-09-13)

**Note:** Version bump only for package @esposter/configuration

# [1.18.0](https://github.com/Esposter/Esposter/compare/v1.17.0...v1.18.0) (2024-09-13)

### Bug Fixes

* use text from lib instead because we can't map emits.. ([db57897](https://github.com/Esposter/Esposter/commit/db5789711a49b0d09c3c057fded3b7f46a2e1c9b))

### Features

* Added vue-phaser package ([af172cf](https://github.com/Esposter/Esposter/commit/af172cf7930b9d498b0c408b48307c6a04ff2fcd))

# [1.17.0](https://github.com/Esposter/Esposter/compare/v1.16.0...v1.17.0) (2024-08-07)

### Features

* Add moving monsters ([fe838a7](https://github.com/Esposter/Esposter/commit/fe838a72e6424e51f18ece3934bb25f072607ce6))

# [1.16.0](https://github.com/Esposter/Esposter/compare/v1.15.0...v1.16.0) (2024-08-01)

**Note:** Version bump only for package @esposter/configuration

# [1.15.0](https://github.com/Esposter/Esposter/compare/v1.14.0...v1.15.0) (2024-07-01)

### Features

* Support generating barrle files for vue ([62f4a06](https://github.com/Esposter/Esposter/commit/62f4a06f7c6e966d3bad0bcceb74f64f91f46451))

# [1.14.0](https://github.com/Esposter/Esposter/compare/v1.13.0...v1.14.0) (2024-06-27)

**Note:** Version bump only for package @esposter/configuration

# [1.13.0](https://github.com/Esposter/Esposter/compare/v1.12.0...v1.13.0) (2024-06-18)

**Note:** Version bump only for package @esposter/configuration

# [1.12.0](https://github.com/Esposter/Esposter/compare/v1.11.2...v1.12.0) (2024-06-08)

**Note:** Version bump only for package @esposter/configuration

## [1.11.2](https://github.com/Esposter/Esposter/compare/v1.11.1...v1.11.2) (2024-06-04)

**Note:** Version bump only for package @esposter/configuration

## [1.11.1](https://github.com/Esposter/Esposter/compare/v1.11.0...v1.11.1) (2024-06-04)

**Note:** Version bump only for package @esposter/configuration

# [1.11.0](https://github.com/Esposter/Esposter/compare/v1.10.0...v1.11.0) (2024-06-04)

### Bug Fixes

* build stuff + build d.ts ([d535d69](https://github.com/Esposter/Esposter/commit/d535d696a4273643ef9fddad6e4561f845838a07))

* sweet, vite plugin solves path issue ([7679eb4](https://github.com/Esposter/Esposter/commit/7679eb43f909bc7012f16875d2a1abfa9ffc1acd))

### Features

* Add vite pkg ([837a130](https://github.com/Esposter/Esposter/commit/837a1306a226e44b061a3f8a6c660e33dff99078))

* successfully used vue package ([5d1ac61](https://github.com/Esposter/Esposter/commit/5d1ac61970afe222f3841232e2225a88cf097b2b))

* Use mkcert plugin + add build stuff ([400c961](https://github.com/Esposter/Esposter/commit/400c961f5dcca03c38c43c8a92afd6b06824786a))

# [1.10.0](https://github.com/Esposter/Esposter/compare/v1.9.1...v1.10.0) (2024-05-28)

### Bug Fixes

* types ([10006ba](https://github.com/Esposter/Esposter/commit/10006ba656e85ff08470b158106daca5369daf6b))

## [1.9.1](https://github.com/Esposter/Esposter/compare/v1.9.0...v1.9.1) (2024-05-21)

**Note:** Version bump only for package @esposter/configuration

# [1.9.0](https://github.com/Esposter/Esposter/compare/v1.7.1...v1.9.0) (2024-05-20)

### Bug Fixes

* add back typescript plugin ([b33061f](https://github.com/Esposter/Esposter/commit/b33061fdb55edda900bb8ebfb4f37e8177ec8874))

* lint ([2620a47](https://github.com/Esposter/Esposter/commit/2620a472120d9d53079b8ae0fc5230c772b2fc4d))

* revert to non config dir ([0b5078a](https://github.com/Esposter/Esposter/commit/0b5078af8e2ba5f6eaaa3290573240e5b55640fa))

### Features

* Add shared rollup ([89b938f](https://github.com/Esposter/Esposter/commit/89b938f6c27b52d5883b78d7b98be93b8d09f946))

* use rollup-plugin-dts ([fbb2c50](https://github.com/Esposter/Esposter/commit/fbb2c503c9fb13a509df9ec8af87cd7bd9093dfe))

## [1.7.1](https://github.com/Esposter/Esposter/compare/v1.7.0...v1.7.1) (2024-05-18)

**Note:** Version bump only for package @esposter/eslint

# [1.5.0](https://github.com/Esposter/Esposter/compare/v1.1.2...v1.5.0) (2024-05-18)

### Bug Fixes

* commit changes ([25b569d](https://github.com/Esposter/Esposter/commit/25b569d3529ea01b7bcebe78114267dea523a92f))

### Features

* move nuxt app to separate package ([a0546f6](https://github.com/Esposter/Esposter/commit/a0546f672564ac0fe26e44eee29c9b752b1ee851))

# [1.4.0](https://github.com/Esposter/Esposter/compare/v1.1.2...v1.4.0) (2024-05-18)

### Bug Fixes

* commit changes ([25b569d](https://github.com/Esposter/Esposter/commit/25b569d3529ea01b7bcebe78114267dea523a92f))

### Features

* move nuxt app to separate package ([a0546f6](https://github.com/Esposter/Esposter/commit/a0546f672564ac0fe26e44eee29c9b752b1ee851))

# [1.3.0](https://github.com/Esposter/Esposter/compare/v1.1.2...v1.3.0) (2024-05-18)

### Bug Fixes

* commit changes ([25b569d](https://github.com/Esposter/Esposter/commit/25b569d3529ea01b7bcebe78114267dea523a92f))

### Features

* move nuxt app to separate package ([a0546f6](https://github.com/Esposter/Esposter/commit/a0546f672564ac0fe26e44eee29c9b752b1ee851))

# [1.2.0](https://github.com/Esposter/Esposter/compare/v1.1.2...v1.2.0) (2024-05-18)

### Features

* move nuxt app to separate package ([a0546f6](https://github.com/Esposter/Esposter/commit/a0546f672564ac0fe26e44eee29c9b752b1ee851))

## [1.1.2](https://github.com/Esposter/Esposter/compare/v1.1.1...v1.1.2) (2024-05-18)

**Note:** Version bump only for package @esposter/eslint

## [1.1.1](https://github.com/Esposter/Esposter/compare/v1.1.0...v1.1.1) (2024-05-18)

**Note:** Version bump only for package @esposter/eslint

# [1.1.0](https://github.com/Esposter/Esposter/compare/v1.0.28...v1.1.0) (2024-05-18)

### Features

- Use org namespace ([d047f93](https://github.com/Esposter/Esposter/commit/d047f93de271dde70fa91ef0bb20fcae701b0712))

## [1.0.30](https://github.com/Esposter/Esposter/compare/v1.0.28...v1.0.30) (2024-05-18)

**Note:** Version bump only for package @esposter/eslint

## [1.0.29](https://github.com/Esposter/Esposter/compare/v1.0.28...v1.0.29) (2024-05-18)

**Note:** Version bump only for package @esposter/eslint

## [1.0.28](https://github.com/Esposter/Esposter/compare/v1.0.27...v1.0.28) (2024-05-18)

**Note:** Version bump only for package @esposter/eslint
