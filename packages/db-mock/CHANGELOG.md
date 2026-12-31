# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

# [4.27.0](https://github.com/Esposter/Esposter/compare/v4.26.0...v4.27.0) (2026-12-31)

**Note:** Version bump only for package @esposter/db-mock

# [4.26.0](https://github.com/Esposter/Esposter/compare/v4.25.0...v4.26.0) (2026-12-27)

**Note:** Version bump only for package @esposter/db-mock

# [4.25.0](https://github.com/Esposter/Esposter/compare/v4.24.2...v4.25.0) (2026-12-26)

**Note:** Version bump only for package @esposter/db-mock

## [4.24.2](https://github.com/Esposter/Esposter/compare/v4.24.1...v4.24.2) (2026-12-19)

**Note:** Version bump only for package @esposter/db-mock

## [4.24.1](https://github.com/Esposter/Esposter/compare/v4.24.0...v4.24.1) (2026-12-17)

**Note:** Version bump only for package @esposter/db-mock

# [4.24.0](https://github.com/Esposter/Esposter/compare/v4.23.0...v4.24.0) (2026-12-16)

**Note:** Version bump only for package @esposter/db-mock

# [4.23.0](https://github.com/Esposter/Esposter/compare/v4.22.0...v4.23.0) (2026-12-14)

### Bug Fixes

* the lint errors the whole-repo check reports once CI's earlier lint tasks pass ([7254164](https://github.com/Esposter/Esposter/commit/72541641dd66a8966652f27676f5bd4cbcaf8b87))

# [4.22.0](https://github.com/Esposter/Esposter/compare/v4.21.0...v4.22.0) (2026-12-05)

### Performance Improvements

