# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

# [4.27.0](https://github.com/Esposter/Esposter/compare/v4.26.0...v4.27.0) (2026-12-31)

### Bug Fixes

* **tooling:** preserve membership guards and align formatting with Oxc ([b8aac2f](https://github.com/Esposter/Esposter/commit/b8aac2fdda5bc303099210b8c3837075ff83a0d7))

# [4.26.0](https://github.com/Esposter/Esposter/compare/v4.25.0...v4.26.0) (2026-12-27)

**Note:** Version bump only for package vue-phaserjs

# [4.25.0](https://github.com/Esposter/Esposter/compare/v4.24.2...v4.25.0) (2026-12-26)

**Note:** Version bump only for package vue-phaserjs

## [4.24.2](https://github.com/Esposter/Esposter/compare/v4.24.1...v4.24.2) (2026-12-19)

**Note:** Version bump only for package vue-phaserjs

## [4.24.1](https://github.com/Esposter/Esposter/compare/v4.24.0...v4.24.1) (2026-12-17)

**Note:** Version bump only for package vue-phaserjs

# [4.24.0](https://github.com/Esposter/Esposter/compare/v4.23.0...v4.24.0) (2026-12-16)

**Note:** Version bump only for package vue-phaserjs

# [4.23.0](https://github.com/Esposter/Esposter/compare/v4.22.0...v4.23.0) (2026-12-14)

### Bug Fixes

* **genshin-world:** the red lint and typecheck on ai/queue, the post pipeline host typed as the engine's ([78bb8d2](https://github.com/Esposter/Esposter/commit/78bb8d2b4c65a90110d764b123d106338e4dad62))
* **packages:** the lint errors the explicit imports left are cleared ([381ac0d](https://github.com/Esposter/Esposter/commit/381ac0d543ef35921f1f82935e5a18d5640e50fd))

### Features

* **vue-phaserjs:** the package compiles with Vapor, since the pinned Vue delivers events emitted from onUnmounted ([fdc3039](https://github.com/Esposter/Esposter/commit/fdc30391afa0e637dc247085ff30b4c83cf80d59))

# [4.22.0](https://github.com/Esposter/Esposter/compare/v4.21.0...v4.22.0) (2026-12-05)

**Note:** Version bump only for package vue-phaserjs

# [4.21.0](https://github.com/Esposter/Esposter/compare/v4.20.0...v4.21.0) (2026-12-03)

**Note:** Version bump only for package vue-phaserjs

# [4.20.0](https://github.com/Esposter/Esposter/compare/v4.19.0...v4.20.0) (2026-12-02)

### Bug Fixes

* **configuration:** the auto-import declarations are lint clean, so oxlint reads them ([59627eb](https://github.com/Esposter/Esposter/commit/59627eb5ac7e3d28233aaf2eb1c9ba0cc4d6de15))
* **deps:** the vize family is held at 0.815.0, since 0.816 breaks the app's build (vize[#14148](https://github.com/Esposter/Esposter/issues/14148)) ([001df7f](https://github.com/Esposter/Esposter/commit/001df7f91b9d969790667682e1e6b37a2f7ef1c4)), closes [vize#14056](https://github.com/vize/issues/14056) [vize#14147](https://github.com/vize/issues/14147)

# [4.19.0](https://github.com/Esposter/Esposter/compare/v4.18.0...v4.19.0) (2026-11-27)

### Features

* **web:** the app compiles its components through the Vize Nuxt module again, and the catalog takes the newest releases ([5e78324](https://github.com/Esposter/Esposter/commit/5e78324d0500911eae0676155ebc3ed7cb391d53)), closes [ubugeeei-prod/vize#13567](https://github.com/ubugeeei-prod/vize/issues/13567)

# [4.18.0](https://github.com/Esposter/Esposter/compare/v4.17.0...v4.18.0) (2026-11-27)

**Note:** Version bump only for package vue-phaserjs

# [4.17.0](https://github.com/Esposter/Esposter/compare/v4.16.0...v4.17.0) (2026-11-25)

### Bug Fixes

* **build:** genshin-world and vue-phaserjs list as peers only the packages one instance must be shared for ([c558cbe](https://github.com/Esposter/Esposter/commit/c558cbeea2b98f33638c72f705316b731b2cf2da))
* **build:** type-fest and vite list in dependencies where a published declaration names them ([ce870e0](https://github.com/Esposter/Esposter/commit/ce870e0ab8e7c8cc8e3ed6f88e2184928a9f3a00))
* **configuration:** the Vue packages' auto-import declarations carry no lint directive, since the configuration writes them through unimport ([7a269fe](https://github.com/Esposter/Esposter/commit/7a269fe339e911252651bd6d8d7d08c28cd4dd27))
* **lint:** the vue-phaserjs tests give each vi.fn its signature, and the helpers that capture nothing sit at module scope ([c14f04a](https://github.com/Esposter/Esposter/commit/c14f04a586896d8842cb07d7854f1fbcef05955f))
* **phaserjs:** the render nodes' three configured stores are written to the game object, not accepted and dropped ([4734690](https://github.com/Esposter/Esposter/commit/47346905bb1156d07c5f6e26e8eddd189d714008))
* **vue-phaserjs:** a canvas's 2d context is a plain property, so vi.restoreAllMocks cannot leave Phaser's pooled canvas with no context ([c73628e](https://github.com/Esposter/Esposter/commit/c73628ec095a5eca1434be93c5a37bc470d1283e))
* **vue-phaserjs:** a file's canvas spies outlive it, so Phaser's cross-file canvas reads still find a mock context ([70580fe](https://github.com/Esposter/Esposter/commit/70580fe3cea07dc0788d680e0e7b9f82f7c8f030))
* **vue-phaserjs:** a slider on a zero-length segment keeps its value on a drag ([e85e274](https://github.com/Esposter/Esposter/commit/e85e27458bff1b6a69cfc10396ee382bbacad06f))
* **vue-phaserjs:** clearing a shape's fill colour leaves its fill as it was, as the alpha setter does ([3df904c](https://github.com/Esposter/Esposter/commit/3df904cab52ed1ffc34a5d1eb9d5f11b6f5405fe))
* **vue-phaserjs:** the zero-length segment comment is kept once, above its guard ([bdd4e05](https://github.com/Esposter/Esposter/commit/bdd4e05867a69c6980e3d373751f613e813a5b8b))

### Features

* **oxlint:** the selector-ban lists move to TypeScript, each scoped to its own paths and discovered by the plugin ([d5054e3](https://github.com/Esposter/Esposter/commit/d5054e30e21912f7341c1ce25b50578c51d372e8))

# [4.16.0](https://github.com/Esposter/Esposter/compare/v4.15.0...v4.16.0) (2026-11-22)

**Note:** Version bump only for package vue-phaserjs

# [4.15.0](https://github.com/Esposter/Esposter/compare/v4.14.0...v4.15.0) (2026-11-22)

**Note:** Version bump only for package vue-phaserjs

# [4.14.0](https://github.com/Esposter/Esposter/compare/v4.13.0...v4.14.0) (2026-11-21)

### Bug Fixes

* **configuration:** an unannotated is*/has* function whose body is a boolean is check* ([4085872](https://github.com/Esposter/Esposter/commit/408587267529ecb6e819acf92ad268d92cba1bc0))
* **deps:** the manifests that inline type-fest or vize record the versions the lockfile resolves, as the build writes them ([75c0941](https://github.com/Esposter/Esposter/commit/75c09411d50183d0936361726abad10eb721014e))
* **vue-phaserjs:** a create listener that unmounts the component stops its game object from being made ([2ed9780](https://github.com/Esposter/Esposter/commit/2ed97807facdac0e9fec06ce9127d4b20f11e6d0))

# [4.13.0](https://github.com/Esposter/Esposter/compare/v4.12.0...v4.13.0) (2026-11-19)

**Note:** Version bump only for package vue-phaserjs

# [4.12.0](https://github.com/Esposter/Esposter/compare/v4.11.0...v4.12.0) (2026-11-16)

**Note:** Version bump only for package vue-phaserjs

# [4.11.0](https://github.com/Esposter/Esposter/compare/v4.10.1...v4.11.0) (2026-11-14)

**Note:** Version bump only for package vue-phaserjs

## [4.10.1](https://github.com/Esposter/Esposter/compare/v4.10.0...v4.10.1) (2026-11-13)

**Note:** Version bump only for package vue-phaserjs

# [4.10.0](https://github.com/Esposter/Esposter/compare/v4.9.0...v4.10.0) (2026-11-12)

**Note:** Version bump only for package vue-phaserjs

# [4.9.0](https://github.com/Esposter/Esposter/compare/v4.8.0...v4.9.0) (2026-11-11)

**Note:** Version bump only for package vue-phaserjs

# [4.8.0](https://github.com/Esposter/Esposter/compare/v4.7.0...v4.8.0) (2026-11-10)

**Note:** Version bump only for package vue-phaserjs

# [4.7.0](https://github.com/Esposter/Esposter/compare/v4.6.0...v4.7.0) (2026-11-08)

**Note:** Version bump only for package vue-phaserjs

# [4.6.0](https://github.com/Esposter/Esposter/compare/v4.5.0...v4.6.0) (2026-11-07)

**Note:** Version bump only for package vue-phaserjs

# [4.5.0](https://github.com/Esposter/Esposter/compare/v4.4.0...v4.5.0) (2026-11-05)

### Bug Fixes

* **build:** a Vue package's components keep their type imports, since the declaration build names a slot type only through one ([1a8b590](https://github.com/Esposter/Esposter/commit/1a8b5905eb1a268b813f95880653ed8a2c1d47ad))
* **lint:** the oxlint autofix is applied over the tree, so its fixable errors stop reddening the Lint job ([cf8d057](https://github.com/Esposter/Esposter/commit/cf8d057edf1afad9821b04c23d5084b3b5add11e))
* **vue-phaserjs:** a cleared game is gone from the store, so the next game set is read back ([6232df9](https://github.com/Esposter/Esposter/commit/6232df9008d7a8f7d9797e149202bad7026c3138))
* **vue-phaserjs:** a component's lifecycle listener stops when the component unmounts, except its shutdown ([aa674ab](https://github.com/Esposter/Esposter/commit/aa674ab5bac44f68cd5f7b964dfef3c0b580dc23))
* **vue-phaserjs:** a game unmounted before ready is destroyed with no Phaser throw under test ([61903c6](https://github.com/Esposter/Esposter/commit/61903c663372b4be87d0b9568cd00f979f906cb1))
* **vue-phaserjs:** a game's scene keys clear when the game is set or cleared, so a return finds no stale scene ([db59a3d](https://github.com/Esposter/Esposter/commit/db59a3d4a0a3499e113f8e8ee23c6ee28942d5d3))
* **vue-phaserjs:** a nine slice's four slices follow their configuration ([62838f1](https://github.com/Esposter/Esposter/commit/62838f1efe8a3ca6679024b8ec2fd6eb7cb8ea7d))
* **vue-phaserjs:** a paused or loading scene shuts down when its component unmounts or the root moves on ([cdae7c6](https://github.com/Esposter/Esposter/commit/cdae7c6963784207943240a2a81685c59f5774a3))
* **vue-phaserjs:** a tilemap built by a key change before its scene creates is destroyed, so one is held ([472e844](https://github.com/Esposter/Esposter/commit/472e844a60959eb7ad245232d3a4e45c3582da87))
* **vue-phaserjs:** a tween on a destroyed game object still completes, and a replaced one never does ([ce7bf12](https://github.com/Esposter/Esposter/commit/ce7bf12a44db7c84bb3599d760c286749543af75))
* **vue-phaserjs:** a video's undefined muted or volume leaves it as it is ([98fdac7](https://github.com/Esposter/Esposter/commit/98fdac71305b3c34348581feb67ef43d9383bf58))
* **vue-phaserjs:** an isometric shape's size and height follow their configuration ([e51005d](https://github.com/Esposter/Esposter/commit/e51005d394e8b1ec145a3765408339ebd468ff53))
* **vue-phaserjs:** an update to undefined emits the game object's own value, as setup does ([98218ee](https://github.com/Esposter/Esposter/commit/98218eefa77b7bd350debda7df144e446893e8c1))
* **vue-phaserjs:** one unmount flag guards the setters, and the lifecycle README says a handler ends with its component ([b6ab5ec](https://github.com/Esposter/Esposter/commit/b6ab5ec456074c4cd2cd877c8efa2268a6611ebd))
* **vue-phaserjs:** the external Tiled loader caches a copy of the tilemap object, so a second visit to the dungeons loads ([9032db8](https://github.com/Esposter/Esposter/commit/9032db89b68d3954cb5e7abbc133a6faa163394a))
* **vue-phaserjs:** the two comments open on prose, not on a Phaser method name ([845033f](https://github.com/Esposter/Esposter/commit/845033f1fcb6b2facafd65dd529f71b22fcfdd3e))

# [4.4.0](https://github.com/Esposter/Esposter/compare/v4.3.3...v4.4.0) (2026-10-30)

### Bug Fixes

* bundle size ([7534bff](https://github.com/Esposter/Esposter/commit/7534bffb0c6ce1e9469c189b47113d8c074384dd))
* **ci:** skip the Tiled tileset .tsx files in oxlint and refresh the vue-phaserjs bundle size ([0c3988f](https://github.com/Esposter/Esposter/commit/0c3988f11cc2107ec056995ca05bce7d5fa4fd74))
* **configuration:** the Vue build's `eager` and `vue` options move under dts.tsc ([6e82397](https://github.com/Esposter/Esposter/commit/6e82397969e6a430bfb1b343839c98dd00a2ca39))
* **genshin:** the vize-pipeline packages declare vue-tsc, which their declaration builds need ([12a30ba](https://github.com/Esposter/Esposter/commit/12a30ba544fa66138ef8d10eccc6ac181d965a1d))
* **lint:** the enum findings the enum groups could fix, with the date-token guard shared once ([66515ba](https://github.com/Esposter/Esposter/commit/66515ba17bee983d06454f2b91c4a5eb46dd9f96))
* **lint:** the oxlint pass, knip and the typecheck that failed CI's Lint and Typecheck jobs are green ([ee125bb](https://github.com/Esposter/Esposter/commit/ee125bbfa097ffc62a91be52a3ce45012caffeee)), closes [#src](https://github.com/Esposter/Esposter/issues/src)
* **vue-phaserjs:** a failed scene add logs once, and a tileset's fields reuse omitUndefined ([815e628](https://github.com/Esposter/Esposter/commit/815e6285857307c3a29fabc87315dd4cf46708d0))
* **vue-phaserjs:** satisfy the CI lint and typecheck jobs for the lifecycle and fill changes ([62faf3e](https://github.com/Esposter/Esposter/commit/62faf3e8785d3c34a8d09dc3397ca9b021022896))
* **vue-phaserjs:** tear scenes, tilemaps and tweens down in lifecycle order ([4c38bcf](https://github.com/Esposter/Esposter/commit/4c38bcfd62c6e09ff4747a897a371c7a1a7c260e))
* **vue-phaserjs:** the canvas mock is cast, since tsrs and vue-tsc disagree on the DOM canvas type ([9d1bb6f](https://github.com/Esposter/Esposter/commit/9d1bb6fc195f970e1ad1eff96581a99a0d0052ed))
* **vue-phaserjs:** the event keys are narrowed by their own membership check, since Object.keys yields only own keys ([5b372ef](https://github.com/Esposter/Esposter/commit/5b372ef5a1b34b387ec15787068b8b011f01a81e))
* **vue-phaserjs:** the setter maps pass the package's eslint, which orders their imports and keys ([ad4a8fd](https://github.com/Esposter/Esposter/commit/ad4a8fda556809d597ca7763c282132f99e07878))

### Features

* **vue-phaserjs:** wait for a scene's next tick, settling on its shutdown ([3785464](https://github.com/Esposter/Esposter/commit/37854641b1e8e26f418752ee4b59a439be8b1275))

## [4.3.3](https://github.com/Esposter/Esposter/compare/v4.3.2...v4.3.3) (2026-10-22)

**Note:** Version bump only for package vue-phaserjs

## [4.3.2](https://github.com/Esposter/Esposter/compare/v4.3.1...v4.3.2) (2026-10-21)

**Note:** Version bump only for package vue-phaserjs

## [4.3.1](https://github.com/Esposter/Esposter/compare/v4.3.0...v4.3.1) (2026-10-21)

**Note:** Version bump only for package vue-phaserjs

# [4.3.0](https://github.com/Esposter/Esposter/compare/v4.2.0...v4.3.0) (2026-10-21)

**Note:** Version bump only for package vue-phaserjs

# [4.2.0](https://github.com/Esposter/Esposter/compare/v4.1.2...v4.2.0) (2026-10-14)

### Bug Fixes

* **ci:** the size snapshots of genshin-world, vue-phaserjs and infra match CI's builds ([70ac3c0](https://github.com/Esposter/Esposter/commit/70ac3c091474c8a0058dca8d0e354137f1b42c68))

## [4.1.2](https://github.com/Esposter/Esposter/compare/v4.1.1...v4.1.2) (2026-10-14)

**Note:** Version bump only for package vue-phaserjs

## [4.1.1](https://github.com/Esposter/Esposter/compare/v4.1.0...v4.1.1) (2026-10-14)

**Note:** Version bump only for package vue-phaserjs

# [4.1.0](https://github.com/Esposter/Esposter/compare/v4.0.0...v4.1.0) (2026-10-13)

### Bug Fixes

* the review fixers' oxlint reds across thirty files ([c941591](https://github.com/Esposter/Esposter/commit/c94159170bc330a6b884c34bff6d06b50db06246))
* the typecheck reds CI reached once its setup passed ([a59adbd](https://github.com/Esposter/Esposter/commit/a59adbd950b96d5fb6bef9874c3d157ec6f9ad69))
* **vue-phaserjs:** type the animation completion event instead of suppressing it ([a9f65e1](https://github.com/Esposter/Esposter/commit/a9f65e1812dc070dadb606ca58b9ca4e5baaade9))

# [4.0.0](https://github.com/Esposter/Esposter/compare/v3.9.0...v4.0.0) (2026-10-06)

### Features

* **configuration:** a Vue package reports an attribute HTML does not define on a native element ([3be1034](https://github.com/Esposter/Esposter/commit/3be1034d17a69810d2825c6d4bf08189320c0ebd))

# [3.9.0](https://github.com/Esposter/Esposter/compare/v3.8.1...v3.9.0) (2026-10-01)

### Features

* **lint:** ban provide and inject outside a library's subtree context ([1a4b815](https://github.com/Esposter/Esposter/commit/1a4b8150e97525328f4a35788023c6a90341808a))

## [3.8.1](https://github.com/Esposter/Esposter/compare/v3.8.0...v3.8.1) (2026-09-30)

**Note:** Version bump only for package vue-phaserjs

# [3.8.0](https://github.com/Esposter/Esposter/compare/v3.7.0...v3.8.0) (2026-09-30)

**Note:** Version bump only for package vue-phaserjs

# [3.7.0](https://github.com/Esposter/Esposter/compare/v3.6.0...v3.7.0) (2026-09-29)

**Note:** Version bump only for package vue-phaserjs

# [3.6.0](https://github.com/Esposter/Esposter/compare/v3.5.1...v3.6.0) (2026-09-29)

### Bug Fixes

* **lint:** turn on no-empty-object-type, no-unsafe-function-type and require-module-specifiers ([d2121d1](https://github.com/Esposter/Esposter/commit/d2121d12049c9b8cc7325505cb18b5fe6f41fe3f))

## [3.5.1](https://github.com/Esposter/Esposter/compare/v3.5.0...v3.5.1) (2026-09-28)

**Note:** Version bump only for package vue-phaserjs

# [3.5.0](https://github.com/Esposter/Esposter/compare/v3.4.0...v3.5.0) (2026-09-28)

### Bug Fixes

* **vue-phaserjs:** sort the ExternalSceneStore imports, refresh the size snapshots, and resolve a skill citation ([597b18c](https://github.com/Esposter/Esposter/commit/597b18c368afac44452f9e8a5d2f6a793a218c15))

# [3.4.0](https://github.com/Esposter/Esposter/compare/v3.3.0...v3.4.0) (2026-09-26)

**Note:** Version bump only for package vue-phaserjs

# [3.3.0](https://github.com/Esposter/Esposter/compare/v3.2.0...v3.3.0) (2026-09-26)

### Bug Fixes

* main goes green — a typecheck, two lint reds, four failing tests and two size snapshots ([d3ad39f](https://github.com/Esposter/Esposter/commit/d3ad39fd18fcd6b69cb10dd3733c90afaff5694a))
* main is green — six size snapshots rebuilt, the merge rule left to its page, and a walkthrough constant moved in ([6e60c65](https://github.com/Esposter/Esposter/commit/6e60c659e2a2a4f5409aab82e93691930da7964f))
* main's reds — a spread mapped, three size snapshots, the about snapshot, and Escape in the token field's panel ([2575519](https://github.com/Esposter/Esposter/commit/2575519d33337b145c836ee4e5046ed35ed41e55))
* **repair:** the release's size snapshots and a theme paragraph two docs pages both told ([88ff083](https://github.com/Esposter/Esposter/commit/88ff083a2e1289ce05dac47d562221542e2cd62d))
* **vue-phaserjs:** Container and Tilemap hold their Phaser object raw ([98c0b39](https://github.com/Esposter/Esposter/commit/98c0b39f87baa3c24632a8cc1a5e3b82819ca6a0))

### Features

* **lint:** every disable directive states its reason, held by a rule in each linter ([c1ddb8c](https://github.com/Esposter/Esposter/commit/c1ddb8ca2a6471e645345a6f7df1379b95d1d2ff))

### Performance Improvements

* every awaiting loop overlaps its work or states the shape that keeps it sequential, held by no-await-in-loop ([97c5194](https://github.com/Esposter/Esposter/commit/97c519469ec01364fcd43512096892b67d305461))

# [3.2.0](https://github.com/Esposter/Esposter/compare/v3.0.0...v3.2.0) (2026-09-17)

### Bug Fixes

* **lint:** the type-import split's sort reaches the files the rule change left unsorted ([3f6663f](https://github.com/Esposter/Esposter/commit/3f6663fe2375f654a8c5adfec0cb88fa3f418617))
* snapshots ([23fe39b](https://github.com/Esposter/Esposter/commit/23fe39b5ea8f2076d4261736acd106eb50518dc7))
* **vue-phaserjs:** preserve state on partial setter updates ([ee61986](https://github.com/Esposter/Esposter/commit/ee6198698491058862ecc76377308957afdf6637))
* **vue-phaserjs:** the animation setter removes only the listener it owns ([ae8f796](https://github.com/Esposter/Esposter/commit/ae8f79609f91740c094846d7d594ab6c61341680))

### Features

* **lint:** consistent-type-imports is on for .ts ([3a425e3](https://github.com/Esposter/Esposter/commit/3a425e330adbd87ae137d5c0ea3502e0d1425b04))

# [3.1.0](https://github.com/Esposter/Esposter/compare/v3.0.0...v3.1.0) (2026-09-17)

### Bug Fixes

* **lint:** the type-import split's sort reaches the files the rule change left unsorted ([3f6663f](https://github.com/Esposter/Esposter/commit/3f6663fe2375f654a8c5adfec0cb88fa3f418617))
* snapshots ([23fe39b](https://github.com/Esposter/Esposter/commit/23fe39b5ea8f2076d4261736acd106eb50518dc7))
* **vue-phaserjs:** preserve state on partial setter updates ([ee61986](https://github.com/Esposter/Esposter/commit/ee6198698491058862ecc76377308957afdf6637))
* **vue-phaserjs:** the animation setter removes only the listener it owns ([ae8f796](https://github.com/Esposter/Esposter/commit/ae8f79609f91740c094846d7d594ab6c61341680))

### Features

* **lint:** consistent-type-imports is on for .ts ([3a425e3](https://github.com/Esposter/Esposter/commit/3a425e330adbd87ae137d5c0ea3502e0d1425b04))

# [3.0.0](https://github.com/Esposter/Esposter/compare/v2.40.0...v3.0.0) (2026-09-12)

**Note:** Version bump only for package vue-phaserjs

# [2.40.0](https://github.com/Esposter/Esposter/compare/v2.39.0...v2.40.0) (2026-09-10)

### Bug Fixes

* **vue-phaserjs:** a re-render re-applies a setter only when its value changed ([8b5cb8f](https://github.com/Esposter/Esposter/commit/8b5cb8fc1b858f3a0206f12be7121cafbe54af20))
* **vue-phaserjs:** the root scene key is absent, not empty ([6428145](https://github.com/Esposter/Esposter/commit/64281452071980b8496ef04988b3dd30b5d51062))

# [2.39.0](https://github.com/Esposter/Esposter/compare/v2.38.1...v2.39.0) (2026-09-04)

### Bug Fixes

* bundle size ([7f6168f](https://github.com/Esposter/Esposter/commit/7f6168f41e4c36242cb682bdad15c97ccadecedb))
* **ci:** unbreak the function deploy pnpm 12 broke, and pin the rule ([6c874d2](https://github.com/Esposter/Esposter/commit/6c874d274abeab8072e782838c709f9db86bff7f))
* **lint:** re-sort the declarations the shorter props name reorders ([5fdb447](https://github.com/Esposter/Esposter/commit/5fdb44731cc255c02ba2314d1eaded356a6e9615))
* **platform:** the size snapshots measure files the build emits ([4731e95](https://github.com/Esposter/Esposter/commit/4731e95d07487f58d646ae1ce7607e9ad255dd72))
* **platform:** vue-phaserjs's augmentation points merge from source ([58210ab](https://github.com/Esposter/Esposter/commit/58210ab44ce93fca697dc9df5511355a59aa3716))
* **vue-phaserjs:** sleepScene settles on shutdown, so a stopped scene strands no caller ([e1f45c8](https://github.com/Esposter/Esposter/commit/e1f45c884bb915c3f113c4aa6082e6e9e19b16f9))

### Performance Improvements

* **platform:** the build generates its own barrel, and skips it when it can ([696835c](https://github.com/Esposter/Esposter/commit/696835c457837d8737b8cd09b940dc97577cfc24))

## [2.38.1](https://github.com/Esposter/Esposter/compare/v2.38.0...v2.38.1) (2026-08-23)

### Bug Fixes

* **build:** type auto-imported symbols in the shipped declarations ([ba64193](https://github.com/Esposter/Esposter/commit/ba64193d34aeba0c1223bc1e6c7e2ee814e1b5a9)), closes [#1089](https://github.com/Esposter/Esposter/issues/1089)

# [2.38.0](https://github.com/Esposter/Esposter/compare/v2.37.2...v2.38.0) (2026-08-23)

### Bug Fixes

* **lint:** disable the .then ban where a fire-and-forget deregisters itself ([d8f76db](https://github.com/Esposter/Esposter/commit/d8f76db0818d0b3eed9dc60762906ad4e19ee612))

## [2.37.2](https://github.com/Esposter/Esposter/compare/v2.37.1...v2.37.2) (2026-08-14)

**Note:** Version bump only for package vue-phaserjs

## [2.37.1](https://github.com/Esposter/Esposter/compare/v2.37.0...v2.37.1) (2026-08-14)

**Note:** Version bump only for package vue-phaserjs

# [2.37.0](https://github.com/Esposter/Esposter/compare/v2.36.0...v2.37.0) (2026-08-14)

### Bug Fixes

* **build:** stop the shared build preset from squatting on configuration's own build config ([7926319](https://github.com/Esposter/Esposter/commit/792631944592810a2a60eb24184fdd0c3de45555))
* **ci:** green the two checks that have been red on develop ([49d5640](https://github.com/Esposter/Esposter/commit/49d5640418e97f4907d933820b266f65f51e1bba))
* dialog UI ([b708502](https://github.com/Esposter/Esposter/commit/b708502804a1848d172e4e5740bffc889c1c0b4e))
* lint + warnings ([a80e67d](https://github.com/Esposter/Esposter/commit/a80e67dc589d9b87d69270d741c35baadb150d3d))
* lint and snapshots ([9957a4a](https://github.com/Esposter/Esposter/commit/9957a4a6c46d712c1a9f49a4fb3ecf8af79bf5b3))
* remove disabling necessary rules ([17369c1](https://github.com/Esposter/Esposter/commit/17369c1a6e09bfcb3391539dfb803bb9abfe9f3a))
* **review:** address the open CodeRabbit findings ([68a3331](https://github.com/Esposter/Esposter/commit/68a333188408d4fdb3ef1c559c86247cb5a13a72))
* **review:** address the second round of CodeRabbit findings ([f8d62ad](https://github.com/Esposter/Esposter/commit/f8d62adef4e085c173530816c463ff814d73e2c8))
* **review:** drain the review findings and clear the root lint gate ([66c8f53](https://github.com/Esposter/Esposter/commit/66c8f53991305944abdd0d1df658229ce5197391))
* snapshot ([74cce8f](https://github.com/Esposter/Esposter/commit/74cce8fac939bc372ab413fbd8a8be1864c61941))
* test renames ([c106891](https://github.com/Esposter/Esposter/commit/c1068915c3c9e9f277332641a328e010ea7abe33))
* test snapshot ([b2c53e5](https://github.com/Esposter/Esposter/commit/b2c53e57650897c34eccdbd760e084a444639d5a))

# [2.36.0](https://github.com/Esposter/Esposter/compare/v2.35.0...v2.36.0) (2026-07-30)

### Bug Fixes

* docs ([f7ae114](https://github.com/Esposter/Esposter/commit/f7ae114e45ec268afb6e23f1219812ed6433c275))
* lint ([88f6724](https://github.com/Esposter/Esposter/commit/88f67243af9536f409658d4a17aa481ba5b8657d))
* lint ([a4868db](https://github.com/Esposter/Esposter/commit/a4868db6ed6a8557dd796e3cc03a87689409a1bc))
* re-enable no-shadow and rename all shadowing variables ([0faab46](https://github.com/Esposter/Esposter/commit/0faab46e00078013464161144498ad94d1ac866e))
* remove unnecessary lints ([0db3054](https://github.com/Esposter/Esposter/commit/0db3054ddc6808b7cb09912820f66b27d4858450))
* snapshots ([cb38db4](https://github.com/Esposter/Esposter/commit/cb38db4e0b74a43ad9b5c72828795abc85e4d29e))

# [2.35.0](https://github.com/Esposter/Esposter/compare/v2.34.2...v2.35.0) (2026-07-15)

**Note:** Version bump only for package vue-phaserjs

## [2.34.2](https://github.com/Esposter/Esposter/compare/v2.34.1...v2.34.2) (2026-07-05)

### Bug Fixes

* tests and types ([67fc659](https://github.com/Esposter/Esposter/commit/67fc6595f40dce01037dee4f1ee5c703b486d26a))

## [2.34.1](https://github.com/Esposter/Esposter/compare/v2.34.0...v2.34.1) (2026-07-04)

**Note:** Version bump only for package vue-phaserjs

# [2.34.0](https://github.com/Esposter/Esposter/compare/v2.33.0...v2.34.0) (2026-07-04)

**Note:** Version bump only for package vue-phaserjs

# [2.33.0](https://github.com/Esposter/Esposter/compare/v2.32.1...v2.33.0) (2026-07-03)

**Note:** Version bump only for package vue-phaserjs

## [2.32.1](https://github.com/Esposter/Esposter/compare/v2.32.0...v2.32.1) (2026-07-01)

**Note:** Version bump only for package vue-phaserjs

# [2.32.0](https://github.com/Esposter/Esposter/compare/v2.31.1...v2.32.0) (2026-07-01)

### Bug Fixes

* cleanup configs ([ae8c975](https://github.com/Esposter/Esposter/commit/ae8c975eefa0c621834a8bc23e726a62bade7272))
* disable linting for vue-tsc for now ([1986687](https://github.com/Esposter/Esposter/commit/1986687fbd26b1a12d15adb5f11eec2a65f0ee3a))
* typedoc ([b2c36fd](https://github.com/Esposter/Esposter/commit/b2c36fd9e5899bba54dd55fe5fdd54c9a2ccf606))

## [2.31.1](https://github.com/Esposter/Esposter/compare/v2.31.0...v2.31.1) (2026-06-25)

**Note:** Version bump only for package vue-phaserjs

# [2.31.0](https://github.com/Esposter/Esposter/compare/v2.30.0...v2.31.0) (2026-06-25)

**Note:** Version bump only for package vue-phaserjs

# [2.30.0](https://github.com/Esposter/Esposter/compare/v2.29.0...v2.30.0) (2026-06-24)

**Note:** Version bump only for package vue-phaserjs

# [2.29.0](https://github.com/Esposter/Esposter/compare/v2.28.0...v2.29.0) (2026-06-21)

### Bug Fixes

* types and commands ([e0ad825](https://github.com/Esposter/Esposter/commit/e0ad82515d8bb6c1adc46b3ee30b7fa35650910c))

# [2.28.0](https://github.com/Esposter/Esposter/compare/v2.27.0...v2.28.0) (2026-06-14)

### Bug Fixes

* snapshots and dev env for now ([c774f1c](https://github.com/Esposter/Esposter/commit/c774f1c58f72f5274c74bc97eca204d30bbc09ee))

# [2.27.0](https://github.com/Esposter/Esposter/compare/v2.26.0...v2.27.0) (2026-06-05)

### Bug Fixes

* code review comments ([3c8eccf](https://github.com/Esposter/Esposter/commit/3c8eccfb0ba8403a9678e5aa04ef7a913ee1790d))

# [2.26.0](https://github.com/Esposter/Esposter/compare/v2.25.0...v2.26.0) (2026-06-01)

### Bug Fixes

* add isWindows check ([2b101a5](https://github.com/Esposter/Esposter/commit/2b101a5b8d67bb0751d1c7ef01b0253e6aef8190))
* cleanup vitest config to also be shared package ([8c9e5c6](https://github.com/Esposter/Esposter/commit/8c9e5c6a9e2573485c899db3ccaf3b71f0320fe1))
* format + perms ([5231b9a](https://github.com/Esposter/Esposter/commit/5231b9a3ec19477ee70573477273d7ba312d3659))
* lint and test snapshots to include linux ([2389fbc](https://github.com/Esposter/Esposter/commit/2389fbc9f692c65fcff37f5e4e766af6b3e3f722))
* wip tests ([87dcb4d](https://github.com/Esposter/Esposter/commit/87dcb4db2a8b0b2d3de7d9eca87d6daab9a47056))

### Features

* Add bundle tests + fix up mocking ([b6db055](https://github.com/Esposter/Esposter/commit/b6db055d8d087fc7cc61e3226939d41d8817f730))
* Add dts bundle size tests ([dfc255a](https://github.com/Esposter/Esposter/commit/dfc255a50259cc6364b6edd97dcd5403c775aa1d))

# [2.25.0](https://github.com/Esposter/Esposter/compare/v2.24.0...v2.25.0) (2026-05-21)

**Note:** Version bump only for package vue-phaserjs

# [2.24.0](https://github.com/Esposter/Esposter/compare/v2.23.0...v2.24.0) (2026-05-15)

### Bug Fixes

* code review comments ([f759f5d](https://github.com/Esposter/Esposter/commit/f759f5d5b42e5596495f51f0cf07c1b3091ec3ce))
* grid engine referencing phaser globally ([71ac015](https://github.com/Esposter/Esposter/commit/71ac0155000532f6e946ba6a281859b8b4ef7db5))
* types ([3a9486a](https://github.com/Esposter/Esposter/commit/3a9486a5b9cc2242edae2d069c51fa7cd2678998))
* types ([a4d6e9b](https://github.com/Esposter/Esposter/commit/a4d6e9bf7b8fedd9eb904a58e8b56797fe03d66d))

# [2.23.0](https://github.com/Esposter/Esposter/compare/v2.22.0...v2.23.0) (2026-05-07)

### Bug Fixes

* lint and typedoc warnings ([dcd64f4](https://github.com/Esposter/Esposter/commit/dcd64f45e16e41d8002a3cc5c9002c484cd01a43))

### Features

* upgrade to phaser 4 rex plugins ([88def4f](https://github.com/Esposter/Esposter/commit/88def4f478fe9c27d6b6548725c0d00de52ac0e0))

# [2.22.0](https://github.com/Esposter/Esposter/compare/v2.21.0...v2.22.0) (2026-04-28)

**Note:** Version bump only for package vue-phaserjs

# [2.21.0](https://github.com/Esposter/Esposter/compare/v2.20.0...v2.21.0) (2026-04-15)

### Bug Fixes

* wip ([52a3ba5](https://github.com/Esposter/Esposter/commit/52a3ba58288c49b37072407f1514bed94fd90f2a))

### Features

* add input ([fd6307e](https://github.com/Esposter/Esposter/commit/fd6307e10d548614e1d0d028159dfd2905fa6280))

* implement features + fix lint ([e62cdd4](https://github.com/Esposter/Esposter/commit/e62cdd42a44775ba52e06d57030da740c61e1a7a))

# [2.20.0](https://github.com/Esposter/Esposter/compare/v2.19.2...v2.20.0) (2026-03-29)

### Bug Fixes

* allow attributes ([75c4c80](https://github.com/Esposter/Esposter/commit/75c4c805e77d72f784d73971545b2c9f12199bc1))

* cleanup docs ([d6009f3](https://github.com/Esposter/Esposter/commit/d6009f367c2c3ae2b34fed4dd78bb1d8cf64eb0f))

* format ([a27b423](https://github.com/Esposter/Esposter/commit/a27b42385548f4ba0dbeb975835e02fe1ccd3d6a))

* format + fix up some ignores ([6cd632f](https://github.com/Esposter/Esposter/commit/6cd632ff672ad8e0adee51b42cb6f6925f894b96))

* format ignores ([c3f38cf](https://github.com/Esposter/Esposter/commit/c3f38cf87331196fa0fedd2a18937fd9e578c4b5))

* lint and remove unnecessary param for takeOne ([0d9e637](https://github.com/Esposter/Esposter/commit/0d9e6372079385520875a515d0a07e381832ee5f))

* renames ([18f7937](https://github.com/Esposter/Esposter/commit/18f79372056ed6e4e8c2cca517c1cf588bcb320d))

* shallow ref container and tilemap ([8b4558d](https://github.com/Esposter/Esposter/commit/8b4558da265521360bca7700eb41edfcfe732375))

* tests ([0b10a71](https://github.com/Esposter/Esposter/commit/0b10a712e8ebf49cf38a5a8e1e507770f56ce14d))

* tests + lint ([9f7488b](https://github.com/Esposter/Esposter/commit/9f7488b3c7e8ea08079ea739fd1ce69e9d90eeb7))

* trim unnecessary tests ([320b0b8](https://github.com/Esposter/Esposter/commit/320b0b805a2dea0a3fc5f711927ebee4d4648e15))

* vue-phaserjs ([fc702b0](https://github.com/Esposter/Esposter/commit/fc702b0484e1748ee2429088476ccf2cfc86e4df))

* vue-phaserjs typecheck ([7d56353](https://github.com/Esposter/Esposter/commit/7d5635391265779018dbac666a247b7c8eb630f8))

### Features

* Add last few components that make sense ([628f81f](https://github.com/Esposter/Esposter/commit/628f81ff1d683033fa2c2f4e384b213d3b2ce9db))

* Add remaining components ([b5c5b66](https://github.com/Esposter/Esposter/commit/b5c5b6658791ee5c33d52be0b0aec08a29a19f4f))

* Add vue-phaserjs tests ([cd2100f](https://github.com/Esposter/Esposter/commit/cd2100f5c7fd98c8932a48f22f5601d1bba6a905))

* Add vue-phaserjs tests and consolidated scene class ([cc800b6](https://github.com/Esposter/Esposter/commit/cc800b63cff283500e32f5910b669d2c56d34395))

* migrate to oxfmt ([e7a0212](https://github.com/Esposter/Esposter/commit/e7a0212f9ec18d7193c96cc6069ac6ecf168e8bb))

## [2.19.2](https://github.com/Esposter/Esposter/compare/v2.19.1...v2.19.2) (2026-02-05)

**Note:** Version bump only for package vue-phaserjs

## [2.19.1](https://github.com/Esposter/Esposter/compare/v2.19.0...v2.19.1) (2026-02-05)

**Note:** Version bump only for package vue-phaserjs

# [2.19.0](https://github.com/Esposter/Esposter/compare/v2.18.2...v2.19.0) (2026-02-05)

### Bug Fixes

* finally fix up all type issues ([179e963](https://github.com/Esposter/Esposter/commit/179e9639f3cfdf05e08aff88e4844748158f0a1c))

* oxlint ([3df2ec1](https://github.com/Esposter/Esposter/commit/3df2ec1ad17f36d77780656e27d3034cd3ac32de))

* plugins + getEventName ([543b801](https://github.com/Esposter/Esposter/commit/543b801c7b11acde7081334b68bcf07b1786f7be))

### Features

* migrate to unplugin-dts ([2bedfa3](https://github.com/Esposter/Esposter/commit/2bedfa301872a9c371434e1a061e27757129609d))

## [2.18.2](https://github.com/Esposter/Esposter/compare/v2.18.1...v2.18.2) (2025-12-10)

**Note:** Version bump only for package vue-phaserjs

## [2.18.1](https://github.com/Esposter/Esposter/compare/v2.18.0...v2.18.1) (2025-12-10)

**Note:** Version bump only for package vue-phaserjs

# [2.18.0](https://github.com/Esposter/Esposter/compare/v2.17.0...v2.18.0) (2025-12-10)

### Bug Fixes

* lint ([a6effdd](https://github.com/Esposter/Esposter/commit/a6effdd1fdb781cfe1010758c19550480a365444))

# [2.17.0](https://github.com/Esposter/Esposter/compare/v2.16.0...v2.17.0) (2025-11-03)

**Note:** Version bump only for package vue-phaserjs

# [2.16.0](https://github.com/Esposter/Esposter/compare/v2.15.1...v2.16.0) (2025-10-19)

### Bug Fixes

* try adding scrollfactor to container ([6cc27f5](https://github.com/Esposter/Esposter/commit/6cc27f509a570a9fd6ff964e6892209dec542427))

## [2.15.1](https://github.com/Esposter/Esposter/compare/v2.15.0...v2.15.1) (2025-10-10)

**Note:** Version bump only for package vue-phaserjs

# [2.15.0](https://github.com/Esposter/Esposter/compare/v2.14.0...v2.15.0) (2025-10-09)

### Bug Fixes

* lint ([437f01f](https://github.com/Esposter/Esposter/commit/437f01f31e381d85717db8e97b5e29d516bf92d8))

* move deps back to respective packages properly ([5a55e2d](https://github.com/Esposter/Esposter/commit/5a55e2d29f3de9d88bb68779780e983e9388457f))

* package json ([f3fbfed](https://github.com/Esposter/Esposter/commit/f3fbfedc9772b653d34b2f2621d9dbf2612c3bd1))

* types and lint ([6518c40](https://github.com/Esposter/Esposter/commit/6518c40541d214b22d72e691fbc1aeba56623c70))

### Features

* Add lerna watch ([495631f](https://github.com/Esposter/Esposter/commit/495631fc018bfe3cf44674b8249378fa29dcc7fd))

### Reverts

* Revert "refactor: move some things to ts" ([07551a7](https://github.com/Esposter/Esposter/commit/07551a70d016a1f07813b7cec198844e1c418d8b))

# [2.14.0](https://github.com/Esposter/Esposter/compare/v2.13.1...v2.14.0) (2025-09-14)

### Bug Fixes

* types ([6bea715](https://github.com/Esposter/Esposter/commit/6bea71580fa0b200d31228196ab56d600f5b4269))

## [2.13.1](https://github.com/Esposter/Esposter/compare/v2.13.0...v2.13.1) (2025-08-31)

**Note:** Version bump only for package vue-phaserjs

# [2.13.0](https://github.com/Esposter/Esposter/compare/v2.12.0...v2.13.0) (2025-08-31)

**Note:** Version bump only for package vue-phaserjs

# [2.12.0](https://github.com/Esposter/Esposter/compare/v2.11.0...v2.12.0) (2025-08-15)

### Bug Fixes

* docs links ([f6d1bf0](https://github.com/Esposter/Esposter/commit/f6d1bf0d0b369f086bb535bd18211a221e6818b9))

# [2.11.0](https://github.com/Esposter/Esposter/compare/v2.10.0...v2.11.0) (2025-08-11)

**Note:** Version bump only for package vue-phaserjs

# [2.10.0](https://github.com/Esposter/Esposter/compare/v2.9.0...v2.10.0) (2025-08-10)

### Features

* Add jumping to specific messages ([4fdd9fa](https://github.com/Esposter/Esposter/commit/4fdd9faeff5c1bf6a558162edde66745ab55d79e))

# [2.9.0](https://github.com/Esposter/Esposter/compare/v2.8.1...v2.9.0) (2025-07-19)

**Note:** Version bump only for package vue-phaserjs

## [2.8.1](https://github.com/Esposter/Esposter/compare/v2.8.0...v2.8.1) (2025-07-09)

**Note:** Version bump only for package vue-phaserjs

# [2.8.0](https://github.com/Esposter/Esposter/compare/v2.7.0...v2.8.0) (2025-07-09)

**Note:** Version bump only for package vue-phaserjs

# [2.7.0](https://github.com/Esposter/Esposter/compare/v2.6.0...v2.7.0) (2025-07-09)

### Bug Fixes

* links ([54b8d18](https://github.com/Esposter/Esposter/commit/54b8d1892eb340a7150286306a5d8ea44a0e0a43))

### Features

* Add azure-mock library ([7391d18](https://github.com/Esposter/Esposter/commit/7391d1822b7fc6249efc58f041e2c99fb77cef5c))

# [2.6.0](https://github.com/Esposter/Esposter/compare/v2.5.0...v2.6.0) (2025-07-09)

### Features

* Add oxlint rules to prep eslint migration later in the future ([45d8b00](https://github.com/Esposter/Esposter/commit/45d8b00c2223a92d937dc0734ff8702661c9882c))

# [2.5.0](https://github.com/Esposter/Esposter/compare/v2.4.1...v2.5.0) (2025-06-19)

### Bug Fixes

* Add oxlint files to turn off eslint ones ([bdc7aed](https://github.com/Esposter/Esposter/commit/bdc7aed1dfab9d0c8527588cec61a7eb073aa523))

* vue-phaserjs inject types ([c2f2584](https://github.com/Esposter/Esposter/commit/c2f25846a2e657da73e8633fa526a8119a1c36fb))

### Performance Improvements

* Add oxlint ([2e92e38](https://github.com/Esposter/Esposter/commit/2e92e38522ba45bc223543e714010567aee6a0b2))

## [2.4.1](https://github.com/Esposter/Esposter/compare/v2.4.0...v2.4.1) (2025-05-28)

**Note:** Version bump only for package vue-phaserjs

# [2.4.0](https://github.com/Esposter/Esposter/compare/v2.3.0...v2.4.0) (2025-05-23)

**Note:** Version bump only for package vue-phaserjs

# [2.3.0](https://github.com/Esposter/Esposter/compare/v2.2.1...v2.3.0) (2025-05-16)

**Note:** Version bump only for package vue-phaserjs

## [2.2.1](https://github.com/Esposter/Esposter/compare/v2.2.0...v2.2.1) (2025-05-14)

### Bug Fixes

* make package json fields consistent ([d94cebc](https://github.com/Esposter/Esposter/commit/d94cebc5b8009a79a4572f4021ebee35f6efe1ef))

# [2.2.0](https://github.com/Esposter/Esposter/compare/v2.1.0...v2.2.0) (2025-05-14)

### Bug Fixes

* badge links ([c06a71b](https://github.com/Esposter/Esposter/commit/c06a71b34f5a8254323185833939365ab360a5fd))

# [2.1.0](https://github.com/Esposter/Esposter/compare/v2.0.0...v2.1.0) (2025-04-25)

### Bug Fixes

* build inheritance ([a3361c7](https://github.com/Esposter/Esposter/commit/a3361c73b1e5fd1a63edbf082c07fb3a2de74153))

* README ([1e4a49a](https://github.com/Esposter/Esposter/commit/1e4a49a357fe725a812d93c3f18b6ce7a3b8a3bc))

# [2.0.0](https://github.com/Esposter/Esposter/compare/v1.42.3...v2.0.0) (2025-04-19)

**Note:** Version bump only for package vue-phaserjs

## [1.42.3](https://github.com/Esposter/Esposter/compare/v1.42.2...v1.42.3) (2025-04-19)

**Note:** Version bump only for package vue-phaserjs

## [1.42.2](https://github.com/Esposter/Esposter/compare/v1.42.1...v1.42.2) (2025-04-19)

**Note:** Version bump only for package vue-phaserjs

## [1.42.1](https://github.com/Esposter/Esposter/compare/v1.42.0...v1.42.1) (2025-04-19)

**Note:** Version bump only for package vue-phaserjs

# [1.42.0](https://github.com/Esposter/Esposter/compare/v1.41.0...v1.42.0) (2025-04-19)

### Features

* Add num members info + update deps ([84b4a60](https://github.com/Esposter/Esposter/commit/84b4a608988aa1a95ba2769eee53834c1ca46776))

* Add polyfills ([f2e60ba](https://github.com/Esposter/Esposter/commit/f2e60baa41aacdf1d0f49ecfe0876312c7ad8f12))

* Change to use symlinks ([6efc67a](https://github.com/Esposter/Esposter/commit/6efc67a13aa2aec0b3d2b494a857095106b9ad44))

* switch to rolldown-vite ([f21d387](https://github.com/Esposter/Esposter/commit/f21d3872b3cc918ce34291e24d685b668ccfd879))

# [1.41.0](https://github.com/Esposter/Esposter/compare/v1.40.0...v1.41.0) (2025-04-06)

### Bug Fixes

* use throttle instead of debounce + don't use ssr useFetch for subscribables, not needed ([047b287](https://github.com/Esposter/Esposter/commit/047b2870101337e0f51e3798faf0eec45a4d6407))

# [1.40.0](https://github.com/Esposter/Esposter/compare/v1.39.0...v1.40.0) (2025-03-31)

**Note:** Version bump only for package vue-phaserjs

# [1.39.0](https://github.com/Esposter/Esposter/compare/v1.38.1...v1.39.0) (2025-03-28)

**Note:** Version bump only for package vue-phaserjs

## [1.38.1](https://github.com/Esposter/Esposter/compare/v1.38.0...v1.38.1) (2025-03-12)

**Note:** Version bump only for package vue-phaserjs

# [1.38.0](https://github.com/Esposter/Esposter/compare/v1.37.1...v1.38.0) (2025-03-12)

**Note:** Version bump only for package vue-phaserjs

## [1.37.1](https://github.com/Esposter/Esposter/compare/v1.37.0...v1.37.1) (2025-02-15)

**Note:** Version bump only for package vue-phaserjs

# [1.37.0](https://github.com/Esposter/Esposter/compare/v1.35.0...v1.37.0) (2025-02-15)

**Note:** Version bump only for package vue-phaserjs

# [1.35.0](https://github.com/Esposter/Esposter/compare/v1.34.0...v1.35.0) (2025-02-08)

**Note:** Version bump only for package vue-phaserjs

# [1.34.0](https://github.com/Esposter/Esposter/compare/v1.33.0...v1.34.0) (2025-01-23)

### Bug Fixes

* typecheck ([4faf963](https://github.com/Esposter/Esposter/commit/4faf963c79a0384cc6fd6a59ffccc5d7fe4913d9))

* typescript eslint ([141b4e2](https://github.com/Esposter/Esposter/commit/141b4e217984fb3ebcb9a9b1cbce770e92100f50))

# [1.33.0](https://github.com/Esposter/Esposter/compare/v1.32.0...v1.33.0) (2025-01-14)

**Note:** Version bump only for package vue-phaserjs

# [1.32.0](https://github.com/Esposter/Esposter/compare/v1.31.0...v1.32.0) (2025-01-03)

**Note:** Version bump only for package vue-phaserjs

# [1.31.0](https://github.com/Esposter/Esposter/compare/v1.30.0...v1.31.0) (2024-12-06)

**Note:** Version bump only for package vue-phaserjs

# [1.30.0](https://github.com/Esposter/Esposter/compare/v1.29.2...v1.30.0) (2024-11-28)

**Note:** Version bump only for package vue-phaserjs

## [1.29.2](https://github.com/Esposter/Esposter/compare/v1.29.1...v1.29.2) (2024-11-27)

**Note:** Version bump only for package vue-phaserjs

## [1.29.1](https://github.com/Esposter/Esposter/compare/v1.29.0...v1.29.1) (2024-11-26)

### Bug Fixes

* rename to util to be same ([668e471](https://github.com/Esposter/Esposter/commit/668e471c08b2be127cef074952fc8c67bc8c4471))

# [1.29.0](https://github.com/Esposter/Esposter/compare/v1.28.1...v1.29.0) (2024-11-26)

**Note:** Version bump only for package vue-phaserjs

## [1.28.1](https://github.com/Esposter/Esposter/compare/v1.28.0...v1.28.1) (2024-11-20)

**Note:** Version bump only for package vue-phaserjs

# [1.28.0](https://github.com/Esposter/Esposter/compare/v1.27.0...v1.28.0) (2024-11-16)

### Bug Fixes

* move cast to when we return ([2716dcd](https://github.com/Esposter/Esposter/commit/2716dcd43ca9b876073577a4df92d966ce1ffec4))

# [1.27.0](https://github.com/Esposter/Esposter/compare/v1.26.0...v1.27.0) (2024-11-05)

### Bug Fixes

* lint && types ([abc4876](https://github.com/Esposter/Esposter/commit/abc4876b327f871ec8360e8850f40f0b68454f38))

* overrides ([1bdf2df](https://github.com/Esposter/Esposter/commit/1bdf2df6e792177e39abb4ec5efee779e3ef6aac))

# [1.26.0](https://github.com/Esposter/Esposter/compare/v1.25.0...v1.26.0) (2024-11-02)

**Note:** Version bump only for package vue-phaserjs

# [1.25.0](https://github.com/Esposter/Esposter/compare/v1.24.2...v1.25.0) (2024-10-22)

### Bug Fixes

* lint for vue files and remaining packages ([11bb52f](https://github.com/Esposter/Esposter/commit/11bb52fbe53725a6fd1f835f9ce128a7a911b276))

## [1.24.2](https://github.com/Esposter/Esposter/compare/v1.24.1...v1.24.2) (2024-10-17)

**Note:** Version bump only for package vue-phaserjs

## [1.24.1](https://github.com/Esposter/Esposter/compare/v1.24.0...v1.24.1) (2024-10-17)

**Note:** Version bump only for package vue-phaserjs

# [1.24.0](https://github.com/Esposter/Esposter/compare/v1.23.0...v1.24.0) (2024-10-14)

**Note:** Version bump only for package vue-phaserjs

# [1.23.0](https://github.com/Esposter/Esposter/compare/v1.22.0...v1.23.0) (2024-10-08)

### Bug Fixes

* move anything frontend to only use undefined instead of null for consistency ([f8d9305](https://github.com/Esposter/Esposter/commit/f8d93052c401f285343d5c69bce2b91182548083))

* some pinia todos ([7efdc7f](https://github.com/Esposter/Esposter/commit/7efdc7f569dc8cf8b825195522d770203bd5f3a8))

* types ([d111b55](https://github.com/Esposter/Esposter/commit/d111b55d42168f5520592a737d06e781fa687d1c))

# [1.22.0](https://github.com/Esposter/Esposter/compare/v1.21.5...v1.22.0) (2024-09-28)

### Bug Fixes

* tilemap file checks ([d6bd86a](https://github.com/Esposter/Esposter/commit/d6bd86a5eeba9ea23d66296625b868d06f08e8f7))

## [1.21.5](https://github.com/Esposter/Esposter/compare/v1.21.4...v1.21.5) (2024-09-18)

### Bug Fixes

* add sleep func as part of lib and use scene delayedcall ([0965cc3](https://github.com/Esposter/Esposter/commit/0965cc30ff94760ae390f30f2e5d3b3bed12c5e7))

## [1.21.4](https://github.com/Esposter/Esposter/compare/v1.21.3...v1.21.4) (2024-09-18)

### Bug Fixes

* description ([cd55c53](https://github.com/Esposter/Esposter/commit/cd55c537f89259fb214290cfacb09b248dcb55f0))

## [1.21.3](https://github.com/Esposter/Esposter/compare/v1.21.2...v1.21.3) (2024-09-16)

### Bug Fixes

* Update dependencies + fix types ([e145bf8](https://github.com/Esposter/Esposter/commit/e145bf8c3b6b752df24c4d549017481206abecbf))

## [1.21.2](https://github.com/Esposter/Esposter/compare/v1.21.1...v1.21.2) (2024-09-14)

**Note:** Version bump only for package vue-phaserjs

## [1.21.1](https://github.com/Esposter/Esposter/compare/v1.21.0...v1.21.1) (2024-09-14)

**Note:** Version bump only for package vue-phaserjs

# [1.21.0](https://github.com/Esposter/Esposter/compare/v1.20.2...v1.21.0) (2024-09-14)

### Bug Fixes

* imports + moving input active setter to lib ([2a62a9b](https://github.com/Esposter/Esposter/commit/2a62a9b01d40d8f615639f2df4d2a285cfacdb14))

* license ([b3e06ac](https://github.com/Esposter/Esposter/commit/b3e06ac20fa8bbebf16d6d1d125dba207a659fe8))

* move fading listeners to lib ([730d942](https://github.com/Esposter/Esposter/commit/730d942efd7e93f76e4ee32a219743a6e4e5282b))

### Features

* Add typedoc generation ([81c6d2a](https://github.com/Esposter/Esposter/commit/81c6d2a5ac321d44ff16934e616e2c11e9c872af))

## [1.20.2](https://github.com/Esposter/Esposter/compare/v1.20.1...v1.20.2) (2024-09-13)

**Note:** Version bump only for package vue-phaserjs

## [1.20.1](https://github.com/Esposter/Esposter/compare/v1.20.0...v1.20.1) (2024-09-13)

**Note:** Version bump only for package vue-phaserjs

# [1.20.0](https://github.com/Esposter/Esposter/compare/v1.19.0...v1.20.0) (2024-09-13)

### Features

* Upgrade vue-tsc to v2 + enable same name shorthand + fix up workspace packages ([749c3c2](https://github.com/Esposter/Esposter/commit/749c3c2a8f99518460f624c80433fa7dae52326b))

# [1.19.0](https://github.com/Esposter/Esposter/compare/v1.18.0...v1.19.0) (2024-09-13)

### Features

* Add vue-phaserjs package ([5f158f5](https://github.com/Esposter/Esposter/commit/5f158f5e07da10dd0593257a7ba06d53a49323c9))

# [1.18.0](https://github.com/Esposter/Esposter/compare/v1.17.0...v1.18.0) (2024-09-13)

### Bug Fixes

* add auto imports dts file ([cd669fc](https://github.com/Esposter/Esposter/commit/cd669fc421b75950cd7918c8b31e5276cc0a55b0))

* add files ([baa1167](https://github.com/Esposter/Esposter/commit/baa116797544bbfaf3710db0ab3bd955521e1ed9))

* font family not style you baka ([f96bb51](https://github.com/Esposter/Esposter/commit/f96bb5175451fbc09ff5165518fae137e5263c26))

* lint + types ([73ad2bd](https://github.com/Esposter/Esposter/commit/73ad2bd81e6f81102b781b96395602c255905085))

* more types and scenekey imports ([3434e95](https://github.com/Esposter/Esposter/commit/3434e9515c4b433f51d67a57d7b7b323974c8531))

* shared + vue-phaser pkgs + app usage ([b560736](https://github.com/Esposter/Esposter/commit/b5607366da843044a2229337f90a6613b3ec44b7))

* use text from lib instead because we can't map emits.. ([db57897](https://github.com/Esposter/Esposter/commit/db5789711a49b0d09c3c057fded3b7f46a2e1c9b))

* vue-phaser imports ([db73bf0](https://github.com/Esposter/Esposter/commit/db73bf0a551ff9d143031fc639b0be3113c16bbb))

* vue-phaser to use scenekey types + dungeons text ([474d22e](https://github.com/Esposter/Esposter/commit/474d22e971c6854774231b5f4308e9b45f2d6f56))

* woohoo! that's the last of em scenekey issues ([706a09e](https://github.com/Esposter/Esposter/commit/706a09e10149115f5ab58b15b8a5826d63403007))

### Features

* Added vue-phaser package ([af172cf](https://github.com/Esposter/Esposter/commit/af172cf7930b9d498b0c408b48307c6a04ff2fcd))

# [1.17.0](https://github.com/Esposter/Esposter/compare/v1.16.0...v1.17.0) (2024-08-07)

**Note:** Version bump only for package @esposter/block-mj-text

# [1.16.0](https://github.com/Esposter/Esposter/compare/v1.15.0...v1.16.0) (2024-08-01)

### Bug Fixes

* export gen ([14d394c](https://github.com/Esposter/Esposter/commit/14d394cc13df44ae0cc385a112a7e54b1577a39b))

# [1.15.0](https://github.com/Esposter/Esposter/compare/v1.14.0...v1.15.0) (2024-07-01)

### Bug Fixes

* Update gitignore removed file ([16f6364](https://github.com/Esposter/Esposter/commit/16f63640c1e9db33a4ffd17d618cc246f8f9cd0b))

### Features

* Support generating barrle files for vue ([62f4a06](https://github.com/Esposter/Esposter/commit/62f4a06f7c6e966d3bad0bcceb74f64f91f46451))

# [1.14.0](https://github.com/Esposter/Esposter/compare/v1.13.0...v1.14.0) (2024-06-27)

**Note:** Version bump only for package @esposter/block-mj-text

# [1.13.0](https://github.com/Esposter/Esposter/compare/v1.12.0...v1.13.0) (2024-06-18)

**Note:** Version bump only for package @esposter/block-mj-text

# [1.12.0](https://github.com/Esposter/Esposter/compare/v1.11.2...v1.12.0) (2024-06-08)

**Note:** Version bump only for package @esposter/block-mj-text

## [1.11.2](https://github.com/Esposter/Esposter/compare/v1.11.1...v1.11.2) (2024-06-04)

**Note:** Version bump only for package @esposter/block-mj-text

## [1.11.1](https://github.com/Esposter/Esposter/compare/v1.11.0...v1.11.1) (2024-06-04)

**Note:** Version bump only for package @esposter/block-mj-text

# [1.11.0](https://github.com/Esposter/Esposter/compare/v1.10.0...v1.11.0) (2024-06-04)

### Bug Fixes

* build stuff + build d.ts ([d535d69](https://github.com/Esposter/Esposter/commit/d535d696a4273643ef9fddad6e4561f845838a07))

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
