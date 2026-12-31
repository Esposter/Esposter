# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

# [4.27.0](https://github.com/Esposter/Esposter/compare/v4.26.0...v4.27.0) (2026-12-31)

**Note:** Version bump only for package @esposter/shared-node

# [4.26.0](https://github.com/Esposter/Esposter/compare/v4.25.0...v4.26.0) (2026-12-27)

**Note:** Version bump only for package @esposter/shared-node

# [4.25.0](https://github.com/Esposter/Esposter/compare/v4.24.2...v4.25.0) (2026-12-26)

**Note:** Version bump only for package @esposter/shared-node

## [4.24.2](https://github.com/Esposter/Esposter/compare/v4.24.1...v4.24.2) (2026-12-19)

**Note:** Version bump only for package @esposter/shared-node

## [4.24.1](https://github.com/Esposter/Esposter/compare/v4.24.0...v4.24.1) (2026-12-17)

**Note:** Version bump only for package @esposter/shared-node

# [4.24.0](https://github.com/Esposter/Esposter/compare/v4.23.0...v4.24.0) (2026-12-16)

**Note:** Version bump only for package @esposter/shared-node

# [4.23.0](https://github.com/Esposter/Esposter/compare/v4.22.0...v4.23.0) (2026-12-14)

### Features

* **scripts:** resume lists unpushed refs and detached worktrees, setup checks the Claude login, and the parity folder name has one home ([7015722](https://github.com/Esposter/Esposter/commit/7015722af94716f929f0d2f31e18439ddcd8524c))

### Performance Improvements

* **ci:** the hosted game data is no longer cached, and a test downloads what it reads ([3f061a4](https://github.com/Esposter/Esposter/commit/3f061a49e657f43a4e86376fe1b62c35a12da89b))

# [4.22.0](https://github.com/Esposter/Esposter/compare/v4.21.0...v4.22.0) (2026-12-05)

**Note:** Version bump only for package @esposter/shared-node

# [4.21.0](https://github.com/Esposter/Esposter/compare/v4.20.0...v4.21.0) (2026-12-03)

**Note:** Version bump only for package @esposter/shared-node

# [4.20.0](https://github.com/Esposter/Esposter/compare/v4.19.0...v4.20.0) (2026-12-02)

### Bug Fixes

* **shared-node:** the wake-check flags are an as const tuple and checkIsSubsetFlag declares its boolean, for isolatedDeclarations ([c9c62b1](https://github.com/Esposter/Esposter/commit/c9c62b1ac887a932fb073f1bdde1f07edb345143))

# [4.19.0](https://github.com/Esposter/Esposter/compare/v4.18.0...v4.19.0) (2026-11-27)

**Note:** Version bump only for package @esposter/shared-node

# [4.18.0](https://github.com/Esposter/Esposter/compare/v4.17.0...v4.18.0) (2026-11-27)

**Note:** Version bump only for package @esposter/shared-node

# [4.17.0](https://github.com/Esposter/Esposter/compare/v4.16.0...v4.17.0) (2026-11-25)

### Bug Fixes

* **scripts:** a fresh worktree carries every package's barrels, written before its install ([edc6d20](https://github.com/Esposter/Esposter/commit/edc6d2084b80c3ca1c2e4ebbf21ba89107be6e33))
* **shared-node:** getContentAddress takes a string, so a save hashes its serialized content without copying it into a Buffer ([2126ef1](https://github.com/Esposter/Esposter/commit/2126ef1d97dd5c5fabfa3a167c6f0c8f591c688e))
* **trpc-msw:** the WebSocket adapters come from @esposter/shared-node/websocket, so trpc-msw installs no Nuxt ([dcfc832](https://github.com/Esposter/Esposter/commit/dcfc83237f29fdb9749e0a7bba44bb239c398458))

### Performance Improvements

* **lint:** drop the enum rule no code can trip, and fail the lint on a stale disable directive ([17d2f3e](https://github.com/Esposter/Esposter/commit/17d2f3e978caefe453d14a50073ad238bf39fe73))

# [4.16.0](https://github.com/Esposter/Esposter/compare/v4.15.0...v4.16.0) (2026-11-22)

### Bug Fixes

* **lint:** the bench smoke provider names an unfinished bench with InvalidOperationError, not a bare Error ([00eb99a](https://github.com/Esposter/Esposter/commit/00eb99a9149f941ba2f34d738d871a1f69a56c98))

### Features

* **bench:** a CI bench run executes every bench once through a smoke provider and writes no report ([6154630](https://github.com/Esposter/Esposter/commit/615463083f0f270c612e7074cbb777bb6461ab66))

# [4.15.0](https://github.com/Esposter/Esposter/compare/v4.14.0...v4.15.0) (2026-11-22)

**Note:** Version bump only for package @esposter/shared-node

# [4.14.0](https://github.com/Esposter/Esposter/compare/v4.13.0...v4.14.0) (2026-11-21)

### Bug Fixes

* **web,shared-node,scripts:** the wake check's records, full-run rule and gaps are one owner, and a run with --changed or --project is not whole ([f51b934](https://github.com/Esposter/Esposter/commit/f51b9348ed738bdfcb36c99049b6dfb95d42fe0b))

# [4.13.0](https://github.com/Esposter/Esposter/compare/v4.12.0...v4.13.0) (2026-11-19)

### Features

* **genshin-pipeline-hygiene:** the cache, parity, tools and fleet roots derive from one data root ([4cd0df4](https://github.com/Esposter/Esposter/commit/4cd0df4121a6d0546bf34c82ed9ea8d32872ef2e))

# [4.12.0](https://github.com/Esposter/Esposter/compare/v4.11.0...v4.12.0) (2026-11-16)

### Features

* **deps:** uuid's v7 is the one id generator ([dace175](https://github.com/Esposter/Esposter/commit/dace175acce9970f90967fcb4af1f940f90922f2))

# [4.11.0](https://github.com/Esposter/Esposter/compare/v4.10.1...v4.11.0) (2026-11-14)

**Note:** Version bump only for package @esposter/shared-node

## [4.10.1](https://github.com/Esposter/Esposter/compare/v4.10.0...v4.10.1) (2026-11-13)

**Note:** Version bump only for package @esposter/shared-node

# [4.10.0](https://github.com/Esposter/Esposter/compare/v4.9.0...v4.10.0) (2026-11-12)

**Note:** Version bump only for package @esposter/shared-node

# [4.9.0](https://github.com/Esposter/Esposter/compare/v4.8.0...v4.9.0) (2026-11-11)

### Features

* every published package names what it is, what it plugs into and what it solves in five to ten keywords, a test holds their shape and the links the generator writes, and the generator no longer seeds typescript ([ca3fcd3](https://github.com/Esposter/Esposter/commit/ca3fcd3aeb7a16cfb97ef7e4b16cf4d03ec6a333))

# [4.8.0](https://github.com/Esposter/Esposter/compare/v4.7.0...v4.8.0) (2026-11-10)

**Note:** Version bump only for package @esposter/shared-node

# [4.7.0](https://github.com/Esposter/Esposter/compare/v4.6.0...v4.7.0) (2026-11-08)

**Note:** Version bump only for package @esposter/shared-node

# [4.6.0](https://github.com/Esposter/Esposter/compare/v4.5.0...v4.6.0) (2026-11-07)

**Note:** Version bump only for package @esposter/shared-node

# [4.5.0](https://github.com/Esposter/Esposter/compare/v4.4.0...v4.5.0) (2026-11-05)

### Bug Fixes

* **shared-node:** a failed cache write removes its part file ([e13a561](https://github.com/Esposter/Esposter/commit/e13a561ddd550e6f9b340acbfddf50bc672b4718))
* **shared-node:** one write-then-move helper serves the cache and the scripts' writers ([60cd2f6](https://github.com/Esposter/Esposter/commit/60cd2f62728149a61d101fa538f346351ec08c26))

# [4.4.0](https://github.com/Esposter/Esposter/compare/v4.3.3...v4.4.0) (2026-10-30)

### Bug Fixes

* **lint:** the findings the eight lint buckets could fix, with the rest left for their own decisions ([360085e](https://github.com/Esposter/Esposter/commit/360085e05db2e249b54851ffdba67556be107ebd))
* **lint:** the scripts, functions and shared packages' findings are fixed, or kept with the constraint that holds ([def559c](https://github.com/Esposter/Esposter/commit/def559c12d5dfe372710fce37138f4d50da71b4b))
* **lint:** usePdfViewer reports a followBookmark rejection as its siblings do, and the persona speech loop types its status ([8ebcf04](https://github.com/Esposter/Esposter/commit/8ebcf0424a7e1907acc4e259f6355b8f3269a8a9))
* **shared-node:** the execFile promisified form spreads its arguments as a rest call ([71fb50e](https://github.com/Esposter/Esposter/commit/71fb50ecec829a2f8d3ed3c6860914ae4d2c6406))

## [4.3.3](https://github.com/Esposter/Esposter/compare/v4.3.2...v4.3.3) (2026-10-22)

**Note:** Version bump only for package @esposter/shared-node

## [4.3.2](https://github.com/Esposter/Esposter/compare/v4.3.1...v4.3.2) (2026-10-21)

**Note:** Version bump only for package @esposter/shared-node

## [4.3.1](https://github.com/Esposter/Esposter/compare/v4.3.0...v4.3.1) (2026-10-21)

**Note:** Version bump only for package @esposter/shared-node

# [4.3.0](https://github.com/Esposter/Esposter/compare/v4.2.0...v4.3.0) (2026-10-21)

**Note:** Version bump only for package @esposter/shared-node

# [4.2.0](https://github.com/Esposter/Esposter/compare/v4.1.2...v4.2.0) (2026-10-14)

### Bug Fixes

* **shared-node:** the content cache refuses a name that is not a SHA-256 digest ([260483d](https://github.com/Esposter/Esposter/commit/260483d9cb1e1104d9ed6d85eba072e45597eb25))

## [4.1.2](https://github.com/Esposter/Esposter/compare/v4.1.1...v4.1.2) (2026-10-14)

**Note:** Version bump only for package @esposter/shared-node

## [4.1.1](https://github.com/Esposter/Esposter/compare/v4.1.0...v4.1.1) (2026-10-14)

### Bug Fixes

* **cache:** the content cache's entry declares its barrel, and the mirror test spreads its keys ([ac3caf8](https://github.com/Esposter/Esposter/commit/ac3caf8a875fde3802d3de8b4123046fd1f05e8b))
* **shared-node:** an undefined options argument to execSync is the options slot, so its window stays hidden ([d23eea3](https://github.com/Esposter/Esposter/commit/d23eea396605cd5bd576790582b64d771f0899ad))
* the review's findings on hidden spawns, the machine watch claim and the channel's decoding ([67da66e](https://github.com/Esposter/Esposter/commit/67da66eab5f59fd0050711d495a752278875f629))

### Performance Improvements

* **cache:** every game data read on a machine goes through one content-addressed cache ([5811b15](https://github.com/Esposter/Esposter/commit/5811b153a619670757202301869b5ee33e7074b6))

# [4.1.0](https://github.com/Esposter/Esposter/compare/v4.0.0...v4.1.0) (2026-10-13)

### Bug Fixes

* CI's lint, format and stale tests on ai/queue ([00520ac](https://github.com/Esposter/Esposter/commit/00520ac43384d6d2fe66858df17cbe7030d993f4))
* **shared-node:** the execFile wrapper keeps node's promisified form, and the repository file list spawns hidden ([1c177ee](https://github.com/Esposter/Esposter/commit/1c177ee7f2a8717f0710c619b1dd4c6d9ea4fa15))

# [4.0.0](https://github.com/Esposter/Esposter/compare/v3.9.0...v4.0.0) (2026-10-06)

**Note:** Version bump only for package @esposter/shared-node

# [3.9.0](https://github.com/Esposter/Esposter/compare/v3.8.1...v3.9.0) (2026-10-01)

**Note:** Version bump only for package @esposter/shared-node

## [3.8.1](https://github.com/Esposter/Esposter/compare/v3.8.0...v3.8.1) (2026-09-30)

**Note:** Version bump only for package @esposter/shared-node

# [3.8.0](https://github.com/Esposter/Esposter/compare/v3.7.0...v3.8.0) (2026-09-30)

**Note:** Version bump only for package @esposter/shared-node

# [3.7.0](https://github.com/Esposter/Esposter/compare/v3.6.0...v3.7.0) (2026-09-29)

**Note:** Version bump only for package @esposter/shared-node

# [3.6.0](https://github.com/Esposter/Esposter/compare/v3.5.1...v3.6.0) (2026-09-29)

**Note:** Version bump only for package @esposter/shared-node

## [3.5.1](https://github.com/Esposter/Esposter/compare/v3.5.0...v3.5.1) (2026-09-28)

**Note:** Version bump only for package @esposter/shared-node

# [3.5.0](https://github.com/Esposter/Esposter/compare/v3.4.0...v3.5.0) (2026-09-28)

**Note:** Version bump only for package @esposter/shared-node

# [3.4.0](https://github.com/Esposter/Esposter/compare/v3.3.0...v3.4.0) (2026-09-26)

**Note:** Version bump only for package @esposter/shared-node

# [3.3.0](https://github.com/Esposter/Esposter/compare/v3.2.0...v3.3.0) (2026-09-26)

### Bug Fixes

* main goes green — a typecheck, two lint reds, four failing tests and two size snapshots ([d3ad39f](https://github.com/Esposter/Esposter/commit/d3ad39fd18fcd6b69cb10dd3733c90afaff5694a))
* **repair:** the release's size snapshots and a theme paragraph two docs pages both told ([88ff083](https://github.com/Esposter/Esposter/commit/88ff083a2e1289ce05dac47d562221542e2cd62d))

### Performance Improvements

* every awaiting loop overlaps its work or states the shape that keeps it sequential, held by no-await-in-loop ([97c5194](https://github.com/Esposter/Esposter/commit/97c519469ec01364fcd43512096892b67d305461))

# [3.2.0](https://github.com/Esposter/Esposter/compare/v3.0.0...v3.2.0) (2026-09-17)

**Note:** Version bump only for package @esposter/shared-node

# [3.1.0](https://github.com/Esposter/Esposter/compare/v3.0.0...v3.1.0) (2026-09-17)

**Note:** Version bump only for package @esposter/shared-node

# [3.0.0](https://github.com/Esposter/Esposter/compare/v2.40.0...v3.0.0) (2026-09-12)

**Note:** Version bump only for package @esposter/shared-node

# [2.40.0](https://github.com/Esposter/Esposter/compare/v2.39.0...v2.40.0) (2026-09-10)

### Bug Fixes

* bench ([879ae0a](https://github.com/Esposter/Esposter/commit/879ae0aaa5d9a31da4ea77b958e12ba849139fbf))
* types and tests ([7feaa01](https://github.com/Esposter/Esposter/commit/7feaa0196bda870d7a6cc30a27d10e9dd89384f4))

# [2.39.0](https://github.com/Esposter/Esposter/compare/v2.38.1...v2.39.0) (2026-09-04)

### Bug Fixes

* **ci:** unbreak the function deploy pnpm 12 broke, and pin the rule ([6c874d2](https://github.com/Esposter/Esposter/commit/6c874d274abeab8072e782838c709f9db86bff7f))
* **platform:** the size snapshots measure files the build emits ([4731e95](https://github.com/Esposter/Esposter/commit/4731e95d07487f58d646ae1ce7607e9ad255dd72))

### Performance Improvements

* **platform:** the build generates its own barrel, and skips it when it can ([696835c](https://github.com/Esposter/Esposter/commit/696835c457837d8737b8cd09b940dc97577cfc24))

## [2.38.1](https://github.com/Esposter/Esposter/compare/v2.38.0...v2.38.1) (2026-08-23)

**Note:** Version bump only for package @esposter/shared-node

# [2.38.0](https://github.com/Esposter/Esposter/compare/v2.37.2...v2.38.0) (2026-08-23)

**Note:** Version bump only for package @esposter/shared-node

## [2.37.2](https://github.com/Esposter/Esposter/compare/v2.37.1...v2.37.2) (2026-08-14)

**Note:** Version bump only for package @esposter/shared-node

## [2.37.1](https://github.com/Esposter/Esposter/compare/v2.37.0...v2.37.1) (2026-08-14)

**Note:** Version bump only for package @esposter/shared-node

# [2.37.0](https://github.com/Esposter/Esposter/compare/v2.36.0...v2.37.0) (2026-08-14)

### Bug Fixes

* **build:** stop the shared build preset from squatting on configuration's own build config ([7926319](https://github.com/Esposter/Esposter/commit/792631944592810a2a60eb24184fdd0c3de45555))
* test renames ([c106891](https://github.com/Esposter/Esposter/commit/c1068915c3c9e9f277332641a328e010ea7abe33))

# [2.36.0](https://github.com/Esposter/Esposter/compare/v2.35.0...v2.36.0) (2026-07-30)

### Bug Fixes

* address local code review findings on PR [#1027](https://github.com/Esposter/Esposter/issues/1027) ([e9d5c10](https://github.com/Esposter/Esposter/commit/e9d5c104290331de9b86a94c0886b1a71503389f))
* docs and snapshots ([211fee5](https://github.com/Esposter/Esposter/commit/211fee5280c8f3697cf021800178ed5be0edee7c))
* search the end marker after the begin marker, and scope typedoc entrypoints ([d5b0991](https://github.com/Esposter/Esposter/commit/d5b0991def5b4e32717805ac45369e60945b7740))
* **shared-node:** validate dead-letter blobs and add a replay entry point ([a48d6ff](https://github.com/Esposter/Esposter/commit/a48d6ff0182eeeb3b79879b6b4b0af4d1acd5e97))
* snapshots ([f5eadf4](https://github.com/Esposter/Esposter/commit/f5eadf4a15126ab6c3de9d088f1419bd6ea625db))
* sort buildDriftReport test map entries (perfectionist/sort-maps) ([7ad3b38](https://github.com/Esposter/Esposter/commit/7ad3b38c5c41d2ed3c197159695d6715ebc71313))
* tests and virrun ([eef931f](https://github.com/Esposter/Esposter/commit/eef931f4af59f56934391cf81d63bfa88b092044))
* update snapshots ([ba935c5](https://github.com/Esposter/Esposter/commit/ba935c539d05bee6423cc71fa3fcab21a3278708))
* wip ([efe6f55](https://github.com/Esposter/Esposter/commit/efe6f553039e9e05c48ed7600073748038a75f6d))

### Features

* **infra:** Event Grid dead-letter container, retry tightening, and replay script ([df83e24](https://github.com/Esposter/Esposter/commit/df83e246ced8a7be1d5ce415544ca7e5ac0d09e1))
* message search index status + rebuild tooling ([65149f2](https://github.com/Esposter/Esposter/commit/65149f2715979273e132b5c0aeda4de7bbb1c448))

# [2.35.0](https://github.com/Esposter/Esposter/compare/v2.34.2...v2.35.0) (2026-07-15)

### Bug Fixes

* enums and arrays ([faa3f2f](https://github.com/Esposter/Esposter/commit/faa3f2fc2d8e7453fead1ba02cb9b0f294b1b70f))
* indicator ([713f7fc](https://github.com/Esposter/Esposter/commit/713f7fc14e2e159707e08ae0427511bd216260e1))
* snapshot ([7f06a8d](https://github.com/Esposter/Esposter/commit/7f06a8dc107f8ce8feb5746c51cd7dc964cc6bb6))
* snapshots ([9764b23](https://github.com/Esposter/Esposter/commit/9764b23ba8be5cb84229baf997f54ce00c9cef98))
* tighten zod schemas ([2676108](https://github.com/Esposter/Esposter/commit/2676108ab50ca99ccb56d4e1db00ac749fc084f3))
* wip ([cf2c92b](https://github.com/Esposter/Esposter/commit/cf2c92b108efb84bad50e151bb749b9cf3257bf8))

## [2.34.2](https://github.com/Esposter/Esposter/compare/v2.34.1...v2.34.2) (2026-07-05)

### Bug Fixes

* lint and snapshot ([f97bf86](https://github.com/Esposter/Esposter/commit/f97bf867b5e420c861754bfb0cd9c2a48e9ee1cc))

## [2.34.1](https://github.com/Esposter/Esposter/compare/v2.34.0...v2.34.1) (2026-07-04)

**Note:** Version bump only for package @esposter/shared-node

# [2.34.0](https://github.com/Esposter/Esposter/compare/v2.33.0...v2.34.0) (2026-07-04)

**Note:** Version bump only for package @esposter/shared-node

# [2.33.0](https://github.com/Esposter/Esposter/compare/v2.32.1...v2.33.0) (2026-07-03)

### Bug Fixes

* cleanup debug logs ([fa0a35d](https://github.com/Esposter/Esposter/commit/fa0a35daae80aadf3d32745aec9b4e5c165cc614))
* tests and snapshot ([ecf9684](https://github.com/Esposter/Esposter/commit/ecf9684d78fe741545cb785392a5dab40be237c3))

## [2.32.1](https://github.com/Esposter/Esposter/compare/v2.32.0...v2.32.1) (2026-07-01)

**Note:** Version bump only for package @esposter/shared-node

# [2.32.0](https://github.com/Esposter/Esposter/compare/v2.31.1...v2.32.0) (2026-07-01)

### Features

* fixed-iteration benchmark runner for machine-stable results ([6be4473](https://github.com/Esposter/Esposter/commit/6be4473066c634fd57ab854c59175316d24f9dde))

## [2.31.1](https://github.com/Esposter/Esposter/compare/v2.31.0...v2.31.1) (2026-06-25)

**Note:** Version bump only for package @esposter/shared-node

# [2.31.0](https://github.com/Esposter/Esposter/compare/v2.30.0...v2.31.0) (2026-06-25)

### Features

* add CodSpeed hosted benchmarking dashboard ([28efb0e](https://github.com/Esposter/Esposter/commit/28efb0e92eeb7865be9a54f52e25049dc08510fd))

# [2.30.0](https://github.com/Esposter/Esposter/compare/v2.29.0...v2.30.0) (2026-06-24)

### Bug Fixes

* emit oxfmt-aligned bench tables and guard empty bench samples ([640154c](https://github.com/Esposter/Esposter/commit/640154c2fba53330bb82259f40d9696c177112d1))
* explicit ZodObject annotations for isolated-declaration schemas; self-contained sandbox-runtime bundle ([7bf39bc](https://github.com/Esposter/Esposter/commit/7bf39bcb60235cef870fc1dab9abba66fe313390))
* lint ([d3f4f0c](https://github.com/Esposter/Esposter/commit/d3f4f0c40fb00cea162eef682eb35a113564eebe))
* prefer-string-raw lint + dependency-check script refactor ([f712f0d](https://github.com/Esposter/Esposter/commit/f712f0d63ed5a4928ce6eb46276c3425a9777e0c))
* wip ([b0aa40f](https://github.com/Esposter/Esposter/commit/b0aa40fc4865554a7ed6f3cb6b172409dcc0bfc8))

### Features

* root recursive bench script + vs-base multiplier in bench report ([ebb4afe](https://github.com/Esposter/Esposter/commit/ebb4afe18df064792017dffce39e0910082ebd08))
* shared-node bench reporter + migrate benches to vitest bench ([0e39cf7](https://github.com/Esposter/Esposter/commit/0e39cf713eea30d36d50879ba4d56a6bf00fe73e))