* the package generator, lint toolchain and trigger suites read each state once ([7a66a44](https://github.com/Esposter/Esposter/commit/7a66a441405acb4bc50f1ff0d600a96ded50787e))

# [4.21.0](https://github.com/Esposter/Esposter/compare/v4.20.0...v4.21.0) (2026-12-03)

**Note:** Version bump only for package @esposter/db-mock

# [4.20.0](https://github.com/Esposter/Esposter/compare/v4.19.0...v4.20.0) (2026-12-02)

### Bug Fixes

* **configuration,db-mock,realtime:** the new helpers declare their return types and the comments open on capitals ([280ea98](https://github.com/Esposter/Esposter/commit/280ea98766b8ee04f83b8cc29e72c963d9b92950))
* **db-mock,hosted-assets,scripts:** the lint findings in three packages' sources and one matcher, from 6c61ef8760, 002616931f, 21efba7bb9 and 269834abb1 ([277fd7c](https://github.com/Esposter/Esposter/commit/277fd7cc0026e356a3d77700fa4af450fff9988d))
* **db-mock:** a copy whose template the reaper removed builds it again ([251db47](https://github.com/Esposter/Esposter/commit/251db4738934db9debc675a4e8ab72e8c18cf188))
* **db-mock:** a failed template removal logs as an error, and each mock definition has one home ([72e0574](https://github.com/Esposter/Esposter/commit/72e05742b1f7e77708d04423c8851ea478805f58))
* **db-mock:** a kept entry is named where it now is, and the migrated-database suite builds its fixture once ([ac6fd95](https://github.com/Esposter/Esposter/commit/ac6fd950520b0a1b69d06b607ab441507d2d75e0))
* **db-mock:** one shared setup for the suites' mock database, and the abandoned-entry functions each in their own file ([3e04008](https://github.com/Esposter/Esposter/commit/3e04008be203c9a055ef9c1aa394c728319dd3e5))
* **db-mock:** the abandoned-entry test mints its root with v7 and declares its entry helper at module scope ([2a6e528](https://github.com/Esposter/Esposter/commit/2a6e528f24e544bab46e66130e8a3353e5b5ed0c))
* **db-mock:** the abandoned-entry test reaps a root of its own and asserts on the path the removal ran on ([e3b4c83](https://github.com/Esposter/Esposter/commit/e3b4c837d8159e8b283fe979be2c918ff0885e46))
* **db-mock:** the reaper renames a template aside before removing it, so a read never finds it half removed ([f7c87ec](https://github.com/Esposter/Esposter/commit/f7c87eca610e43732cf786176592de9afda21b04))
* **db-mock:** the reaper's aside takes a random hex suffix, so the mock database bundles no uuid ([c9ca6e1](https://github.com/Esposter/Esposter/commit/c9ca6e10c5a9d628d91206bc2506d668ad7093a2))
* **db-mock:** the remove-abandoned test reads the mocked removal target as a string ([f484e79](https://github.com/Esposter/Esposter/commit/f484e797bac7d7f3b7c9ec8ac5dba582f11586e1))
* **derived:** the derived triggers are created once, and the ranking migration no longer aborts on a drifted count ([cc2f8c1](https://github.com/Esposter/Esposter/commit/cc2f8c1665b8535a419ce532b671fc93174e6f77))
* **sweeps:** four claims the sitting's fixes left half-true are made whole ([c92b19b](https://github.com/Esposter/Esposter/commit/c92b19be3be890ed76bbe6f96a2dfb4e44a9cf4f))
* **test:** drain shared work before teardown ([fd2b563](https://github.com/Esposter/Esposter/commit/fd2b5635145cc7f66f8c5e690b1fbc72786a5246))

### Features

* **db-schema:** a count or sum over a relation has a trigger template ([0faa016](https://github.com/Esposter/Esposter/commit/0faa0166d30947d38bb4d005798c2bda96cd94e5))
* **derived:** the post counts and ranking are kept by the database ([c462bbc](https://github.com/Esposter/Esposter/commit/c462bbccdf5c73cb9d924ac760c4387c90e192fe))
* **lint:** sequential-loops/no-await-in-loop replaces the stock rule and reads a carried binding, a guarded exit and a retry try, so the directives for loops whose text shows their dependency are gone ([3a2f94f](https://github.com/Esposter/Esposter/commit/3a2f94f4eef8ecc4917239daf0f6b7259f1bb93b))

# [4.19.0](https://github.com/Esposter/Esposter/compare/v4.18.0...v4.19.0) (2026-11-27)

**Note:** Version bump only for package @esposter/db-mock

# [4.18.0](https://github.com/Esposter/Esposter/compare/v4.17.0...v4.18.0) (2026-11-27)

### Bug Fixes

* **ci:** the lint and test reds the format, bucket and typecheck changes left ([585c96c](https://github.com/Esposter/Esposter/commit/585c96cba778fb31cb479c66cd5ac95ef7f6fb25))
* **db-mock:** a locked abandoned copy is kept, not thrown on ([ec35a3b](https://github.com/Esposter/Esposter/commit/ec35a3b5599e4c11d80086bfb4b73cd890d7d4b9))

# [4.17.0](https://github.com/Esposter/Esposter/compare/v4.16.0...v4.17.0) (2026-11-25)

### Bug Fixes

* **db-mock:** the reaper also removes the builds of exited processes and any template no run has read for thirty days ([67cbefd](https://github.com/Esposter/Esposter/commit/67cbefd3d4fe31fa07709cb091bfa4d376ab6cb0))
* **db-mock:** the rewrapped comments state each sentence whole, and the duplicated copy is dropped ([9e22951](https://github.com/Esposter/Esposter/commit/9e22951dcc0512976f4085c301001e147c7dd2b9))
* **db-mock:** the template regex constants keep the annotations isolated declarations demand, with the inferrable-types directive naming why ([9f5c60c](https://github.com/Esposter/Esposter/commit/9f5c60cab6b0ec4000df59e772b1917f28f9eb78))
* **db-mock:** the template services' exports state their types, as isolated declarations require ([c6ce67b](https://github.com/Esposter/Esposter/commit/c6ce67b6f89b5b5c32e1d71276ba502d26944a00))
* **db-mock:** the workspace siblings it loads are runtime dependencies, so none is copied into the dist ([2b4efb2](https://github.com/Esposter/Esposter/commit/2b4efb2597b52cf590892777a1dbc176774d4fa4))

### Features

* **oxlint:** the selector-ban lists move to TypeScript, each scoped to its own paths and discovered by the plugin ([d5054e3](https://github.com/Esposter/Esposter/commit/d5054e30e21912f7341c1ce25b50578c51d372e8))

# [4.16.0](https://github.com/Esposter/Esposter/compare/v4.15.0...v4.16.0) (2026-11-22)

**Note:** Version bump only for package @esposter/db-mock

# [4.15.0](https://github.com/Esposter/Esposter/compare/v4.14.0...v4.15.0) (2026-11-22)

**Note:** Version bump only for package @esposter/db-mock

# [4.14.0](https://github.com/Esposter/Esposter/compare/v4.13.0...v4.14.0) (2026-11-21)

### Bug Fixes

* **configuration:** a subpath's source arm leaves its module out of the root barrel ([90d488f](https://github.com/Esposter/Esposter/commit/90d488fe333e4f7f7728e93f4f10148414716411))
* **db-mock:** a mock object's transactionSync rolls its writes back when the closure throws, as the runtime does ([e874536](https://github.com/Esposter/Esposter/commit/e8745369382939042595038d40634c65ba969dc1))
* **db-mock:** a Workers stub answers no then and records only string RPCs ([6d49b02](https://github.com/Esposter/Esposter/commit/6d49b020cccca913797cbdd6cfff0f5bb19f4678))
* **db-mock:** the wrangler test loads beside its module, and the read strips JSONC comments ([5872a41](https://github.com/Esposter/Esposter/commit/5872a41fcf6af81dea35e04499777fabc37bf387))
* **db-mock:** the wrangler trailing-comma strip leaves string literals whole ([b827185](https://github.com/Esposter/Esposter/commit/b82718565e91dcac69a0c6a6d5afa575d9fa412d))

### Features

* **db-schema:** every row carries a version the database raises on each change ([f550858](https://github.com/Esposter/Esposter/commit/f550858a48ff7af1f6fb6007d0f6bfd74bbc0e47))

# [4.13.0](https://github.com/Esposter/Esposter/compare/v4.12.0...v4.13.0) (2026-11-19)

### Performance Improvements

* **jobs:** the mock buckets a suite opens share one Miniflare instance ([14948a7](https://github.com/Esposter/Esposter/commit/14948a7d19cbd8ffaac530958cf290ff66a3407e))
* **test:** cloudflare:workers resolves to a stand-in that imports nothing, so a test file no longer loads Miniflare ([ba6f0c7](https://github.com/Esposter/Esposter/commit/ba6f0c745c3f47e155f47b74349945a63e2aa45b))

# [4.12.0](https://github.com/Esposter/Esposter/compare/v4.11.0...v4.12.0) (2026-11-16)

### Bug Fixes

* **db-mock,db-schema,functions:** the streams database stays until its last reader moves, and the account tests load again ([86f9cb5](https://github.com/Esposter/Esposter/commit/86f9cb5a280296e687c3b3f6149d931fea1fa7f5))
* **db-mock:** the dev seed keys its D1 file by the database id the dev server opens ([f7c548a](https://github.com/Esposter/Esposter/commit/f7c548a5c3047aae4eb1b4fe96f9cd9c5ea2f374))
* **db-mock:** the migration folders resolve from the repository root, since the test environment serves modules over http ([dcf0ac3](https://github.com/Esposter/Esposter/commit/dcf0ac3e3824ab00cd681ce70ef1e882cc0b9ccc))
* **db-mock:** the mock bucket is the Workers R2Bucket, and its constants are annotated ([88b6f67](https://github.com/Esposter/Esposter/commit/88b6f67af2340b4b1518fef2869edfdb81e11cd9))
* **db-mock:** the mock Worker's compatibility date is one every clock accepts ([4d722d0](https://github.com/Esposter/Esposter/commit/4d722d004b2bf2b135e9529777ae755ea7d86ba4))

### Features

* **db-mock:** the test database runs on Miniflare's D1, R2 and Queues ([388a354](https://github.com/Esposter/Esposter/commit/388a35482c7b1c4d9c6a8048fd827f67f86b4701))
* **db:** the blob services run on R2 bindings, and presigned urls are signed with the R2 token ([c932e91](https://github.com/Esposter/Esposter/commit/c932e91747cc583efaa0b5741dd5d6da4ba25f83))
* **deps:** uuid's v7 is the one id generator ([dace175](https://github.com/Esposter/Esposter/commit/dace175acce9970f90967fcb4af1f940f90922f2))
* **infra:** spec the Cloudflare program and lay its SQLite foundation ([f579c44](https://github.com/Esposter/Esposter/commit/f579c44ae7ac3ef95d4812c50d2daa6f7ec43529))

# [4.11.0](https://github.com/Esposter/Esposter/compare/v4.10.1...v4.11.0) (2026-11-14)

**Note:** Version bump only for package @esposter/db-mock

## [4.10.1](https://github.com/Esposter/Esposter/compare/v4.10.0...v4.10.1) (2026-11-13)

**Note:** Version bump only for package @esposter/db-mock

# [4.10.0](https://github.com/Esposter/Esposter/compare/v4.9.0...v4.10.0) (2026-11-12)

**Note:** Version bump only for package @esposter/db-mock

# [4.9.0](https://github.com/Esposter/Esposter/compare/v4.8.0...v4.9.0) (2026-11-11)

### Bug Fixes

* review findings: private manifests carry no keywords and a test says so, the keyword lists drop a term the package does not use and gain h3 and one table-storage spelling, the homepage link has one source, and the skill keeps only the judgement the test cannot hold ([4dc8ba8](https://github.com/Esposter/Esposter/commit/4dc8ba82615a6ae39596866b4075a88e48039628))

# [4.8.0](https://github.com/Esposter/Esposter/compare/v4.7.0...v4.8.0) (2026-11-10)

**Note:** Version bump only for package @esposter/db-mock

# [4.7.0](https://github.com/Esposter/Esposter/compare/v4.6.0...v4.7.0) (2026-11-08)

**Note:** Version bump only for package @esposter/db-mock

# [4.6.0](https://github.com/Esposter/Esposter/compare/v4.5.0...v4.6.0) (2026-11-07)

**Note:** Version bump only for package @esposter/db-mock

# [4.5.0](https://github.com/Esposter/Esposter/compare/v4.4.0...v4.5.0) (2026-11-05)

### Bug Fixes

* **db-schema:** a room's deletion cascades through its search histories by an index led with the room ([56fe650](https://github.com/Esposter/Esposter/commit/56fe6509706023c08dc2c6880955ad00c9efc304))
* **db-schema:** the foreign keys that reads filter by and deletes cascade through are indexed ([51838fe](https://github.com/Esposter/Esposter/commit/51838fe7044be49c54ccc6670fe24ceb7785d82f))
* **db-schema:** the migration that moves a room's category onto each member keeps the owner's category ([21042be](https://github.com/Esposter/Esposter/commit/21042be575fff740753f617486d7d83b9f5ad83a))

### Features

* **db:** the resourceType enum gains Whiteboard ([f6b90f6](https://github.com/Esposter/Esposter/commit/f6b90f6c9e734861c5f3b78336b955335adcae0a))

# [4.4.0](https://github.com/Esposter/Esposter/compare/v4.3.3...v4.4.0) (2026-10-30)

### Bug Fixes

* **lint:** the scripts, functions and shared packages' findings are fixed, or kept with the constraint that holds ([def559c](https://github.com/Esposter/Esposter/commit/def559c12d5dfe372710fce37138f4d50da71b4b))

### Features

* **db-schema:** an account is removed with its user, and a user row records its deletion request ([5e9df8f](https://github.com/Esposter/Esposter/commit/5e9df8ffe6a76bca846db93c3f2df89f72480e08))
* **db-schema:** dataExports holds one active export per person ([c4eec65](https://github.com/Esposter/Esposter/commit/c4eec6569ffb26837e59180fc91a2e7bafafe623))
* **db-schema:** dataExports records when each export was requested, so the latest one is the one shown ([b607bb5](https://github.com/Esposter/Esposter/commit/b607bb5162ccece7f4d2f44cc85927adb0fbca72))

### Performance Improvements

* **db-schema:** index the room-wide and author reads, bound a comment count at zero ([f02d296](https://github.com/Esposter/Esposter/commit/f02d296c58a30433acf3c12d23b3bdcf75475ae4))

## [4.3.3](https://github.com/Esposter/Esposter/compare/v4.3.2...v4.3.3) (2026-10-22)

**Note:** Version bump only for package @esposter/db-mock

## [4.3.2](https://github.com/Esposter/Esposter/compare/v4.3.1...v4.3.2) (2026-10-21)

**Note:** Version bump only for package @esposter/db-mock

## [4.3.1](https://github.com/Esposter/Esposter/compare/v4.3.0...v4.3.1) (2026-10-21)

**Note:** Version bump only for package @esposter/db-mock

# [4.3.0](https://github.com/Esposter/Esposter/compare/v4.2.0...v4.3.0) (2026-10-21)

### Bug Fixes

* **ci:** resolve failed release checks ([af5f20d](https://github.com/Esposter/Esposter/commit/af5f20d9c504f97ae8b2f23523cdcad2614deb38))

### Features

* **esbabbler:** rename room nicknames to display names ([3c8e622](https://github.com/Esposter/Esposter/commit/3c8e622de1c60c47ca9583c053eed5daff1c253a))
* **resource:** assets are addressed by the hash of their bytes and kept while any version references them ([b3d01bc](https://github.com/Esposter/Esposter/commit/b3d01bc25e785b2e89e5399580111bb502d4e5de))
* **resource:** working-copy asset references under the content save lock ([b7b7cce](https://github.com/Esposter/Esposter/commit/b7b7cce3dd5ba8d1944603ff9a96148d26dfbd47))

# [4.2.0](https://github.com/Esposter/Esposter/compare/v4.1.2...v4.2.0) (2026-10-14)

**Note:** Version bump only for package @esposter/db-mock

## [4.1.2](https://github.com/Esposter/Esposter/compare/v4.1.1...v4.1.2) (2026-10-14)

**Note:** Version bump only for package @esposter/db-mock

## [4.1.1](https://github.com/Esposter/Esposter/compare/v4.1.0...v4.1.1) (2026-10-14)

**Note:** Version bump only for package @esposter/db-mock

# [4.1.0](https://github.com/Esposter/Esposter/compare/v4.0.0...v4.1.0) (2026-10-13)

**Note:** Version bump only for package @esposter/db-mock

# [4.0.0](https://github.com/Esposter/Esposter/compare/v3.9.0...v4.0.0) (2026-10-06)

### Features

* **resource:** every cross-resource reference is indexed in resourceLinks, read off the content schemas that declare it ([c0c7976](https://github.com/Esposter/Esposter/commit/c0c7976860da310b3143e760f8212c813f23d065))

# [3.9.0](https://github.com/Esposter/Esposter/compare/v3.8.1...v3.9.0) (2026-10-01)

**Note:** Version bump only for package @esposter/db-mock

## [3.8.1](https://github.com/Esposter/Esposter/compare/v3.8.0...v3.8.1) (2026-09-30)

**Note:** Version bump only for package @esposter/db-mock

# [3.8.0](https://github.com/Esposter/Esposter/compare/v3.7.0...v3.8.0) (2026-09-30)

**Note:** Version bump only for package @esposter/db-mock

# [3.7.0](https://github.com/Esposter/Esposter/compare/v3.6.0...v3.7.0) (2026-09-29)

**Note:** Version bump only for package @esposter/db-mock

# [3.6.0](https://github.com/Esposter/Esposter/compare/v3.5.1...v3.6.0) (2026-09-29)

### Features

* **web:** agent access — one MCP endpoint for every procedure that opts in, over an API key ([f483d6e](https://github.com/Esposter/Esposter/commit/f483d6ed8ea426d51759bc7c53d5c3b6015d999d))

## [3.5.1](https://github.com/Esposter/Esposter/compare/v3.5.0...v3.5.1) (2026-09-28)

**Note:** Version bump only for package @esposter/db-mock

# [3.5.0](https://github.com/Esposter/Esposter/compare/v3.4.0...v3.5.0) (2026-09-28)

**Note:** Version bump only for package @esposter/db-mock

# [3.4.0](https://github.com/Esposter/Esposter/compare/v3.3.0...v3.4.0) (2026-09-26)

**Note:** Version bump only for package @esposter/db-mock

# [3.3.0](https://github.com/Esposter/Esposter/compare/v3.2.0...v3.3.0) (2026-09-26)

### Bug Fixes

* **auth:** an account is unique on its provider and the provider's id ([26fb66c](https://github.com/Esposter/Esposter/commit/26fb66cd3024d503dc28652b9ea020a4c44cca16))
* main goes green — a typecheck, two lint reds, four failing tests and two size snapshots ([d3ad39f](https://github.com/Esposter/Esposter/commit/d3ad39fd18fcd6b69cb10dd3733c90afaff5694a))

### Features

* **bookmark:** a bookmark keeps the resource type of the page it saved, for the dock to draw as its mark ([2fe22ff](https://github.com/Esposter/Esposter/commit/2fe22ff5cc4ae6476529d317227b4cfe048a1d17))
* **db:** bookmarks — the pages a reader keeps on the dock, following them between devices ([c01630a](https://github.com/Esposter/Esposter/commit/c01630a06000dbe883790b1f24d4bee8dfeb5b6a))
* **resource:** read a large document straight from Blob Storage ([505c2b3](https://github.com/Esposter/Esposter/commit/505c2b3d0b68c8b00992ec9c066ce777f6c45e64))
* **resource:** record the hash of the stored content bytes ([85fe0ec](https://github.com/Esposter/Esposter/commit/85fe0ec11b674261a07274cfb22a5f562609c3b7))

### Performance Improvements

* every awaiting loop overlaps its work or states the shape that keeps it sequential, held by no-await-in-loop ([97c5194](https://github.com/Esposter/Esposter/commit/97c519469ec01364fcd43512096892b67d305461))

# [3.2.0](https://github.com/Esposter/Esposter/compare/v3.0.0...v3.2.0) (2026-09-17)

### Features

* **resource:** store versions as content-addressed keyframes and deltas ([1a01271](https://github.com/Esposter/Esposter/commit/1a012716c89d09b6746eabe6264427f90c1279ec))

# [3.1.0](https://github.com/Esposter/Esposter/compare/v3.0.0...v3.1.0) (2026-09-17)

### Features

* **resource:** store versions as content-addressed keyframes and deltas ([1a01271](https://github.com/Esposter/Esposter/commit/1a012716c89d09b6746eabe6264427f90c1279ec))

# [3.0.0](https://github.com/Esposter/Esposter/compare/v2.40.0...v3.0.0) (2026-09-12)

### Bug Fixes

* **auth:** drop the account issuer column and take better-auth 1.7.4 ([47e935e](https://github.com/Esposter/Esposter/commit/47e935e037c0709374bf76bcf28cb78b735b71ed))

# [2.40.0](https://github.com/Esposter/Esposter/compare/v2.39.0...v2.40.0) (2026-09-10)

### Features

* **resource:** recovery points accrue, and the toolbar says the work is saved ([ada33bd](https://github.com/Esposter/Esposter/commit/ada33bd74b35238771f545eaaf219aa03ec0ba89))

# [2.39.0](https://github.com/Esposter/Esposter/compare/v2.38.1...v2.39.0) (2026-09-04)

### Bug Fixes

* **ci:** unbreak the function deploy pnpm 12 broke, and pin the rule ([6c874d2](https://github.com/Esposter/Esposter/commit/6c874d274abeab8072e782838c709f9db86bff7f))
* correct three message-table columns that contradict themselves ([ec9a7c8](https://github.com/Esposter/Esposter/commit/ec9a7c80282b476bef2537978624c35439a4c5d7))
* **db-mock:** regenerate the snapshot for the sessions cascade ([91dd47a](https://github.com/Esposter/Esposter/commit/91dd47a229ed35fb2810c4b75d3b3a062cf360d4))
* **platform:** the watcher exists, and the snapshot travels with the build ([cf67bc4](https://github.com/Esposter/Esposter/commit/cf67bc4d3aa9c3a08f8f2635e7eb75e1c382ce73))
* repair the CI fallout from the count column renames ([bbe1c03](https://github.com/Esposter/Esposter/commit/bbe1c035bc81988a32cbe488148b0faf24787a76))
* **storage:** reject a BlobCreated event older than the one already applied ([6ec9ce8](https://github.com/Esposter/Esposter/commit/6ec9ce891ae2cf1a3f2f1ec27b8f78b405891ef5))

### Features

* **esbabbler:** custom call backgrounds in fixed per-user slots ([573cb77](https://github.com/Esposter/Esposter/commit/573cb779ae6b4f70a496c434fdcd78c0128b545d))
* **platform:** every resource type gets revisions it can return to ([ef108dc](https://github.com/Esposter/Esposter/commit/ef108dcc49c4e3a3685d4a0e5de888a5edf9f019))
* **post:** Reddit-style reply trees, with the chain on the row ([d422cd7](https://github.com/Esposter/Esposter/commit/d422cd73faf08b60f7a5612ec1b9684f597149c9))
* **users:** list and revoke the account's sessions ([bedfeb7](https://github.com/Esposter/Esposter/commit/bedfeb7958de0771ed6b813759ac5224588f02d4))

### Performance Improvements

* **db-schema:** index the unread notification count by its own predicate ([59b96d6](https://github.com/Esposter/Esposter/commit/59b96d6a0f822df4e85832774a1c056a6c33d61b))
* **platform:** a private package emits no declarations ([fa31aa4](https://github.com/Esposter/Esposter/commit/fa31aa4b26d5ba1d3e1573e2d1464990dd9272cb))
* **platform:** the build generates its own barrel, and skips it when it can ([696835c](https://github.com/Esposter/Esposter/commit/696835c457837d8737b8cd09b940dc97577cfc24))

## [2.38.1](https://github.com/Esposter/Esposter/compare/v2.38.0...v2.38.1) (2026-08-23)

**Note:** Version bump only for package @esposter/db-mock

# [2.38.0](https://github.com/Esposter/Esposter/compare/v2.37.2...v2.38.0) (2026-08-23)

### Bug Fixes

* **rbac,moderation:** close the two hierarchy bypasses and answer the review ([3583254](https://github.com/Esposter/Esposter/commit/3583254f9c703b1a78b073078e16cfce55a1db61))

### Features

* **esbabbler:** make a thread a place you work in ([ee35826](https://github.com/Esposter/Esposter/commit/ee3582692730b4806a2453d5cea8523201cf4ecd))
* **esbabbler:** per-room custom emoji ([350c183](https://github.com/Esposter/Esposter/commit/350c18335ae63516a2aa259de1a369481aaf1077))
* **invites:** Discord's invite surfaces — a panel that lists and pauses, a dialog that hands over a link ([7f5fdec](https://github.com/Esposter/Esposter/commit/7f5fdecf4e028a9320fd70dea3062c97e05c9927))

## [2.37.2](https://github.com/Esposter/Esposter/compare/v2.37.1...v2.37.2) (2026-08-14)

**Note:** Version bump only for package @esposter/db-mock

## [2.37.1](https://github.com/Esposter/Esposter/compare/v2.37.0...v2.37.1) (2026-08-14)

**Note:** Version bump only for package @esposter/db-mock

# [2.37.0](https://github.com/Esposter/Esposter/compare/v2.36.0...v2.37.0) (2026-08-14)

### Bug Fixes

* **build:** stop the shared build preset from squatting on configuration's own build config ([7926319](https://github.com/Esposter/Esposter/commit/792631944592810a2a60eb24184fdd0c3de45555))
* **message:** stop votes deleting poll labels and re-following unfollowers ([10a997c](https://github.com/Esposter/Esposter/commit/10a997c546f064774e5ea8b45ab1763d8e817086))

### Features

* **platform:** enforce per-user blob storage quotas ([d6aab71](https://github.com/Esposter/Esposter/commit/d6aab71ecf5565cf287a63e43cc4e18214f12368))
* **resource-explorer:** add the service menu, with Recent and Favorites as list routes ([cd23cc5](https://github.com/Esposter/Esposter/commit/cd23cc594c2145e10a252e1a1e352eb2e94bee1c))

### Performance Improvements

* **survey:** resolve a participant token from a column, not every program's blob ([0900d47](https://github.com/Esposter/Esposter/commit/0900d4736403f909b1e6efe37acc82ad7a9472cd))

# [2.36.0](https://github.com/Esposter/Esposter/compare/v2.35.0...v2.36.0) (2026-07-30)

### Bug Fixes

* address CodeRabbit PR 1008 review findings and lint ([91a43f8](https://github.com/Esposter/Esposter/commit/91a43f8724a09b2b56a61564b91e7dfa4805d42b))
* **esbabbler:** address CodeRabbit review findings on PR [#1017](https://github.com/Esposter/Esposter/issues/1017) ([99cc3e3](https://github.com/Esposter/Esposter/commit/99cc3e3e967c92fd9f5203dc01eaf2f34e2cec9f))
* post-merge integration fallout ([d7f882c](https://github.com/Esposter/Esposter/commit/d7f882cbef6cf79fc4aa781366b27a6bababdb47))
* snapshots ([e55471d](https://github.com/Esposter/Esposter/commit/e55471d43085dd03cc7f0cc8ba7866e09486767c))

### Features

* Blueprint resource type with deploy and capture ([b70e0d0](https://github.com/Esposter/Esposter/commit/b70e0d07e79068954839dad498513ec265b0030b))
* **db-schema:** add resource favorites, tags, activity log schema ([f7277bf](https://github.com/Esposter/Esposter/commit/f7277bf5db5f78490c5ffd62bab75e6b82c8e2bf))
* **db:** add Note resource_type enum value ([f337b6b](https://github.com/Esposter/Esposter/commit/f337b6b358a02b162d231b1a9369e3686ab0844f))
* **esbabbler:** consolidate file uploads, add thumbnails, room limits, and files tab ([87acbcf](https://github.com/Esposter/Esposter/commit/87acbcf61dac83023ebe2b98a2e433b2cc1c562a))
* **platform:** close the end-to-end survey funnel ([adc0d50](https://github.com/Esposter/Esposter/commit/adc0d50af12103710cbd5a85550d824c38f5deec))
* real-time todo list via onSaveResourceContent subscription ([2d42a1d](https://github.com/Esposter/Esposter/commit/2d42a1d67f3f4e39a58e8b4d47083e73ccdc31f2))

### Performance Improvements

* **message:** read the create-message gate once instead of rule by rule ([ffa0e59](https://github.com/Esposter/Esposter/commit/ffa0e594d0aa3c7609f51105a4cce7eeade30aab))

# [2.35.0](https://github.com/Esposter/Esposter/compare/v2.34.2...v2.35.0) (2026-07-15)

### Bug Fixes

* add db migrations ([fabe3e0](https://github.com/Esposter/Esposter/commit/fabe3e077cf7c464e278f1870600d6f16b9b8f15))
* post-merge integration for esbabbler, platform, and posts branches ([a14af16](https://github.com/Esposter/Esposter/commit/a14af16951d55266948f62c378c7490a6854f166))

### Features

* esbabbler mention badges + push-to-talk keybind with release delay ([3cc0602](https://github.com/Esposter/Esposter/commit/3cc060227b201fcac212b11be6d401312a9b5f74))
* wip ([a704083](https://github.com/Esposter/Esposter/commit/a704083c21166a5ef492fa18656d2cf8dcf06b49))

## [2.34.2](https://github.com/Esposter/Esposter/compare/v2.34.1...v2.34.2) (2026-07-05)

**Note:** Version bump only for package @esposter/db-mock

## [2.34.1](https://github.com/Esposter/Esposter/compare/v2.34.0...v2.34.1) (2026-07-04)

**Note:** Version bump only for package @esposter/db-mock

# [2.34.0](https://github.com/Esposter/Esposter/compare/v2.33.0...v2.34.0) (2026-07-04)

**Note:** Version bump only for package @esposter/db-mock

# [2.33.0](https://github.com/Esposter/Esposter/compare/v2.32.1...v2.33.0) (2026-07-03)

### Bug Fixes

* cleanup debug logs ([fa0a35d](https://github.com/Esposter/Esposter/commit/fa0a35daae80aadf3d32745aec9b4e5c165cc614))

## [2.32.1](https://github.com/Esposter/Esposter/compare/v2.32.0...v2.32.1) (2026-07-01)

**Note:** Version bump only for package @esposter/db-mock

# [2.32.0](https://github.com/Esposter/Esposter/compare/v2.31.1...v2.32.0) (2026-07-01)

**Note:** Version bump only for package @esposter/db-mock

## [2.31.1](https://github.com/Esposter/Esposter/compare/v2.31.0...v2.31.1) (2026-06-25)

**Note:** Version bump only for package @esposter/db-mock

# [2.31.0](https://github.com/Esposter/Esposter/compare/v2.30.0...v2.31.0) (2026-06-25)

**Note:** Version bump only for package @esposter/db-mock

# [2.30.0](https://github.com/Esposter/Esposter/compare/v2.29.0...v2.30.0) (2026-06-24)

### Features

* voice settings polish, screen-share stop + settings buttons ([64c9d23](https://github.com/Esposter/Esposter/commit/64c9d2342aff1bb565c381c53841afe7856597df))

# [2.29.0](https://github.com/Esposter/Esposter/compare/v2.28.0...v2.29.0) (2026-06-21)

### Bug Fixes

* lint ([8a8511d](https://github.com/Esposter/Esposter/commit/8a8511d46aa233ce8c15b8954de9a5d83f4436eb))
* timeouts by actually waiting until db is ready in before all setups before running tests ([3346f72](https://github.com/Esposter/Esposter/commit/3346f72b112d0bb7ec16e0e08069fcb8a590b6ce))
* unifying vitest ([8e3e6bf](https://github.com/Esposter/Esposter/commit/8e3e6bf186a7fecbd3054cf5b9e80e5763d3c8b0))

### Features

* **esbabbler:** DB-backed Discord-style user-settings surface ([b61bf66](https://github.com/Esposter/Esposter/commit/b61bf6649da89c1be1d1c38feef41bfe31c44dda))

# [2.28.0](https://github.com/Esposter/Esposter/compare/v2.27.0...v2.28.0) (2026-06-14)

### Bug Fixes

* no longer need bigint polyfill ([21c1723](https://github.com/Esposter/Esposter/commit/21c17237a32abe31e1ed30ccf3cca48cf4ac0eed))
* snapshots and dev env for now ([c774f1c](https://github.com/Esposter/Esposter/commit/c774f1c58f72f5274c74bc97eca204d30bbc09ee))
* snapshots and tests ([9b2a6f2](https://github.com/Esposter/Esposter/commit/9b2a6f2102395a230ef4cd0b1f3a31fe37408c08))
* use back latest pglite ver after updating snapshot ([cb1ab97](https://github.com/Esposter/Esposter/commit/cb1ab970968ce9cb7a40fc29bcbdf1ee0eb858d9))

### Performance Improvements

* snapshot mock db so we save huge amounts of wasted testing time ([dddd69a](https://github.com/Esposter/Esposter/commit/dddd69aee7c57f1a92490fd70c2fc7b77d02fe05))

# [2.27.0](https://github.com/Esposter/Esposter/compare/v2.26.0...v2.27.0) (2026-06-05)

**Note:** Version bump only for package @esposter/db-mock

# [2.26.0](https://github.com/Esposter/Esposter/compare/v2.25.0...v2.26.0) (2026-06-01)

### Bug Fixes

* add isWindows check ([2b101a5](https://github.com/Esposter/Esposter/commit/2b101a5b8d67bb0751d1c7ef01b0253e6aef8190))
* format + perms ([5231b9a](https://github.com/Esposter/Esposter/commit/5231b9a3ec19477ee70573477273d7ba312d3659))
* lint and test snapshots to include linux ([2389fbc](https://github.com/Esposter/Esposter/commit/2389fbc9f692c65fcff37f5e4e766af6b3e3f722))
* wip tests ([87dcb4d](https://github.com/Esposter/Esposter/commit/87dcb4db2a8b0b2d3de7d9eca87d6daab9a47056))

### Features

* Add dts bundle size tests ([dfc255a](https://github.com/Esposter/Esposter/commit/dfc255a50259cc6364b6edd97dcd5403c775aa1d))
* Add remaining bundle tests ([d9b0f1a](https://github.com/Esposter/Esposter/commit/d9b0f1a0cd27ac92e8921bc23e0ed0ddcf337a1d))

# [2.25.0](https://github.com/Esposter/Esposter/compare/v2.24.0...v2.25.0) (2026-05-21)

**Note:** Version bump only for package @esposter/db-mock

# [2.24.0](https://github.com/Esposter/Esposter/compare/v2.23.0...v2.24.0) (2026-05-15)

### Bug Fixes

* typechecking and code review comments ([2a85e3f](https://github.com/Esposter/Esposter/commit/2a85e3fe2652b11a563b91e1749a6f1ce38be6dc))

# [2.23.0](https://github.com/Esposter/Esposter/compare/v2.22.0...v2.23.0) (2026-05-07)

### Bug Fixes

* tests ([77569ab](https://github.com/Esposter/Esposter/commit/77569ab9ea48b48bf880220f9861834fe735d4ec))

### Features

* upgrade drizzle ([17b9f41](https://github.com/Esposter/Esposter/commit/17b9f41b180ba109382d34e9507ead13cbbb95b2))

# [2.22.0](https://github.com/Esposter/Esposter/compare/v2.21.0...v2.22.0) (2026-04-28)

### Bug Fixes

* add relations ([f06b387](https://github.com/Esposter/Esposter/commit/f06b387798a98acf7664373b8506279beefc424f))

* default env to node ([f347f92](https://github.com/Esposter/Esposter/commit/f347f927539441860ed7a6b19f2789f8a91a4686))

* migration wip ([73268a8](https://github.com/Esposter/Esposter/commit/73268a856748e134bf1866af4bcfd3faf264862e))

* move to db-mock package ([2df4164](https://github.com/Esposter/Esposter/commit/2df416413bb4385f050c81213193bff200f24a66))
