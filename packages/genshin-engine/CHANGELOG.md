# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

# [4.27.0](https://github.com/Esposter/Esposter/compare/v4.26.0...v4.27.0) (2026-12-31)

### Bug Fixes

* **camera:** check the eased eye position and retain the last clear stride ([31f7bd2](https://github.com/Esposter/Esposter/commit/31f7bd232484c332b9ddb14eb9f617a81059cff8))
* **controls:** keep typing and repeated keydowns out of screen shortcuts ([3449fe6](https://github.com/Esposter/Esposter/commit/3449fe68bbf33875910ae0c703e9fd8fc4d34756))
* **genshin-engine:** a halo that faces the camera never fades as if seen edge on ([9aff3a9](https://github.com/Esposter/Esposter/commit/9aff3a9f24ade8cc26d03ac25a31f10c65354e6d))
* **genshin-engine:** a lamp's cone no longer lights the cubes behind it ([808890a](https://github.com/Esposter/Esposter/commit/808890a6145deaa85fa1231086b2d407295ef48b))
* **genshin-engine:** the neutral grade's tints are frozen, and facing is said of a disc alone ([1446615](https://github.com/Esposter/Esposter/commit/1446615b2770b166ce37640f334f1ed2fe94a893))
* **genshin-world:** a lamp's shadow is refused unless it holds its whole square ([9ee5adc](https://github.com/Esposter/Esposter/commit/9ee5adc5e504e17c6d14e9cb2c170ed637f86196))
* **genshin:** a sky with no moon glow adds none, and the sky spec states the solved sun path ([448857d](https://github.com/Esposter/Esposter/commit/448857d1d84e9f468ea13170b4bf48517589e2d8))
* **genshin:** every halo shines in the light the game sets for it, read from its placements' own values ([2a03b8f](https://github.com/Esposter/Esposter/commit/2a03b8f6e38ed0f055c854bb4039ce73ec15adac))
* **water:** keep the current sky profile when surfacing after a region transition ([16f5f4f](https://github.com/Esposter/Esposter/commit/16f5f4f48c7958294ffed3b025b4442169f80637))

### Features

* **genshin:** draw Snezhnograd's god rays as a kind of halo ([3e6b731](https://github.com/Esposter/Esposter/commit/3e6b731418bf89ca0026d8b3a7cf6017c53023b8))
* **genshin:** light a region by the lights the game stands in it ([335834a](https://github.com/Esposter/Esposter/commit/335834a194f7ef8e610dd4869688d001fa558b8d))
* **genshin:** paint a loft from its foot to its head, and see the city's ice through its cubes ([64e1c7f](https://github.com/Esposter/Esposter/commit/64e1c7f78984ee7f69c16bc48397b038f32dd7f9))
* **genshin:** show Snezhnograd through the game's own grade and its streets' own light ([f4375d3](https://github.com/Esposter/Esposter/commit/f4375d39ce85aa8c9c8f9c9d88c077cac0f580f5))
* **genshin:** Snezhnograd stands in its own night, its haze and its halos drawn as the game draws each ([ad4dc5e](https://github.com/Esposter/Esposter/commit/ad4dc5e389724e976fe6b6734984c535f519bde2))
* **genshin:** Snezhnograd's crystals, ice and lamps shine by their own programs, and its props wear their snow ([a5926d5](https://github.com/Esposter/Esposter/commit/a5926d565103296c356f1f2887ea64354345c99f))
* **genshin:** snow falls as small soft flakes that never loom ([713e9f9](https://github.com/Esposter/Esposter/commit/713e9f962f961f2329fb34453c445bf8ad398adb))
* **genshin:** the great star over Snezhnograd's square shines by its own shader ([5a8153d](https://github.com/Esposter/Esposter/commit/5a8153d47593c75a0a920a71db4f7dbc5bbf7ea3))
* **genshin:** the lamps the game gives a shadow cast one ([f59388c](https://github.com/Esposter/Esposter/commit/f59388c32d371485a24bad1fbed8da03925c70da))
* **genshin:** the sun and the moon turn on the game's own path, and Snezhnaya's moon lights the air round it ([3a54c84](https://github.com/Esposter/Esposter/commit/3a54c84ccc3baec3ee5619e4a9640d120a4d5a34))

### Performance Improvements

* **genshin-engine:** a far terrain ring grows by a block, not by doubling ([e19affd](https://github.com/Esposter/Esposter/commit/e19affde58a845b9513d827c75406bbe1954ace5))
* **genshin-engine:** a halo's corners are written into one sized buffer by index ([dca17b0](https://github.com/Esposter/Esposter/commit/dca17b0d5bbc13e7bcf90c3ebf0122daae4f9a53))
* **genshin-engine:** a loft's foot colour is decoded once a face ([cb59859](https://github.com/Esposter/Esposter/commit/cb5985961c513fbfab07f43b154d232f40a57edb))
* **genshin-engine:** a surface's normals are benched against three's ([b5d8e3e](https://github.com/Esposter/Esposter/commit/b5d8e3e68f533439535ae09be32235ca2044cac5))
* **genshin-engine:** a surface's normals are scaled with no array per vertex ([973f20a](https://github.com/Esposter/Esposter/commit/973f20afb4111bb8ce9ec8d92b45fc9478ed69d4))
* **genshin-engine:** a surface's normals index their arrays directly again ([eea1018](https://github.com/Esposter/Esposter/commit/eea10183334823eb5b5c82437f81515a60bb34d2))
* **genshin:** a region comes into the world with no long frame ([436ebf1](https://github.com/Esposter/Esposter/commit/436ebf1f0d5966d162f624c96f1ed3d2f75bc936))
* **genshin:** a region's ground cuts are one grid, built in a worker ([a92132d](https://github.com/Esposter/Esposter/commit/a92132d02aaffa6bc933af4a1d242fc234c1feb2))
* **genshin:** a region's lofts are built in a worker and drawn a mesh at a time ([4bb1cb8](https://github.com/Esposter/Esposter/commit/4bb1cb8cfe4dd2d64f253fb97bd8fae86db6b471))
* **genshin:** a shader reads its noise from one volume instead of hashing it ([1949f82](https://github.com/Esposter/Esposter/commit/1949f82970f3fab137d0f129c764c030dd04ff1a))
* **genshin:** every halo is one draw in one program, built while loading ([3763de9](https://github.com/Esposter/Esposter/commit/3763de9be2d20e20d8a3ff1ef9c18bd01a0d1789))
* **genshin:** only what is near the player stands, and a region's ground is laid once ([2e5b3ea](https://github.com/Esposter/Esposter/commit/2e5b3ea51579e4f56c766a35a2aa56b67cebd84a))

# [4.26.0](https://github.com/Esposter/Esposter/compare/v4.25.0...v4.26.0) (2026-12-27)

### Bug Fixes

* **genshin-assets:** the palace's walls lose a green tint the game masks out ([18359aa](https://github.com/Esposter/Esposter/commit/18359aab692f14897613a3616b084b7bf08b16c3))
* **genshin-engine:** ignore keyboard repeats after focus changes ([8c0bc44](https://github.com/Esposter/Esposter/commit/8c0bc4412377aaf93b96e1c802d0f579372069c2))
* **genshin-engine:** keep shared input idle across focus loss and disposal ([a46e531](https://github.com/Esposter/Esposter/commit/a46e531bfeb9a11ab39e17312724d0087dbe9a99))
* **genshin-engine:** outline only what a material asks an outline for ([0777f0e](https://github.com/Esposter/Esposter/commit/0777f0ed49db356674b8f5c24cdde8a3baab6a71))
* **genshin-engine:** read events sent on the window while it is blurred ([fff6ea0](https://github.com/Esposter/Esposter/commit/fff6ea0c5ab38c61e83dc496f7de49aa4f06656d))

### Features

* **genshin:** Snezhnaya's clouds shade its ground, so its city stands in the moonlight ([8a08cf6](https://github.com/Esposter/Esposter/commit/8a08cf689aec0301e8191a8b8ad947b9d70bd1d1))
* **genshin:** Snezhnaya's trees stand with their crowns, and its railway with its track ([6456a53](https://github.com/Esposter/Esposter/commit/6456a537524a8b65caf3be89c76ac532777e1076))
* **genshin:** Snezhnograd's air is lit by the game's own glow discs ([efddc6c](https://github.com/Esposter/Esposter/commit/efddc6c6ce41a38dd281482e04794fe841ba13b0))
* **genshin:** the ground lies beneath the floors a region's lofts lay over it ([001fe6a](https://github.com/Esposter/Esposter/commit/001fe6a6bc679987e7d94ce1e1d6eb70f5138fed))

# [4.25.0](https://github.com/Esposter/Esposter/compare/v4.24.2...v4.25.0) (2026-12-26)

### Bug Fixes

* clear the lint errors in the pass timer and probe code ([970038d](https://github.com/Esposter/Esposter/commit/970038d468febdc7485f0ac43d0b6b2796571431))
* clear the lint errors that keep the branch from deploying ([9f37085](https://github.com/Esposter/Esposter/commit/9f370853d3c1c29f23a4712c0716284d1a660f5d))
* **genshin-engine:** discard pending input on focus loss ([f951fe5](https://github.com/Esposter/Esposter/commit/f951fe56713e9bdf4f13af38b173e643d8ac0c0a))
* **genshin-engine:** god rays blend into an occluded scene ([5e0e748](https://github.com/Esposter/Esposter/commit/5e0e748760dcb1e52300a22386befe9b475284a1))
* **genshin-engine:** reject incomplete GPU pass measurements and recover after overflow ([c4e2bc5](https://github.com/Esposter/Esposter/commit/c4e2bc589d98f715a0f03b2dc17598a21a88a014))
* **genshin-engine:** retain fractional simulation time across slow frames ([c3def17](https://github.com/Esposter/Esposter/commit/c3def1723f3397371f214e71d1a6077c3127b07d))
* **genshin-engine:** settle grass bends at zero and skip idle trail scans ([06a52ae](https://github.com/Esposter/Esposter/commit/06a52ae23a92edf54e05d67079bab96fb5bcb98b))
* **genshin-world:** a jump onto a floor just under its start stands on it ([9d7a495](https://github.com/Esposter/Esposter/commit/9d7a4951c99f4e77748917b74d1d548680c40cdf))
* **genshin:** the grass grows on its own ground again ([1f409ec](https://github.com/Esposter/Esposter/commit/1f409ec616b3f9f35f51a3a9820f385e2b799099))
* **genshin:** the loft and water code passes the queue's lint, and both components are in their registers ([764e2f9](https://github.com/Esposter/Esposter/commit/764e2f987e9c810f057e76ef8b0eb50aad1eda77))

### Features

* **genshin-engine:** a place can hold its own still waters, each at its own level ([226905f](https://github.com/Esposter/Esposter/commit/226905f2eecf84f4bf6411599f580254035d7a2c))
* **genshin-engine:** GPU pass timings read as data ([a9cf4e3](https://github.com/Esposter/Esposter/commit/a9cf4e383b88ede0bc8a4ed7424c286cc2cd6fe2))
* **genshin-engine:** lofts, and one mesh and one collider for every copy of a part ([07048cb](https://github.com/Esposter/Esposter/commit/07048cb07fea79a7f9b14df5fc7dfb1b1930ce01))
* **genshin:parity:** the bloom is read where the scene's light glows, and taken off what a solve reads ([e780b77](https://github.com/Esposter/Esposter/commit/e780b77359209065dcbbe009f28fcfb06caf48e7))
* **genshin:** each region has its own sky, haze and ground, and Snezhnaya's are the game's ([43f9e78](https://github.com/Esposter/Esposter/commit/43f9e783942b3caa8e9af2409410588e3baf9087))
* **genshin:** Snezhnograd wears its own walls and snow, and its windows light the city at night ([a517cda](https://github.com/Esposter/Esposter/commit/a517cda3462df4cb449240b67d4c540ae86a008b))
* **genshin:** soft cloud banks stand along Snezhnaya's horizon ([8172761](https://github.com/Esposter/Esposter/commit/8172761822b880b9cd646d9410093f534d6c3a98))
* **genshin:** waypoints, statues and domain doors are drawn as the game's own models ([f88b66a](https://github.com/Esposter/Esposter/commit/f88b66a81db90108e539cc00467b32b71014d7f3))
* **scripts:** probe the engine's GPU pass times on its own test scene, as JSON ([898375c](https://github.com/Esposter/Esposter/commit/898375cacfe9b723f41198d3dff10f2cacb66770))

### Performance Improvements

* **genshin-engine:** a settled streamer frame scans each selection once, and the scatter is benched ([843b2d0](https://github.com/Esposter/Esposter/commit/843b2d00dc23b1956153853c38e0c81a515fc2bc))
* **genshin-engine:** ambient occlusion draws at half resolution ([458b6d2](https://github.com/Esposter/Esposter/commit/458b6d299e4ce92821335955bb14f05bb96e137a))
* **genshin-engine:** draw the outlines together after their list's fills ([a640c7e](https://github.com/Esposter/Esposter/commit/a640c7e73bea272441a6cd452311bd587f8591b7))
* **genshin-engine:** reuse terrain contact within a movement step ([3a5b566](https://github.com/Esposter/Esposter/commit/3a5b566fca06ecf6a7c4456702f0a727a93061c7))
* **genshin-engine:** step only active grass bends ([f31100d](https://github.com/Esposter/Esposter/commit/f31100d5c1e44e1c39aecccfd363bacbf10dcb4f))
* **genshin-engine:** the grass trail reassigns its cells only when its square moves ([f3ff997](https://github.com/Esposter/Esposter/commit/f3ff997f46e02004f73b06e0d010dbb83ed74f0a))

## [4.24.2](https://github.com/Esposter/Esposter/compare/v4.24.1...v4.24.2) (2026-12-19)

**Note:** Version bump only for package genshin-engine

## [4.24.1](https://github.com/Esposter/Esposter/compare/v4.24.0...v4.24.1) (2026-12-17)

**Note:** Version bump only for package genshin-engine

# [4.24.0](https://github.com/Esposter/Esposter/compare/v4.23.0...v4.24.0) (2026-12-16)

### Bug Fixes

* **genshin-engine:** plant procedural feet using rig reach and actual travel ([208a077](https://github.com/Esposter/Esposter/commit/208a07795ff2857c1b39f1103c32e4dd8c16042e))
* **genshin-engine:** reword wrapped pose comments so no line opens mid-clause ([0308306](https://github.com/Esposter/Esposter/commit/03083062cf2cec373a6fb733b7a38a16a0a32ab0))
* **genshin-engine:** separate voice noise and spread synthetic harmonic phases ([b5b6917](https://github.com/Esposter/Esposter/commit/b5b691732371a741d65abdde9601fac231425982))
* **genshin-engine:** the music player's lint errors that held the full suite red ([55ec001](https://github.com/Esposter/Esposter/commit/55ec001198fe1c68a91a073e87ab0d12ab2a6914))
* **genshin-engine:** tie the shared noise phase to its band centre constant ([bde4b94](https://github.com/Esposter/Esposter/commit/bde4b94b06c22ead7c26c080c76a05502a20589a))
* **genshin-world:** keep untracked joints moving and isolate broken motion clips ([48765b3](https://github.com/Esposter/Esposter/commit/48765b375f2bbc0c98ed6a7634314820a8e3cdc9))
* **genshin:** restore instant attacks, rebalance layered music and report listening controls ([024ad9c](https://github.com/Esposter/Esposter/commit/024ad9c41600b66d08bfdb041df689c75b4ac2a6))
* **genshin:** the leg rig's bone names and the login music's rerender props typecheck ([e354104](https://github.com/Esposter/Esposter/commit/e354104b3cb2c918bf55ffbc3a9e49620a0de2b9))
* **genshin:** the login audio and pose suites meet the lint rules the last commits missed ([882b8ff](https://github.com/Esposter/Esposter/commit/882b8ff7f2828c31dd0663ad34695e85483f910c))
* **lint:** name the bone rotation predicate as a check ([acd1dbd](https://github.com/Esposter/Esposter/commit/acd1dbdaf3da0a575a44af0c267226acca95e5fd))
* **lint:** order the renamed rotation check in TypeScript ([da5480e](https://github.com/Esposter/Esposter/commit/da5480ec3f03825898bc97279b1c209ccff4831a))

# [4.23.0](https://github.com/Esposter/Esposter/compare/v4.22.0...v4.23.0) (2026-12-14)

### Bug Fixes

* clear whole-repo lint errors on the queue tip ([0860a50](https://github.com/Esposter/Esposter/commit/0860a509cd7e147da9a14ae6286f8a252f07cab3))
* close review findings and ai/queue lint errors ([efd1645](https://github.com/Esposter/Esposter/commit/efd1645d43b333f4c528a5eaa9183c175f469dac))
* **genshin-engine:** a still trail's neutral bends reach the GPU before anything moves ([edd8848](https://github.com/Esposter/Esposter/commit/edd8848445c082808a9b05bbeb5f2bc4d5497fd9))
* **genshin-engine:** isolate music restarts and avoid redundant scheduling ([811ce09](https://github.com/Esposter/Esposter/commit/811ce09c51d1b6d1f45701c8f108579d600e0e6b))
* **genshin-engine:** parts that mix indexed and non-indexed geometry merge instead of coming out empty ([8f96134](https://github.com/Esposter/Esposter/commit/8f961343e3ce1d38f4ef555cbcd736a58df26ba2))
* **genshin-engine:** prepare opening instruments before starting the audio clock ([3ed79da](https://github.com/Esposter/Esposter/commit/3ed79daea3c3e5ae132ea7a70eb2c391fee64f2a))
* **genshin-world:** the lint errors of the character, weapon and bench files are fixed, and the resin confirm names its call ([a437ef0](https://github.com/Esposter/Esposter/commit/a437ef0e62c4013d92a76794b6df0fa4b300707d))
* **genshin:** keep definitions' runtime imports off three.js ([830f170](https://github.com/Esposter/Esposter/commit/830f170a0473a924c635d3327f01512ef09f7987))
* **genshin:** the oak's crown is outlined through its cards' mask, so its outline can reach its floor ([573552a](https://github.com/Esposter/Esposter/commit/573552a0ae4508724dd986901df0797ae2e6b70f))
* the engine tests and comments pass lint, the test constants sit in their describe, and the ledger rows stay under the unit cap ([84fc417](https://github.com/Esposter/Esposter/commit/84fc417ef0624d6fd60902999c6f9827bbca7f51))

### Performance Improvements

* **genshin-engine:** ground reads take one height sample, a settled grass trail uploads nothing, and a landmark cast tests only the volumes its sweep reaches ([b103beb](https://github.com/Esposter/Esposter/commit/b103beb55bf8be9def2dc3e36099b0c5d13cbf5e))
* **genshin-engine:** reuse static plant visibility across unchanged frames ([c132ab1](https://github.com/Esposter/Esposter/commit/c132ab16a1e8c5e0ac2f0240354a147337bc10b1))

### Reverts

* **genshin:** the oak's crown draws no outline again ([32ac95b](https://github.com/Esposter/Esposter/commit/32ac95bcd6fe42afaea9515fbc4b34400a25f964))

# [4.22.0](https://github.com/Esposter/Esposter/compare/v4.21.0...v4.22.0) (2026-12-05)

**Note:** Version bump only for package genshin-engine

# [4.21.0](https://github.com/Esposter/Esposter/compare/v4.20.0...v4.21.0) (2026-12-03)

**Note:** Version bump only for package genshin-engine

# [4.20.0](https://github.com/Esposter/Esposter/compare/v4.19.0...v4.20.0) (2026-12-02)

### Bug Fixes

* **genshin-engine:** the cloud band reads its places and scales by takeOne, so the dead ?? fallbacks go ([6005aff](https://github.com/Esposter/Esposter/commit/6005aff34da21bcfc8ee0b97bc4b43c2291dceaa))
* **genshin-world:** the terrain worker reads its scatter points through the engine's takeOne, so @esposter/shared leaves its graph ([1298182](https://github.com/Esposter/Esposter/commit/129818264fbbc97fe6c634eecf20abe877d16dab))

# [4.19.0](https://github.com/Esposter/Esposter/compare/v4.18.0...v4.19.0) (2026-11-27)

**Note:** Version bump only for package genshin-engine

# [4.18.0](https://github.com/Esposter/Esposter/compare/v4.17.0...v4.18.0) (2026-11-27)

**Note:** Version bump only for package genshin-engine

# [4.17.0](https://github.com/Esposter/Esposter/compare/v4.16.0...v4.17.0) (2026-11-25)

### Bug Fixes

* **genshin-engine:** the stone lighting checks each vec3 node's type through the builder, not a null field on the node ([6c9d17b](https://github.com/Esposter/Esposter/commit/6c9d17b94d04930ad90a0a01d2b9478c2df34827))
* **genshin-engine:** the terrain cell map is keyed by a packed number, so a point's query builds no string, and the cell indices are benched at two sizes ([112c9fe](https://github.com/Esposter/Esposter/commit/112c9fed9b52740bd3b928bfc93702f626d2e309))
* **genshin-engine:** the terrainWorker subpath's barrel is named a barrel by design, as the other subpath entries are ([975ec34](https://github.com/Esposter/Esposter/commit/975ec34c9539f140c656e27e2783c8d80cadde35))

# [4.16.0](https://github.com/Esposter/Esposter/compare/v4.15.0...v4.16.0) (2026-11-22)

**Note:** Version bump only for package genshin-engine

# [4.15.0](https://github.com/Esposter/Esposter/compare/v4.14.0...v4.15.0) (2026-11-22)

### Bug Fixes

* **genshin-engine:** the cloud layer texels are written through a writer, so no texel allocates an array ([8ba747a](https://github.com/Esposter/Esposter/commit/8ba747ae77637ee5e4bc23c047e6e968dc70859d))
* **genshin-engine:** the spectral noise synthesis allocates nothing per value, and it has a bench at two scales ([e17e17f](https://github.com/Esposter/Esposter/commit/e17e17f8793344f50b31a1462402491ed71c54db))

# [4.14.0](https://github.com/Esposter/Esposter/compare/v4.13.0...v4.14.0) (2026-11-21)

**Note:** Version bump only for package genshin-engine

# [4.13.0](https://github.com/Esposter/Esposter/compare/v4.12.0...v4.13.0) (2026-11-19)

### Bug Fixes

* **ci:** the cursor pagination test typechecks, genshin-engine drops its unused vite, and the size record follows the tip ([ffc6f16](https://github.com/Esposter/Esposter/commit/ffc6f162ab1e3388b38e214d91e1fb1e94d2fd26))
* **genshin-engine:** a normal detail's leaned normal goes to view space by the camera alone ([f1e3f85](https://github.com/Esposter/Esposter/commit/f1e3f85897ea5c23d79cd0735a7e2635c2d650db))
* **genshin-engine:** a terrain feature kind without bounds fails typecheck, rather than falling through to the ridge's bounds ([68eb07f](https://github.com/Esposter/Esposter/commit/68eb07ff83865872551418f0bb9991e7ab31dc60))
* **genshin:** each piece owns its outline, and the box follows the laid grounds ([4a047c1](https://github.com/Esposter/Esposter/commit/4a047c15f59ff4e97059e629f8aeb4d438dd9994))
* **lint:** the files the head touches pass oxlint and ESLint again, with the bloom's forms as value sets ([0a0380d](https://github.com/Esposter/Esposter/commit/0a0380d494f51e2307df9e772c5352c4e33c8b97))
* **lint:** the fishing and wildlife kits, the clip motion model and the oxlint testing suite pass lint ([35223af](https://github.com/Esposter/Esposter/commit/35223afc48b09ae127eae01c2a687b92daf54cb2))
* **web:** the typecheck is green again, with absent props typed as absent and the scene transition's previous key returned ([bcb0a98](https://github.com/Esposter/Esposter/commit/bcb0a98b44a378ea583746de99a1270032e244c3))

### Features

* **genshin-engine:** the fishing kits draw a fish, a rod, a float, a splash and a point's ring from shapes of ours, and the water's ripple normal is one node both the water and the ring use ([e84a1f9](https://github.com/Esposter/Esposter/commit/e84a1f9b1986190ce513581eee029747753ade0a))
* **genshin-engine:** the props kit draws a fitted outline as its hull's boxes or its lathe, and the change names what the kit leaves open ([4bb429b](https://github.com/Esposter/Esposter/commit/4bb429b80dd0a7918753c1f0f0521130b6c61ab2))
* **genshin-engine:** the world's character blinks on its pack's blink morph, its mouth waits on a speaking input ([70564cc](https://github.com/Esposter/Esposter/commit/70564ccd434f3b0c5f46443cd85558855a705093))
* **genshin-parity:** a family's grain is fitted by a damped Newton over its own structure terms on the render ([78622e3](https://github.com/Esposter/Esposter/commit/78622e3c550b84ca4d056846245a4340361d7242))
* **genshin-world:** a fleeing kind with a silhouette is drawn as it, and each critter point stands a stand-in, with the butterfly kinds left out ([27db5cb](https://github.com/Esposter/Esposter/commit/27db5cb8491b2e93842b7c3baca87549ea4aa5cc))
* **genshin-world:** each fishing-area prop stands at its place in the fishing dataset, as a generated stand-in ([cc55c80](https://github.com/Esposter/Esposter/commit/cc55c80d8df82d2eb221082f32bd4b0e6f39a88f))
* **genshin-world:** the world draws no Battle Pass, so its wheel slice, its F4 key and its screen go ([449311c](https://github.com/Esposter/Esposter/commit/449311c4a207135906b6417f79afb519ffb543c5))
* **genshin:** the bloom's structure is an input, and an ablation reads each one ([d3bd560](https://github.com/Esposter/Esposter/commit/d3bd5608a0b3bcd3f0c1c75a83554595053ce430))
* **genshin:** the login's towers and bridges lean their normals by a procedural detail at the exports' surface wavelength, and the Shape pass's wavelengths are diagnostics ([e4efa67](https://github.com/Esposter/Esposter/commit/e4efa67a86da06a3a95585a02e10d828844dd598))

# [4.12.0](https://github.com/Esposter/Esposter/compare/v4.11.0...v4.12.0) (2026-11-16)

**Note:** Version bump only for package genshin-engine

# [4.11.0](https://github.com/Esposter/Esposter/compare/v4.10.1...v4.11.0) (2026-11-14)

**Note:** Version bump only for package genshin-engine

## [4.10.1](https://github.com/Esposter/Esposter/compare/v4.10.0...v4.10.1) (2026-11-13)

**Note:** Version bump only for package genshin-engine

# [4.10.0](https://github.com/Esposter/Esposter/compare/v4.9.0...v4.10.0) (2026-11-12)

**Note:** Version bump only for package genshin-engine

# [4.9.0](https://github.com/Esposter/Esposter/compare/v4.8.0...v4.9.0) (2026-11-11)

### Features

* every published package names what it is, what it plugs into and what it solves in five to ten keywords, a test holds their shape and the links the generator writes, and the generator no longer seeds typescript ([ca3fcd3](https://github.com/Esposter/Esposter/commit/ca3fcd3aeb7a16cfb97ef7e4b16cf4d03ec6a333))

# [4.8.0](https://github.com/Esposter/Esposter/compare/v4.7.0...v4.8.0) (2026-11-10)

**Note:** Version bump only for package genshin-engine

# [4.7.0](https://github.com/Esposter/Esposter/compare/v4.6.0...v4.7.0) (2026-11-08)

### Bug Fixes

* **genshin-engine:** the input ignores only keys typed into a field, so a console hold moves the Traveler ([e2752f6](https://github.com/Esposter/Esposter/commit/e2752f6ed9db2396753ae2ecb64fc578291522d2))

### Features

* **genshin-world:** the developer surface is a host component of its own, and a colour swatch no longer takes the Traveler's keys ([45980d3](https://github.com/Esposter/Esposter/commit/45980d3228bbf9568c39d3d4e6f3979c45414e86))

# [4.6.0](https://github.com/Esposter/Esposter/compare/v4.5.0...v4.6.0) (2026-11-07)

### Bug Fixes

* **genshin-engine:** a failed tile only drawn as a fallback stops counting as in flight ([22ff1f5](https://github.com/Esposter/Esposter/commit/22ff1f53ae6fac85d4d45110b4af9b0f1a084d00))
* **genshin-engine:** a failed tile still in view stays counted until an update asks for it ([920c235](https://github.com/Esposter/Esposter/commit/920c23576d76f1edac9a40ac59f02ac113d2c6c7))
* **genshin-engine:** a failed tile still wanted counts as in flight until it is asked for again ([f570f05](https://github.com/Esposter/Esposter/commit/f570f05fdc6349cefe03a7710a3fdf6f05034db1))
* **genshin-engine:** the bloom node's renderer, state and shared context are typed ([dd0038e](https://github.com/Esposter/Esposter/commit/dd0038eaafd3bfd39127307294777f224c4239e2))
* **genshin-parity:** the bloom reading reads only the screens that draw the bloom ([2587559](https://github.com/Esposter/Esposter/commit/2587559d77b92080437d198b939c6b5c13bb34e1))
* **genshin:** test titles begin lowercase, as the repo's lint rule requires ([ea68e6f](https://github.com/Esposter/Esposter/commit/ea68e6fcc8db5d42fa1bfd8021fa3be819a35930))

### Features

* **genshin-engine:** the login scene draws the game's own bloom ([dcde3ea](https://github.com/Esposter/Esposter/commit/dcde3ea8ebcb57b6aa571298eccc43f9724a6f04))
* **genshin-world:** the settled read reports tiles in flight ([ea6c1ba](https://github.com/Esposter/Esposter/commit/ea6c1bae097e7f58f682be7486cf160acdb84702))

# [4.5.0](https://github.com/Esposter/Esposter/compare/v4.4.0...v4.5.0) (2026-11-05)

### Bug Fixes

* **genshin-engine:** the gamepad's directional buttons reach menu navigation ([8c38b28](https://github.com/Esposter/Esposter/commit/8c38b28b7508c3dc6eb230e3febef27ed570b4d1))
* **lint:** the oxlint autofix is applied over the tree, so its fixable errors stop reddening the Lint job ([cf8d057](https://github.com/Esposter/Esposter/commit/cf8d057edf1afad9821b04c23d5084b3b5add11e))

# [4.4.0](https://github.com/Esposter/Esposter/compare/v4.3.3...v4.4.0) (2026-10-30)

### Bug Fixes

* clear typecheck and lint failures left by the dependency bump ([7c27243](https://github.com/Esposter/Esposter/commit/7c272437edfa8ada715dc089f5f99ac7d31cb89d))
* **lint:** the enum findings the enum groups could fix, with the date-token guard shared once ([66515ba](https://github.com/Esposter/Esposter/commit/66515ba17bee983d06454f2b91c4a5eb46dd9f96))
* **lint:** the findings the eight lint buckets could fix, with the rest left for their own decisions ([360085e](https://github.com/Esposter/Esposter/commit/360085e05db2e249b54851ffdba67556be107ebd))
* **lint:** the oxlint directives that suppress nothing are removed, and the unused DateToken import goes with them ([407e7cf](https://github.com/Esposter/Esposter/commit/407e7cf15219405110efdd0c977bb30cb1db1644))
* **lint:** the oxlint pass, knip and the typecheck that failed CI's Lint and Typecheck jobs are green ([ee125bb](https://github.com/Esposter/Esposter/commit/ee125bbfa097ffc62a91be52a3ce45012caffeee)), closes [#src](https://github.com/Esposter/Esposter/issues/src)
* **lint:** the scripts, functions and shared packages' findings are fixed, or kept with the constraint that holds ([def559c](https://github.com/Esposter/Esposter/commit/def559c12d5dfe372710fce37138f4d50da71b4b))

### Features

* **genshin-world:** an eruption interrupts an area's rain ([f5a4aab](https://github.com/Esposter/Esposter/commit/f5a4aab7c02fdf884ed550f7e1b482b4f2338d3a))
* **genshin:look:** the look's uniforms are the registry's variables, and the Inspector is gone ([fc67efd](https://github.com/Esposter/Esposter/commit/fc67efdd396203acd14fae3d1c5aec79c6df2db4))

## [4.3.3](https://github.com/Esposter/Esposter/compare/v4.3.2...v4.3.3) (2026-10-22)

**Note:** Version bump only for package genshin-engine

## [4.3.2](https://github.com/Esposter/Esposter/compare/v4.3.1...v4.3.2) (2026-10-21)

**Note:** Version bump only for package genshin-engine

## [4.3.1](https://github.com/Esposter/Esposter/compare/v4.3.0...v4.3.1) (2026-10-21)

**Note:** Version bump only for package genshin-engine

# [4.3.0](https://github.com/Esposter/Esposter/compare/v4.2.0...v4.3.0) (2026-10-21)

### Bug Fixes

* **genshin-engine:** a leaf card's crown normal is unturned on its back, and its cut is a mask its shadow keeps ([b56227f](https://github.com/Esposter/Esposter/commit/b56227f74eb4905d85ae8679d8cd03967c084147))
* **genshin-engine:** a placed copy's outline leaves along the normal its fill turns ([f1359b1](https://github.com/Esposter/Esposter/commit/f1359b1b38a1d6abab97623ff5a6204d0bcb8308))
* **genshin-engine:** a PMX sphere is laid over the diffuse by its mode, not read as the metal map ([6271931](https://github.com/Esposter/Esposter/commit/6271931d57af922d01920bbf4a2b688a61131305))
* **genshin-engine:** a sphere texture is read and kept only in a mode that draws it ([d47753f](https://github.com/Esposter/Esposter/commit/d47753f927c5d7f846607e276ea6959cc815fe8f))
* **genshin-engine:** boolean functions are check* across the engine, persona and world ([72d792d](https://github.com/Esposter/Esposter/commit/72d792d083ae3a7d37d8993c39f36e923ca67595))
* **genshin-engine:** the culling matrix element count is annotated, so the declaration build passes ([d8f3a9d](https://github.com/Esposter/Esposter/commit/d8f3a9d0380039ff7347ce5dd03a3a565fb3a0fa))
* **genshin-engine:** the follow camera's eye drops to the ground's clearance under the arm, and the minimum distance guards only a landmark ([3104112](https://github.com/Esposter/Esposter/commit/3104112cde5071dfcdaf6161e013c8620daa8a45))
* **genshin-engine:** the game outline offset has one reference, the pure equation, and its TSL node is named as that rule's form ([0b92ff2](https://github.com/Esposter/Esposter/commit/0b92ff2052a44eb4600b2aed3101732691e9ea0f)), closes [#createGameOffsetNode](https://github.com/Esposter/Esposter/issues/createGameOffsetNode)
* **genshin-engine:** the grass trail suite compares typed arrays, and the culling dispose listener is typed ([e64b652](https://github.com/Esposter/Esposter/commit/e64b652e4d438a6e3146e90546f233fbaa5d3259))
* **genshin-engine:** the grass trail's bend reads are typed under noUncheckedIndexedAccess, as the engine reads its arrays elsewhere ([1a30403](https://github.com/Esposter/Esposter/commit/1a304035be04e3243636eb36ac0448a5a275e06c))
* **genshin-engine:** the gust band has one reference, computeWindGust, and the wind node is its GPU form ([f7b6736](https://github.com/Esposter/Esposter/commit/f7b673632f5cc66404e39922739a98eaa6cf1576))
* **genshin-engine:** the input target is an interface of what the input reads, so tests need no window cast ([712fe8b](https://github.com/Esposter/Esposter/commit/712fe8b166c0c772dee562816f8b8d32e932d1a0))
* **genshin-engine:** the outline's width knots are one value, and a material with none takes the unit knots ([ede46d7](https://github.com/Esposter/Esposter/commit/ede46d77e3e30faa7218be06e9df7720e13f8d93))
* **genshin-engine:** the slope pitch settles a baseline and the player's look holds on it as an offset ([8d63e01](https://github.com/Esposter/Esposter/commit/8d63e019ec4d5fe3d133e4ab4f4dba95c24586f5))
* **genshin-engine:** the terrain material's detail is built once, not also in the toon material it overwrites ([fe14ef0](https://github.com/Esposter/Esposter/commit/fe14ef03780279d44c928b1203574b9603fe2296))
* **genshin-world:** an exported leaf card's mapped normal is turned back to the crown's on its back face ([da94a69](https://github.com/Esposter/Esposter/commit/da94a69d8dbd4fed96c1c8e36988fc3befb301c2))
* **genshin-world:** the party's shared stamina pool is built with Impetuous Winds' cut, and a controller takes a pool or the means to build one, never both ([5a5f5d8](https://github.com/Esposter/Esposter/commit/5a5f5d86382617c5dd1674dd0789952957e66c5c))
* **genshin-world:** the party's stamina pool is one the character controller and the kit share, so a restore persists ([f4d50af](https://github.com/Esposter/Esposter/commit/f4d50af591eee32b9ffcc196ebfe77a8d189a470))
* **genshin-world:** the plants and the grass release their culling buffers when they unmount ([ef6df7d](https://github.com/Esposter/Esposter/commit/ef6df7d39c14bbca77dc3cd1b9efbdc621d5886e))
* **genshin-world:** the Traveler's model stands at the game's height, each character's unit is data keyed by id, and the reckoned unit holds for the rest ([63396c8](https://github.com/Esposter/Esposter/commit/63396c88c6ac07f245a895897aca7372391610ec))
* **genshin:** a placed copy is outlined through the matrix its fill reads, so the domes keep their outlines ([36ca5bd](https://github.com/Esposter/Esposter/commit/36ca5bdb5643602ef7cb57f80b4b0d8d8aaecb13))
* **genshin:** a plant's draw covers every place on WebGL, where no culling pass runs ([6ac65ea](https://github.com/Esposter/Esposter/commit/6ac65ea7e07596a047c30945aa64e18c16061f24))
* **genshin:** an unculled survivor list is every instance in order, so WebGL draws every grass cell rather than cell zero ([e9fc34a](https://github.com/Esposter/Esposter/commit/e9fc34a4bda99bccba7209a25f38fa3e4cbf8434))

### Features

* **genshin-engine:** a far tree shows its impostor, by the fade the engine computes ([323f40a](https://github.com/Esposter/Esposter/commit/323f40ae58a135c583c16b81ba9eb84492bfcc20))
* **genshin-engine:** a kit's effect restores stamina to the party's one pool ([0b71843](https://github.com/Esposter/Esposter/commit/0b718432856d00020acd3697ad64f84ef6740c41))
* **genshin-engine:** the weather kinds name the snowstorm, which only Dragonspine's Subzero Climate has ([71d04a2](https://github.com/Esposter/Esposter/commit/71d04a285cd4cb28a337d37fa4cd3e53c2dccfb2))
* **genshin-world,genshin-engine:** a river's ribbon is drawn in the water's material beside the still water, in each region its game export does not stand in ([9449d57](https://github.com/Esposter/Esposter/commit/9449d5714933754a6487b67b6cf16e904196c39a))
* **genshin-world:** the capitals' falls are drawn as streaked sheets, with no flat or zero-width sheet and a repeated placement once ([7dd16b5](https://github.com/Esposter/Esposter/commit/7dd16b5e44621b77ff99deb5275b7d1ed29de082))
* **genshin-world:** the party enters combat once an enemy is aggravated on it and leaves after a grace, and the camera returns its distance on entering combat ([55c6586](https://github.com/Esposter/Esposter/commit/55c6586aedfbaf6be611559ea582caad8fa7016f))
* **genshin-world:** the surface detail's octaves are solved against the engine's own noise, and the ground draws its export's detail ([8fe5371](https://github.com/Esposter/Esposter/commit/8fe537172a1e3ceeebf675091b503e5c1aa1b2cd))
* **genshin-world:** the Y-axis reset is a switch the Settings screen keeps, and the follow camera's pitch settles on the slope while it is on ([7d023f3](https://github.com/Esposter/Esposter/commit/7d023f31dc1e563a0a569ef3adec6ef81938198a))
* **genshin:** a grass blade the wind and the trail bend is culled where it is drawn ([663fa0e](https://github.com/Esposter/Esposter/commit/663fa0e84a5edec66184c6a5734163104aed8370))
* **genshin:** a plant is culled on the graphics card when it is out of view or past the draw distance ([1935a12](https://github.com/Esposter/Esposter/commit/1935a12edfd5c15f54c71d917d783f4ab15162a3))
* **genshin:** grass is culled on the graphics card and bends where the character walks ([70d0658](https://github.com/Esposter/Esposter/commit/70d0658cb8a9f3e8d7e48669b27af78ef624629c))

# [4.2.0](https://github.com/Esposter/Esposter/compare/v4.1.2...v4.2.0) (2026-10-14)

### Bug Fixes

* **ci:** the size snapshots of the seven packages match their current builds ([bf6a776](https://github.com/Esposter/Esposter/commit/bf6a776ce382feaa623bfa9cae712402e3f28f02))

## [4.1.2](https://github.com/Esposter/Esposter/compare/v4.1.1...v4.1.2) (2026-10-14)

**Note:** Version bump only for package genshin-engine

## [4.1.1](https://github.com/Esposter/Esposter/compare/v4.1.0...v4.1.1) (2026-10-14)

### Bug Fixes

* **genshin-engine:** a per-pixel edge's outline material is its colour's own and goes with it ([6ea2bad](https://github.com/Esposter/Esposter/commit/6ea2bad88e90f84137888fa37995ce1889e06160))
* **genshin-engine:** the shared outline material is declared before the per-pixel edge cache ([c00290a](https://github.com/Esposter/Esposter/commit/c00290a0415d9fab08fe75a40b2574666ae2eb47))

# [4.1.0](https://github.com/Esposter/Esposter/compare/v4.0.0...v4.1.0) (2026-10-13)

### Bug Fixes

* a family too thin to meet its moved self gates its structure at none, the morph test's selection never fills, and the terrain notes halve the blend span ([0a33480](https://github.com/Esposter/Esposter/commit/0a33480b03b7b1349f2784e3cbeaaf0cdbdf207d))
* clusterColours updates its means in place, and the genshin types size snapshots follow their builds ([35ca970](https://github.com/Esposter/Esposter/commit/35ca970bedfbed3ea4d37a89aff59df6adeca2d0))
* **genshin-engine:** a character material is blended when its texture has a texel below full alpha, so the Traveler's expression decal stops drawing opaque clear texels over her ([922e3e1](https://github.com/Esposter/Esposter/commit/922e3e111ed86b83cf35fec041274fa223516ace))
* **genshin-engine:** a character's ambient is tinted by its diffuse colour, so the Traveler no longer washes out to the ground ([41b0c55](https://github.com/Esposter/Esposter/commit/41b0c555da927206fe8ec2e0bfdb4c3856195af6))
* **genshin-engine:** a character's materials draw as MMD's loader draws them ([9636684](https://github.com/Esposter/Esposter/commit/9636684dd51a61913688bfe9e8d2e388f55eeed3))
* **genshin-engine:** a face in shadow takes its region's shadow colour, not black ([4bcffc7](https://github.com/Esposter/Esposter/commit/4bcffc7f16da5bd25e3e641bb6bb3becf63f680e))
* **genshin-engine:** a flower's cards carry their face normals, which its toon material reads ([91f6cc4](https://github.com/Esposter/Esposter/commit/91f6cc4c85c6a1d5212ff56e2632a9789d65252b))
* **genshin-engine:** a pack's character shows its shadow side, takes the hour's light colour and is outlined ([c60205d](https://github.com/Esposter/Esposter/commit/c60205dc8376c9093f36c58f061f913b2098ef9d))
* **genshin-engine:** a placed body drowns back to where it was placed, not where it stood before the jump ([7deaef1](https://github.com/Esposter/Esposter/commit/7deaef1013ec536fc7c54312870efc13231c4424))
* **genshin-engine:** a PMX mesh is bound once it is scaled, so its rest pose is no longer scaled twice ([14c288e](https://github.com/Esposter/Esposter/commit/14c288ef31a72274bb32e280b2a0867743c2269f))
* **genshin-engine:** a river point with no tangent takes the way it came in, or narrows to nothing, never a NaN vertex ([6558456](https://github.com/Esposter/Esposter/commit/6558456e2b1ad61fd59dc0de68c486a5ffee624c))
* **genshin-engine:** a sound effect's band above the rate's Nyquist spans no bin, so a 32 kHz device plays none of it mirrored below ([9b8ab4c](https://github.com/Esposter/Esposter/commit/9b8ab4c87e0c6e74b8ad77360101476cb4b4399a))
* **genshin-engine:** a texel check reads an alpha byte that is in range, so hasTransparentTexels typechecks ([5947d2b](https://github.com/Esposter/Esposter/commit/5947d2b0a13a1413c6b1968c8a6c5b18b7dd4ef0))
* **genshin-engine:** a tile changing level keeps its hill's shading, its normals and colours morphed onto the coarser level's with its positions ([7998e7d](https://github.com/Esposter/Esposter/commit/7998e7dd7a95ec183266cdd9f21cbedb46434d45))
* **genshin-engine:** a tile splitting into its children is still short of its morph, so no piece of hill changes at a split ([bef354b](https://github.com/Esposter/Esposter/commit/bef354b73ff9c88a72fc8fc862b6f199c7ed11c9))
* **genshin-engine:** a toon material's colour is its own uniform, so the parity witness reads the stone's colour rather than white ([5d5b622](https://github.com/Esposter/Esposter/commit/5d5b6227cc997512d0cb1f9cc2efc9677793f2f7))
* **genshin-engine:** a tree's trunk profile is typed as two stations at least, so an empty one cannot reach the skeleton's reduce ([ed90fe6](https://github.com/Esposter/Esposter/commit/ed90fe6577859b7d0f08e0cf1c825e7d395ae601))
* **genshin-engine:** an octave no detail asks for has no energy ([08c371d](https://github.com/Esposter/Esposter/commit/08c371d5ba87a2d71ac858e5dd82ce7bc64267f9))
* **genshin-engine:** every compile asked before the warm draw settles with it, and a LOD's levels are all drawn warm ([91aa411](https://github.com/Esposter/Esposter/commit/91aa411e7b76cc38db5b69839e59aff014e73fbf))
* **genshin-engine:** input reads the gamepads and the pointer lock through the window it is handed ([de4d10b](https://github.com/Esposter/Esposter/commit/de4d10bc358863eae9787a5e2c784fb583cc8bc2))
* **genshin-engine:** the body and hair shade reads the ramp's colour, not its red channel ([8655e44](https://github.com/Esposter/Esposter/commit/8655e44e9b4a4454348281196728948ec24b9335))
* **genshin-engine:** the body's emission is drawn where its main texture's alpha is, not by the lightmap's green ([a522a8a](https://github.com/Esposter/Esposter/commit/a522a8a249a0bcb890f303052ea74091db5bba52))
* **genshin-engine:** the drowning test passes the stamina's maximum, now a required option ([5118fc3](https://github.com/Esposter/Esposter/commit/5118fc3f388aaeb4ef09590d385c7fd683ef6c87))
* **genshin-engine:** the elbow bend's fallback is a named pose constant ([b3268cf](https://github.com/Esposter/Esposter/commit/b3268cf1395f061d4d6d0640c6ec43051130b15c))
* **genshin-engine:** the face's threshold and flip come from the light's angle to its root bone ([7c13f27](https://github.com/Esposter/Esposter/commit/7c13f275487f1f2a8e46b979f4bd1874e9c43955))
* **genshin-engine:** the first pointer move after a lock is dropped, and so is one larger than half a turn, the browser's spurious jump ([8ba7041](https://github.com/Esposter/Esposter/commit/8ba70415f9c9b29892428fa29fdcb8ad6cffb235))
* **genshin-engine:** the follow camera looks up to 80 degrees and down to 70, and its arm is never pushed in under the minimum distance ([a2622c5](https://github.com/Esposter/Esposter/commit/a2622c5637bd1de9d16d37535f6e70f557edac50))
* **genshin-engine:** the follow camera starts level, not from the default pose's straight-up look that the arm collapsed under ([b591d6d](https://github.com/Esposter/Esposter/commit/b591d6deb8d3f3d518503da033e894a388218199))
* **genshin-engine:** the free camera looks once a frame, is held above the water, and releases its keys on a blur ([9bf665b](https://github.com/Esposter/Esposter/commit/9bf665b5193e2ef6172b8e991addac8d3bf30f79))
* **genshin-engine:** the game's outline is pushed along the vertex's view tangent, outward ([2176ce6](https://github.com/Esposter/Esposter/commit/2176ce68cbd659f7d31eb841e2e0d354dc9bd047))
* **genshin-engine:** the game's outline moves along the view ray, in view space, and the face map's alpha is its shadow ([c66038c](https://github.com/Esposter/Esposter/commit/c66038c1a059f695b70c2eef3cf1e11cdc0ce5ce))
* **genshin-engine:** the ground draws each hill only within its reach, through the one hill kernel the fit reads it with ([58337b5](https://github.com/Esposter/Esposter/commit/58337b5e5f66d0488f4cba3536f6f8533ca6961f))
* **genshin-engine:** the input keeps the touch controls' press, release, stick and turn beside its actions ([48bab43](https://github.com/Esposter/Esposter/commit/48bab43c22e5cf63bba5046ecff7045c23d8b8b5))
* **genshin-engine:** the leaf cards are not outlined, so the outline pass no longer paints their back faces as purple patches ([3b8b2b3](https://github.com/Esposter/Esposter/commit/3b8b2b3b9a12f2b6b93dbcb93c7f115fc1b5e544))
* **genshin-engine:** the outline precompile holds a multi-material mesh's toon groups in the outline material ([6a7d69d](https://github.com/Esposter/Esposter/commit/6a7d69ddf746f7fd9339508c4620ef5626b05580))
* **genshin-engine:** the poser raises each arm to the T before lowering it, so an A-pose model's arms hang at its sides ([22e7200](https://github.com/Esposter/Esposter/commit/22e720066b565948497de52b7d0821ff40f66535))
* **genshin-engine:** the shading inputs default the outline's vertex-weighted flag once, in the builder ([5f0c836](https://github.com/Esposter/Esposter/commit/5f0c8362f0e0a4485d0ef1917644f7ef449b1b3d))
* **genshin-engine:** the shared toon outline pass passes lint by its rules, its compile restores the held meshes before a failure is thrown, and the engine's size snapshot follows the build ([5bced73](https://github.com/Esposter/Esposter/commit/5bced7350fab64fbf7fe64eb2cf28316de2bcb4e))
* **genshin-engine:** the statue's body lofts between one ring per section's middle, so the radius moves between sections as one wall rather than a ledge; Windrise's statue reads 2.44 px, 0.0079 and 35.5 degrees ([627574f](https://github.com/Esposter/Esposter/commit/627574f09d2aff97b3088231061d3d691515601f))
* **genshin-engine:** the sun term is the body program's half Lambert, and a pack's toon is read as MMD reads it ([3facb4c](https://github.com/Esposter/Esposter/commit/3facb4ccdcdc68d707e56b3980723de4cefcc6f5))
* **genshin-engine:** the terrain draws test passes lint, its selection built at module scope and its unused case named ([92c08b2](https://github.com/Esposter/Esposter/commit/92c08b290bee269ef13cb28524492ce1b7d23d45))
* **genshin-engine:** the terrain material takes no colour of its own, since its morphed vertex colour replaces it ([c90782f](https://github.com/Esposter/Esposter/commit/c90782f68f06d1247ad9700c42a847bde2ad3391))
* **genshin-engine:** the toon material's colour comment and the surface colour fit lint their own way ([469fcbe](https://github.com/Esposter/Esposter/commit/469fcbec5eef3ea54fd6809777be6f4476c580f3))
* **genshin-engine:** the toon outline nodes are typed where the pass reads them, and the outline flag is set on its material ([2bca5c5](https://github.com/Esposter/Esposter/commit/2bca5c51361560e1d0d81fffa4ae4f71c5f4e9bf))
* **genshin-engine:** the tree's normal field is read with each cell's normal at its centre, where the fit averaged it, not half a cell on at its corner ([5045568](https://github.com/Esposter/Esposter/commit/5045568c58c432833121a25a7f9a98b5290b928d))
* **genshin-world:** the flowers are a few centimetres tall, with a stem under each head ([1bcd13e](https://github.com/Esposter/Esposter/commit/1bcd13e1109504fa0af985d7c6718db9235b4f0f))
* **genshin-world:** the free camera's look turns once per pointer movement, whatever the frame rate ([99f6ac3](https://github.com/Esposter/Esposter/commit/99f6ac3af6edc38f9b0bf6705bbc84dea814c93d))
* **genshin-world:** the leaf cards are cut by a mask, so the sky shows through the oak's gaps ([3af7779](https://github.com/Esposter/Esposter/commit/3af7779be7a2626610b6e5834b2854be2df56225))
* **genshin-world:** the quest screen's list is named for its open tab, and the lightning bolt's suite spreads its strike ([99ae639](https://github.com/Esposter/Esposter/commit/99ae63912402f8eb18639095dcf693c9c5073fd2))
* **genshin-world:** the session passes the handbook its panel's props, and the crafting and handbook screens lint clean ([32c18af](https://github.com/Esposter/Esposter/commit/32c18af4defb1a86a9d573ad54902b40bb29d21d))
* **genshin-world:** the witness clips the game's leaf cards by their texture's alpha at the material's cutoff, the leaf shader alone, and every target draws its source's cut, so both sides compare cut leaves ([e68589a](https://github.com/Esposter/Esposter/commit/e68589a731163c46e690d61cf62c6312c8b14776))
* **genshin:** the cascade node and the sun's shadow loop pass lint, with the NaN, non-null and forEach reds of round one cleared ([fb2755c](https://github.com/Esposter/Esposter/commit/fb2755cd66b5b8b42b3d2d2474fec57186893e11))
* **genshin:** the flower tile geometry's imports sort as lint orders them, and the trace's build comparator names the builds it compares ([6418401](https://github.com/Esposter/Esposter/commit/6418401db05eaef452fdbaefd31ad4e52834eb5f))
* **genshin:** the ground is drawn all round the eye, so off-screen hills shade the view and the grass stands on its whole capture ([57c6bc2](https://github.com/Esposter/Esposter/commit/57c6bc2fb974a1328031ea79d5ccf259cab2932d))
* **genshin:** the ground morphs by the view's eye, so its shadows hold still while the camera turns ([e492238](https://github.com/Esposter/Esposter/commit/e4922381bc851e6ef589e73501acf416e7dfeeec))
* **genshin:** the login's door sounds in both channels, in thirds of an octave up to 20 kHz, as near the game's own sounds as our noise can play ([d426164](https://github.com/Esposter/Esposter/commit/d4261649c6942af8f930d355ea5208a0c6d90dbe))
* repair main's red at cfd258a8d5, its lint, tests and size snapshots ([99504aa](https://github.com/Esposter/Esposter/commit/99504aa10e4156ce9f167f41f0b93b82dee1eb85))
* repair main's red Format, Lint and Coverage jobs at cdf68c5568 ([01ae239](https://github.com/Esposter/Esposter/commit/01ae239c39a85bf3aa7820d9ad82395b24003e2f))
* **scripts:** compareKits writes a kit's overlay with writeJsonFile, and the shading node drops its unused vec2 ([68f71a5](https://github.com/Esposter/Esposter/commit/68f71a5a436f16c468c8be7683c5d0f6aa93ecd8))
* the queue's typecheck, lint and package build are green again ([b908dd9](https://github.com/Esposter/Esposter/commit/b908dd9913fccb94e3cd0f52dc2e4699050ef2ef))
* the review fixers' oxlint reds across thirty files ([c941591](https://github.com/Esposter/Esposter/commit/c94159170bc330a6b884c34bff6d06b50db06246))

### Features

* **configuration:** lint enforces the ban on await import ([7d5f577](https://github.com/Esposter/Esposter/commit/7d5f577e323679bcbb6ce36c97f09d6ca42bc6ee))
* **genshin-engine:** a body is placed at a jump with its follow camera reset behind it, and the free camera keeps only its flight ([d3e3828](https://github.com/Esposter/Esposter/commit/d3e3828287e2a82f88d8d4755dad98a69a7af810))
* **genshin-engine:** a building is a platform, four walls and a flat or conical roof, built from its options as one geometry ([73622fc](https://github.com/Esposter/Esposter/commit/73622fc1e46f29247643224f88b2af14b61ea00a))
* **genshin-engine:** a character controller exposes its held presses for a fixed step to read, and face turns the body to a facing where it stands ([d3ffafe](https://github.com/Esposter/Esposter/commit/d3ffafe9faaa64fae22a4f969175a06500f60f37))
* **genshin-engine:** a character controller moves a capsule through the game's movement states on its stamina, and a follow camera orbits it ([97e9873](https://github.com/Esposter/Esposter/commit/97e9873e3062633bfa062e07ab0d2190b4b14800))
* **genshin-engine:** a free camera is placed at a position and a view, which its next look turns from ([4a42d30](https://github.com/Esposter/Esposter/commit/4a42d305d8e40f052c06b29d0c48997742b08b40))
* **genshin-engine:** a ground's height composes hills, sharp features and a residual of noise ([1af628a](https://github.com/Esposter/Esposter/commit/1af628aeba45e9606d70a8ba50203f10f81ebcaa))
* **genshin-engine:** a paving stone is a prism over its outline, and a paving is its stones merged where each stands ([a0d1551](https://github.com/Esposter/Esposter/commit/a0d155148ad0dbb4dd94a54094146098974a1509))
* **genshin-engine:** a PMX material is lit on the toon ramp its file names, with its sphere map, ambient, specular and edge ([96b24ed](https://github.com/Esposter/Esposter/commit/96b24ed1bd1da4a68ede160af4dab9b16904f00d))
* **genshin-engine:** a PMX model's standard bones posed from the body's state ([6e3c5cd](https://github.com/Esposter/Esposter/commit/6e3c5cd5c5cbba91daffe1c182681324821499fc))
* **genshin-engine:** a PMX reader turns an MMD model into three's space, and a character is drawn from it as one skinned mesh on the toon ramp ([9fbe1e3](https://github.com/Esposter/Esposter/commit/9fbe1e3ded476afafe22d04926c548301511918e))
* **genshin-engine:** a river's bends gather foam on their outer bank, written by its ribbon and read by the water material ([2bc9208](https://github.com/Esposter/Esposter/commit/2bc9208fb06cf213c391f930aa37650824ef76b9))
* **genshin-engine:** a terrain shape composes the grounds laid over it, each lifted onto its own base ([0452a98](https://github.com/Esposter/Esposter/commit/0452a98a7e848b9f251a0791bd96829f924858b1))
* **genshin-engine:** a weather turns over nine seconds, read off the thunderstorm clip's sky, and the two compute lines it and Fontaine's witness closed are gone ([db6ca19](https://github.com/Esposter/Esposter/commit/db6ca198a1780806203a2d704cdc1761b5bdd220))
* **genshin-engine:** every surface's detail drawn at its own texture's metres per texel, measured by the surface fit, in place of one constant ([9a9ea32](https://github.com/Esposter/Esposter/commit/9a9ea32ae132722b40a59ac0e211d959043b2be9))
* **genshin-engine:** Fontaine's building kit builds a stone block of arched storeys under a two-slope mansard roof ([96f1494](https://github.com/Esposter/Esposter/commit/96f14943bb94225985fbdcb5d8e3842a026a2fda))
* **genshin-engine:** keys, pointer and gamepad are read once a frame, and a free camera flies over the ground ([4fe8d8e](https://github.com/Esposter/Esposter/commit/4fe8d8e16e42be59a47ebdee785089dc06c1e69b))
* **genshin-engine:** Nod-Krai's dieselpunk and Frostmoon kits build their structures from the architecture parts ([fa3bf4a](https://github.com/Esposter/Esposter/commit/fa3bf4a51287cb55ba9a23f5357ddacf1fe5deea))
* **genshin-engine:** scatter places the plants no record places by seeded dart throwing ([3adf4c4](https://github.com/Esposter/Esposter/commit/3adf4c46d5eb85e3861eae6de5da420c3334b719))
* **genshin-engine:** Snezhnaya's industrial and capital kits and the Kresnik's Torch are built as generators ([eec1a60](https://github.com/Esposter/Esposter/commit/eec1a6058a31151e3c0d23d2e0a73dadc37dadde))
* **genshin-engine:** stamina takes a spend at once, which restarts the refill rest so the pool refills only after the delay from it ([6b76d96](https://github.com/Esposter/Esposter/commit/6b76d963133e414cbda0c8363510ea63e2a74e56))
* **genshin-engine:** Sumeru's kits build the rainforest city, the stilt hut and the desert ruin from the lathe and box primitives ([f3b6c03](https://github.com/Esposter/Esposter/commit/f3b6c03374222d6de2d7a59ea41464d847db361b))
* **genshin-engine:** the character material is the game's shader, not MMD's toon ([d1543ef](https://github.com/Esposter/Esposter/commit/d1543ef564071386e65d318e5f5e68a94606c05c))
* **genshin-engine:** the character outline's width follows the page's depth knots ([3d2155f](https://github.com/Esposter/Esposter/commit/3d2155fc9f08053d9f8f118e436bbed35a17e7f9))
* **genshin-engine:** the character shading's equations as pure functions ([bc5c3fa](https://github.com/Esposter/Esposter/commit/bc5c3faae0359c49085bda06f3af1f0046d9f8fe))
* **genshin-engine:** the fixed-step loop runs a frame's whole steps, and the ground query reads a point's height and normal ([925c3d7](https://github.com/Esposter/Esposter/commit/925c3d77e3b69f6d80b4932b3f01b3aace6a9a35))
* **genshin-engine:** the follow camera's field of view, pitch limits and wheel range are the game's camera profile's, read by genshin:assets camera, and its pivot is 0.70 of the body's height off recordings ([3ecf60c](https://github.com/Esposter/Esposter/commit/3ecf60c73247c0be34e364d781f50d8ec6c917c6))
* **genshin-engine:** the frame passes through a white balance before the tone curve, and genshin:parity balance solves an hour's ([5a3263d](https://github.com/Esposter/Esposter/commit/5a3263d3a4448f9a8430c5d941783e28cf05b19b))
* **genshin-engine:** the game's outline takes its region's colour per pixel ([0ac3946](https://github.com/Esposter/Esposter/commit/0ac39461a9757c832179f4c1d22529b89bf5d4f5))
* **genshin-engine:** the great oak's surface roots, swept as tubes along centrelines traced off its export's bark; its envelope's outline reads 10.04 px from 12.52 ([f8eca9c](https://github.com/Esposter/Esposter/commit/f8eca9caedaab7dd2e9d547ba852e8c08b29f7d7))
* **genshin-engine:** the great oak's trunk and limbs, swept as tubes along centrelines traced off its export's bark from the trunk's foot; its envelope's outline reads 9.02 px from 10.04 ([4356345](https://github.com/Esposter/Esposter/commit/4356345c56f31a752b879ce0b0718c8486e86919))
* **genshin-engine:** the ground is painted in layers of grass, earth, sand, snow, path and rock, their weights solved per vertex by rules of its slope and height ([84b0bc0](https://github.com/Esposter/Esposter/commit/84b0bc026ca84a15c2d70d426e58095b04a8064c))
* **genshin-engine:** the Inazuma building kit builds a timber, plaster and roof-tile building from its proportions ([379ee70](https://github.com/Esposter/Esposter/commit/379ee70baf3b87d48eb3f61f1122e1fa2f96659b))
* **genshin-engine:** the input counts the wheel's notches, and the fixed-step loop gives the share of a step left over ([c41a014](https://github.com/Esposter/Esposter/commit/c41a0147939688ca8ca3adc425b55b31f12769c6))
* **genshin-engine:** the input reads the game's default key, mouse and gamepad bindings into the actions held and pressed each frame ([842e3a7](https://github.com/Esposter/Esposter/commit/842e3a77bd062bd749d49e378f3d890e203963b4))
* **genshin-engine:** the landmark collider holds each landmark's triangles in an octree, pushing a capsule out and casting a sphere ([2379d81](https://github.com/Esposter/Esposter/commit/2379d81400d5af6e5a8edd757418af0fee44c584))
* **genshin-engine:** the Liyue building kit builds a stone terrace, red lacquer and one to three upturned roof tiers ([e3c9376](https://github.com/Esposter/Esposter/commit/e3c937608fbe0911f47530b5b78e8809c3c6bfb7))
* **genshin-engine:** the Mondstadt house kit builds a stone ground floor, jettied timber storeys and a gable from its parameters ([c1f9347](https://github.com/Esposter/Esposter/commit/c1f93473ba222cf479abfaa5c4db4f29b8eb9c4c))
* **genshin-engine:** the poser writes each bone in its rest frame, and a name map picks the model's bones ([c39bb1b](https://github.com/Esposter/Esposter/commit/c39bb1b3485687224d6e8eda6236667c85c2c819))
* **genshin-engine:** the post chain's sight pass mutes what is not lit inside its reach, shows what is lit in its colour, and draws a ring at the reach's edge, off a mask of stand-ins ([3f3389b](https://github.com/Esposter/Esposter/commit/3f3389b0f299fa985f4a2c57bfcc70d052832c57))
* **genshin-engine:** the scene pass draws every object once, unseen, before the world is ready, so nothing builds a material or a pipeline mid-frame ([a548966](https://github.com/Esposter/Esposter/commit/a548966ca913f268e1b8cb187639eff694acb566))
* **genshin-engine:** the statue kit's stacks stand on their own axes with each ring about its own section's centre, and Windrise's statue is fitted piece by piece as upright stacks or blades; its shape outline reads 0.50 px and its depth 0.0017, both held, from 2.44 and 0.0079 ([92eb92e](https://github.com/Esposter/Esposter/commit/92eb92e56e88ccecd71ba767ba3a52992b99873a))
* **genshin-engine:** the statue's stacks carry a colour per vertex, read off its export's texture where each stands; Windrise's statue colour reads 1.32 ΔE from 5.22, held ([c020b6d](https://github.com/Esposter/Esposter/commit/c020b6db10b29ca79b10301a708ff0a264c84be7))
* **genshin-engine:** the terrain residual is drawn only where it reaches: none past its fade's grid, none inside the fade's clearing, and none under a feature ([0ef97c2](https://github.com/Esposter/Esposter/commit/0ef97c28ed78e81be22457c04e7842f53f0161c2))
* **genshin-engine:** the terrain residual takes an optional fade, a grid of weights read bilinearly that scales its height by place, the whole residual outside the grid ([093171a](https://github.com/Esposter/Esposter/commit/093171aa8375fbd7b457da6a4f5ae0b8d553b402))
* **genshin-engine:** the thunderstorm strikes 27.6 times a minute, its flashes counted off Yashiori Island's storm ([09b8d66](https://github.com/Esposter/Esposter/commit/09b8d666e75283eea7c20df95034abd811b5ec0d))
* **genshin-engine:** the tile streamer releases a failed tile for a retry, and gives it up after three failures ([e1738c1](https://github.com/Esposter/Esposter/commit/e1738c10f5720fbd832366ba5803f5d562230590))
* **genshin-engine:** the tone curve draws down to its floor, so a channel the white balance takes under none shows darker than its black ([1e64b2c](https://github.com/Esposter/Esposter/commit/1e64b2c25b8ce1e1feb70377452e66b6fc879d60))
* **genshin-engine:** the touch controls hold a key, push an on-screen stick and turn the look through the input ([d5d69ae](https://github.com/Esposter/Esposter/commit/d5d69aef1fd5278769d44548e8107ddb8d389171))
* **genshin-engine:** the water carries a flow downstream, and rivers and waterfalls are built as ribbons and sheets ([ee4cc37](https://github.com/Esposter/Esposter/commit/ee4cc37b2b11eac5a72932aba6515e3a36ecfe81))
* **genshin-engine:** weather's particles, wetness and the sun's glint on wet ground ([de2972f](https://github.com/Esposter/Esposter/commit/de2972fc54563db8c61c9775efd2df138fc28786))
* **genshin-parity:** the residual is cleared from every place a region file stands a landmark on inside the fitted extent ([a3d0f78](https://github.com/Esposter/Esposter/commit/a3d0f78a360e246c974ed0dc99ef839927bd81b0))
* **genshin-world:** a burst on a switch with Left Alt, teams added, renamed and disbanded under the game's limits, and Elemental Resonance's rule over a full team ([a2b60db](https://github.com/Esposter/Esposter/commit/a2b60db0936c106ebea3a94800dc09bc8d93ba04))
* **genshin-world:** a character's pack is read from the folder its lock hash names, and a character the lock names no pack for is drawn as its capsule with no request ([80e73ee](https://github.com/Esposter/Esposter/commit/80e73eee2c87097ac0067ae69529948730e766c5))
* **genshin-world:** a family's surface is fitted per part, each export mesh's material in its own colour ([1762766](https://github.com/Esposter/Esposter/commit/1762766060d1353a5914024fa8bc5e04ecbab98c))
* **genshin-world:** every body type jumps and falls by its own jump clip, stands as tall as its character and climbs, glides and swims at the costs a published study counts ([c0742eb](https://github.com/Esposter/Esposter/commit/c0742eb9bd3765c686a82e3cfdcaf771c54c279f))
* **genshin-world:** Impetuous Winds cuts stamina consumption by 15%, through a multiplier read at each spend ([f33b35c](https://github.com/Esposter/Esposter/commit/f33b35ca76e075cb3c3011165d6ed639cb2879d7))
* **genshin-world:** in development the Traveler is drawn from the game's own avatar, its values read at runtime ([b4fd37c](https://github.com/Esposter/Esposter/commit/b4fd37c9fc69f9db70a3bc4dd5258890c0056792))
* **genshin-world:** Statue of The Seven levels, their stamina and the Blessing's pool are rules, and the stamina takes its maximum ([72ebd89](https://github.com/Esposter/Esposter/commit/72ebd89e7c279c8a6b65918f8bea6588ec780b9b))
* **genshin-world:** the avatar's outline is the game's own edge, weighted by vertex alpha and offset along the normal ([f5419fb](https://github.com/Esposter/Esposter/commit/f5419fbb5bfd4a9a41623dc46080055799df2aad))
* **genshin-world:** the great oak's canopy is its export's leaves and its trunk the bark's taper, fitted by genshin:assets fit windrise --only oak ([82d89d2](https://github.com/Esposter/Esposter/commit/82d89d215f697cc8e4531bad4b3d95d803a47d6c))
* **genshin-world:** the ground's layers lie where a field fitted from the base maps places them, never by slope, and Windrise's Ground colour holds at 1.54 ΔE from 9.10 ([e85b0d9](https://github.com/Esposter/Esposter/commit/e85b0d954b602506f141177d1a0b3017e0ce8675))
* **genshin-world:** the login's music plays as loud as the game's mix plays it, each segment's volume read from the banks through its track, its parents and every bus to the master ([4a4c1f0](https://github.com/Esposter/Esposter/commit/4a4c1f01b354bd9bf328cdcd858d5156be692024))
* **genshin-world:** the night's stone light darkens with height up to twenty metres, its light pass reading 13.50 ΔE on the door session against 14.64 and the night title, never solved on, 12.89 against 13.72 ([3a79783](https://github.com/Esposter/Esposter/commit/3a79783d5cf78e52b145636d0ef36a2bc1c341ac))
* **genshin-world:** the sky's cloud layer is the game's own program over textures synthesized from the game's spectra, drawing nothing until an hour's settings hold the atmosphere pass ([abee1cc](https://github.com/Esposter/Esposter/commit/abee1ccb3bc9ddbd82b04603b3d6400b0b223b48))
* **genshin-world:** the statue is a radial profile at sixteen angles a band, its surface lofted from those rings with normals read off it ([b7471ba](https://github.com/Esposter/Esposter/commit/b7471baca1376c9d0e637ae815343335af7d9257))
* **genshin-world:** the Statue of The Seven is two lathes fitted from its meshes, in place of the tapered-cone stand-in ([858bfe3](https://github.com/Esposter/Esposter/commit/858bfe3596065d4075e38c05dad8f622ed4cdc2b))
* **genshin-world:** the walkway glows by the materials its faces draw, its middle lane cyan and its borders, curbs and sides blue, and the door's frame and panel each by its own, every glow cut at its emission range as the game's ([287c378](https://github.com/Esposter/Esposter/commit/287c378e9160e7ddd5e495bf45abb788a83992ca))
* **genshin-world:** the windrise families' parts carry their export's texture detail, drawn as octave noise ([fe0136d](https://github.com/Esposter/Esposter/commit/fe0136d4d6e8c0e7bddaf7881da95cc26045e6e5))
* **genshin:** a tree is a species drawn as its mesh near the eye and a baked impostor far from it, crossing over by a dither, and each finest tile grows its flowers in the terrain's worker ([40f8762](https://github.com/Esposter/Esposter/commit/40f8762de51fd48365dcb613ceaa333a72da1b44))
* **genshin:** one material per kind of landmark and one for every tile's flowers, each instance's data on its mesh, so the walk adds no program ([e719871](https://github.com/Esposter/Esposter/commit/e71987199cdab8704c81bd460d7d6f2d878f32d9))
* **genshin:** the area the camera stands in names the weather, a change blends over ten seconds, rain splashes, a thunderstorm flashes and strikes, sand tints the haze and wet grass and ground darken and glint ([327aed9](https://github.com/Esposter/Esposter/commit/327aed99a2e95948af1b65fb4f6e9c830ee5a8d4))
* **genshin:** the follow camera reads its sensitivities and default distance from settings, at the game's defaults until the Settings screen holds them, and its look turns in proportion to the horizontal and vertical sensitivity ([9a82988](https://github.com/Esposter/Esposter/commit/9a829887a553decaee699aa2702fce26260e780d))
* **genshin:** the frame ends on the game's own tone curve, its contrast held by the display pass ([8faf11b](https://github.com/Esposter/Esposter/commit/8faf11bfc75494196bb36567913387dd0c28c5d6))
* **genshin:** the great oak's crown is fitted to its export's leaf, 1280 clusters each holding the leaf its cards keep through the material's cutoff, its cards keeping three times that; its envelope reads 12.1 px, 0.099 (held) and 24.2 degrees from 13.7, 0.141 and 26.5 ([d19dead](https://github.com/Esposter/Esposter/commit/d19dead83f8e8d20b18f39d5eec79524b6e0b3bf))
* **genshin:** the great oak's leaves take their normals from a 4 m field fitted to the export's own leaf normals, which is smooth over the crown, where a card pointed out from its cluster's centre; the fit also restores the readWorldOrigin import its leaf placement needs ([944a08a](https://github.com/Esposter/Esposter/commit/944a08a3caaa2f4585abb3936176bf9fdd6143b8))
* **genshin:** the login's second piece plays a folk harp and hand chimes layered over its synthesizer ([8e3aafa](https://github.com/Esposter/Esposter/commit/8e3aafac29f3b9bcf67b8dbf4a12888dfbb3bb16))
* **genshin:** the Traveler stands where Windrise starts, drawn from its pack in the app's assets container ([0f35b12](https://github.com/Esposter/Esposter/commit/0f35b126ff7bb4bc645e68e1ed36ae0d08d4190d))
* **scripts:** a material's shader keywords are read from its raw bytes, and a rim glow is drawn only where its variant compiles one, so the door's panel draws none ([4b333aa](https://github.com/Esposter/Esposter/commit/4b333aa434066d40d577416de2fbf25572bc4ca0))
* **scripts:** terrain features fitted to what the engine draws, stopping at 200 a kind and 0.1% ([db70ebf](https://github.com/Esposter/Esposter/commit/db70ebf35a3b5dbef07f9c7c81c41f5547b1c5f8))
* **scripts:** the audio pass scores each sound effect against the game's, gated at a second take of its own noise, and replaces the effects command ([600c9c6](https://github.com/Esposter/Esposter/commit/600c9c6c35df7c42b970b1c93311325ce7ae35e3))

### Performance Improvements

* **genshin-engine:** a cloud band uploads a place again only once it or the order moves ([cf3e376](https://github.com/Esposter/Esposter/commit/cf3e376dbaec77defe865e0eaf28e3a4a067d930))
* **genshin-engine:** an instanced mesh keeps its matrices in a storage buffer, uploaded only when they change ([88006c5](https://github.com/Esposter/Esposter/commit/88006c5cc36717c0300946f00299c906275b6fea))
* **genshin-engine:** every toon material shares one outline material, and the scene compiles through a pass compile before it shows ([db4ea53](https://github.com/Esposter/Esposter/commit/db4ea535f367d223b4c73eae499398ef2b35abfd))
* **genshin-engine:** the landmark collider holds each landmark in a bounding volume hierarchy, not three's octree ([388d5f4](https://github.com/Esposter/Esposter/commit/388d5f450141bb6def33d330bea8a6f38e16eb87))
* **genshin-engine:** the post pipeline uses the shared outline pass and exposes its compile ([9b3dbd9](https://github.com/Esposter/Esposter/commit/9b3dbd919ce8e14480beb83e0ebf85de4d00211e))
* **genshin-engine:** the world compiles its first view before ready and no more, so the whole-scene warm draw is deleted ([b66a41c](https://github.com/Esposter/Esposter/commit/b66a41c8d4e928881dbad9cafe42b589ccdd6c98))
* **genshin-engine:** transformFourier reads a twiddle table worked out once per length ([34fa1c5](https://github.com/Esposter/Esposter/commit/34fa1c570783194bc2bfd3612d8c6ff3364a0f05))
* **genshin-world:** an arriving ground rebuilds only the tiles it reaches, 33 on the crossing into Liyue where it was every one held ([036e9d0](https://github.com/Esposter/Esposter/commit/036e9d00d112a5947d9f7519ceff1e5fbd3edc90))
* **genshin-world:** each region's ground arrives with the region, so the world's gate reads Windrise's ground alone ([fa7552e](https://github.com/Esposter/Esposter/commit/fa7552e9b5507e17c1af87913d0b0b1919b23c6a))
* **genshin-world:** only the terrain rings within the sun's shadow reach cast shadows ([a936507](https://github.com/Esposter/Esposter/commit/a9365072f686ae4413cccc68a22e467ac6bc062c))
* **genshin-world:** the far terrain rings are one mesh a level, indexed by the tiles in view ([bd4eb47](https://github.com/Esposter/Esposter/commit/bd4eb478e1ff245055222d7484e06f23a1e909aa))
* **genshin-world:** the login's cloud layer textures are written in place an idle moment at a time after the scene mounts, so the mount no longer waits half a second on them ([9fe4d40](https://github.com/Esposter/Esposter/commit/9fe4d406fd6d732aff7d3513af4e02db0eb50e59))
* **genshin-world:** the sun's cascades are fitted to the camera's pivot and drawn on the sun, body and enemy triggers alone, so an orbit draws no shadow pass ([b898419](https://github.com/Esposter/Esposter/commit/b898419149877d8cc085f8329ce145dc7991ab45))
* **genshin-world:** the sun's shadow cascades are drawn only when the sun, the view, the character or an enemy has moved ([eec65e3](https://github.com/Esposter/Esposter/commit/eec65e3de681e4f7ef7497bbaaaa70081cb0ae70))
* **genshin-world:** the terrain worker imports the engine's generators alone, through genshin-engine/terrainWorker ([cc84113](https://github.com/Esposter/Esposter/commit/cc841136a0b25f475a39d192dbd413b80eff41bf))
* **genshin:** a far terrain ring takes each tile into a slot of its own as it arrives, so no frame rebuilds a ring ([1214189](https://github.com/Esposter/Esposter/commit/121418989cded4be5579bee7371146b1dabe48a8))

# [4.0.0](https://github.com/Esposter/Esposter/compare/v3.9.0...v4.0.0) (2026-10-06)

### Bug Fixes

* **ci:** repair main's lint and genshin-engine types size snapshot ([783e9d7](https://github.com/Esposter/Esposter/commit/783e9d747ac62df71304668d024d31a883bee64f))
* **ci:** repair main's lint, duplicate-prose and bundle-size reds ([a9a9995](https://github.com/Esposter/Esposter/commit/a9a9995a4fc023133fdf9c2f48f352618a4ae022))
* **genshin-engine:** the sky solves its measured colours into its uniforms, and only a whole state sets a back colour or halo ([2d36ce8](https://github.com/Esposter/Esposter/commit/2d36ce80f714401a9c30f05b45075cca1564d773))
* **genshin-engine:** the tone inverse's map reads a per-step const, and the bundle snapshot follows ([a81e79f](https://github.com/Esposter/Esposter/commit/a81e79f42111fcfbfeebf8e9a73e3dd962774071))
* **genshin-parity:** clear main's lint, size snapshot and duplicate-prose reds ([bc89259](https://github.com/Esposter/Esposter/commit/bc892598d456b863e3561ee10e732ada91b22f83))
* **genshin:** a post pipeline releases every pass it draws through, and the witness's occlusion its depth pass and node ([86f0ec5](https://github.com/Esposter/Esposter/commit/86f0ec5ab4f459bcc4e1b79e5a13ce5ed0077b5d))
* **genshin:** the engine's and interface's bundle sizes after the login's door sound ([ea7d9da](https://github.com/Esposter/Esposter/commit/ea7d9dadc254bd8ce363924b4c211a6cde955611))
* **genshin:** the engine's and the world's bundle sizes after the stone's own haze and the door's layers ([fff6587](https://github.com/Esposter/Esposter/commit/fff658742b8e0076dc59e57e38a6e8667e30d34f))
* **genshin:** the ground no longer flashes the sky through while the camera turns ([40e1722](https://github.com/Esposter/Esposter/commit/40e1722a4e7a5084c60ccea39d8b8d127422c5c0))
* **genshin:** the post pipeline's anti-aliased output is assigned per branch, as its node types differ ([47484a7](https://github.com/Esposter/Esposter/commit/47484a794e8363e26000059ae08073e0b1ba045a))
* **genshin:** the post pipeline's imports in order, the door fit's comparator named for its depths, and the fit's rounding typed ([cc259f3](https://github.com/Esposter/Esposter/commit/cc259f33d86f9ecf772bc0ef14b49a0a9fb5ba6c))
* **genshin:** the stone light's typecheck and lint, and the login and roadmap pages cite parity rather than restate it ([e5a86f6](https://github.com/Esposter/Esposter/commit/e5a86f63d544b04469c2099b8ca0e630816b8dcc))
* **genshin:** type the world's canvas ref, and drop the Tres ref ban whose helper is gone ([3c6fa94](https://github.com/Esposter/Esposter/commit/3c6fa94ffa99e0dfd3e3167afd3bc3f6d2594ead))
* repair main's red Lint job — eslint, oxlint and knip ([8934cc7](https://github.com/Esposter/Esposter/commit/8934cc7dba7e2692c6b1ae5d0af57b7d1ce48a3f))
* **scripts:** restore the genshin split's domain files that its repair and its 4/4 both removed ([6efa58b](https://github.com/Esposter/Esposter/commit/6efa58bf64e97065065b0066664ca078feb48499))

### Features

* **genshin-engine:** fill the music's lowest band with noise fitted band by band ([600f672](https://github.com/Esposter/Esposter/commit/600f6723334931d09642ebd13167381612c6c12d))
* **genshin-engine:** give every renderer three's inspector in development ([4d6f65c](https://github.com/Esposter/Esposter/commit/4d6f65c19f728447487ad945f8b90051f47d52bd))
* **genshin-engine:** play music through a Web Audio synthesizer ([80a5ea9](https://github.com/Esposter/Esposter/commit/80a5ea90406ef3b279c47d3f4aef11d7def4257e))
* **genshin-engine:** select the recorded note a pitch and velocity play ([d807577](https://github.com/Esposter/Esposter/commit/d8075778112ddcf119cd245ccb5266cab90e15f0))
* **genshin-engine:** the login music's top two octaves, from overtones and fitted noise ([8af88d1](https://github.com/Esposter/Esposter/commit/8af88d1542f140a7a7d783a437a14d06d7d474fc))
* **genshin:** each hour's haze thins with height as its frame does, solved with its stone light ([d74e4a9](https://github.com/Esposter/Esposter/commit/d74e4a920cda0daaca656497c3c616d07e69a6aa))
* **genshin:** soften the clouds' painted edges and grade their light, measured by their statistics ([93ae591](https://github.com/Esposter/Esposter/commit/93ae591835dc4101ebff51a2d5e19217fed309e1))
* **genshin:** solve each hour's cloud cover by height over the horizon, the dawn's and the dusk's drawn ([089ab5e](https://github.com/Esposter/Esposter/commit/089ab5e1178eb6d2d69c9757edce69bcadfd492b))
* **genshin:** the computer's login frames take screen-space occlusion, solved into each hour's light ([5c7a809](https://github.com/Esposter/Esposter/commit/5c7a809c3e14b37becb1d7d3093da22aac10f483))
* **genshin:** the login's door sounds as it opens, its two sounds found in the game's first package and played as our own noise ([c8464ca](https://github.com/Esposter/Esposter/commit/c8464ca32d73917d3ae0797f9669053f6e1555c6))
* **genshin:** the login's music swells and fades by section, as the game's does ([9139007](https://github.com/Esposter/Esposter/commit/9139007e060d223f06e435ebfedef64217af6f8a))
* **genshin:** the login's stone lit as the game's deferred pass lights it, its light solved per hour over the exports ([d655e3a](https://github.com/Esposter/Esposter/commit/d655e3ad66af144af1ee71460c419c05a3667c8a))
* **genshin:** the night's and the dusk's haze hide no more than their most opacity, solved with their light ([32e4c55](https://github.com/Esposter/Esposter/commit/32e4c55b4a975cb9f308e784aa056a1bb207edac))
* **genshin:** the stone hazes in colours of its own, solved with its light, and every login frame scores better ([2b46651](https://github.com/Esposter/Esposter/commit/2b4665118379d4cc1cb28bca155010699dd9af97))
* **genshin:** the stone takes a light fading with height, solved per hour with its ramp and harmonics ([72440fb](https://github.com/Esposter/Esposter/commit/72440fb810961c56d913a3f3e7dafe1ca4efb087))
* **genshin:** Windrise's ground is our hills fitted to the game's terrain, its water at the game's level, and the witness draws the statue, the oak and the tiles where the game's data stands them ([696c233](https://github.com/Esposter/Esposter/commit/696c233183daa4cbcedce17a7864901dac77037d))
* **scripts:** cover solves the cloud bands' heights on every hour at once ([4707072](https://github.com/Esposter/Esposter/commit/47070721aab287e11249146421f74d406db4513d))

### Performance Improvements

* **genshin-engine:** a cloud band keeps its draw order in place ([4342280](https://github.com/Esposter/Esposter/commit/4342280ca9113ad69ab24df5260294d560ce8fef))
* **genshin-engine:** an instrument's noise is one Fourier transform, its twiddles worked out once ([2ac23d2](https://github.com/Esposter/Esposter/commit/2ac23d247579e973b9141072c8df615f5cc9de0a))

# [3.9.0](https://github.com/Esposter/Esposter/compare/v3.8.1...v3.9.0) (2026-10-01)

### Bug Fixes

* **genshin-engine:** lay a cloud band out by view depth before each draw, as three sorted its sprites apiece ([e9dddb2](https://github.com/Esposter/Esposter/commit/e9dddb28790d1e119dd6298979faf1dc7eb0f32a))
* **genshin-engine:** paint clouds as smooth soft-edged puffs instead of stepped polygons ([dd8e073](https://github.com/Esposter/Esposter/commit/dd8e073ed7fe0369fdce6ec5f673014a7dad20b8))
* **genshin-parity:** type the stone and sky fits' channels and the cloud band's places ([ad44afb](https://github.com/Esposter/Esposter/commit/ad44afb7c7daacade525cb3641daa7853bc39b27))
* **genshin-world:** drop the login's bridges 5 m so the glide passes over them, and light its stone physically ([5af5380](https://github.com/Esposter/Esposter/commit/5af5380cdade5a8d37c78c6e87b90f22f8d33094))
* **genshin-world:** glide the login under its bridges, not through them, the door rising at the walkway's end ([35e2db7](https://github.com/Esposter/Esposter/commit/35e2db72c788c0bedeb6d9f0b4848fbf858e17cb))
* **genshin-world:** solve the login's camera on the towers behind the door, lowering every far part in its frame ([e669664](https://github.com/Esposter/Esposter/commit/e669664a17288884488e8341cb72f154f3489e8e))
* **genshin-world:** solve the login's dusk sky over the recording's clear sky, its clouds left out ([51ef4a4](https://github.com/Esposter/Esposter/commit/51ef4a45a7ac472474edcae86a9ed8f48d569fb6))
* **genshin-world:** type the login's stone from its fitted data and give the door its glow through the stone material ([0268397](https://github.com/Esposter/Esposter/commit/0268397d2a3276f0794b50bd2e4936b9f669be52))
* main goes green — lint, knip, a skill citation, the dependency graph and genshin size snapshots ([023f459](https://github.com/Esposter/Esposter/commit/023f459c031d28cb5c6976d9268b55c942a4eaba))
* repair main's red lint and coverage after the cloud-colours and login sky commits ([e334e23](https://github.com/Esposter/Esposter/commit/e334e2394a7ef5e399ec1bed83c2b56e582cf1e4))
* repair main's red Lint and Coverage on the login door, paving and fog ([c7076c1](https://github.com/Esposter/Esposter/commit/c7076c1762b6fc5b3e992d185c9dc7fc32f530a0))

### Features

* **genshin-engine:** draw the sky as the game's sky shader does, ported from its decompiled programs ([daf47f9](https://github.com/Esposter/Esposter/commit/daf47f926b6f072e12ebaa04bd08b7d59c7a2a46))
* **genshin-parity:** solve a reference's haze with `fog`, and haze the login's day seven times as thick ([7f07d16](https://github.com/Esposter/Esposter/commit/7f07d168e7dd5c165c3baa162a6c94378e1902a7))
* **genshin-world:** paint the login's door with its panel's raised bands and its feet's gilding ([fc88e9e](https://github.com/Esposter/Esposter/commit/fc88e9e1e4e399cfe197a80877edd3d1ffe27142))

## [3.8.1](https://github.com/Esposter/Esposter/compare/v3.8.0...v3.8.1) (2026-09-30)

**Note:** Version bump only for package genshin-engine

# [3.8.0](https://github.com/Esposter/Esposter/compare/v3.7.0...v3.8.0) (2026-09-30)

### Bug Fixes

* **ci:** the reds on e92e030440 — scripts and genshin-world lint, three size snapshots, the graph and a module-scope constant ([120561f](https://github.com/Esposter/Esposter/commit/120561ff9c35d38c4846d9e685f79e491c3804ca))
* **genshin-engine:** the renderer reads the browser's navigator through window ([5a6b74b](https://github.com/Esposter/Esposter/commit/5a6b74b0ae34f0238f5471bc8d30e59b2e73ca53))
* **genshin:** the door constants test typechecks and scopes its constants, and the size snapshots follow the build ([60d19ac](https://github.com/Esposter/Esposter/commit/60d19ac98860a29cc62a7b7d00c7854464b2adb6))
* **genshin:** the neutral tone mapping on every canvas, and measured sky colours through it ([5a9b82d](https://github.com/Esposter/Esposter/commit/5a9b82d0373fdcbef0b5d3641ad318bfa7ae6a77))
* **genshin:** the walkway meets the door's foot, and the login's first pose is matched on the witness ([3e28d14](https://github.com/Esposter/Esposter/commit/3e28d14324de9e28ac535a9ae1e3ec7f0441f0d2))
* the world's console warnings ([134f462](https://github.com/Esposter/Esposter/commit/134f462d3bda578f41c1a82bbb7d1fb2c974f3a6))

### Features

* **genshin-engine:** a screen point as a direction, and haze that scatters toward the sun ([ebeaed2](https://github.com/Esposter/Esposter/commit/ebeaed263967958421d1c59004bc90848ae97d18))
* **genshin-engine:** painted cloud sprites, a fitted horizon band, and a bounded tone-map inverse ([7269802](https://github.com/Esposter/Esposter/commit/7269802fe265c5f603301de4743174993f3df66b))
* **genshin-world:** the login screen in the opening, a first pass of its scene ([1ee2bc1](https://github.com/Esposter/Esposter/commit/1ee2bc100c72b2d8e89342c50b8775040b015cb8))
* **genshin:** the login scene's bridges and pillars, fitted as silhouettes ([3f5b9e3](https://github.com/Esposter/Esposter/commit/3f5b9e3f8e86c11491506681d6af9e0f509947df))
* **genshin:** the login screen's flight and door, and genshin-ui for the game's interface ([b53f509](https://github.com/Esposter/Esposter/commit/b53f509c9dc04833338c71cd30206704d68f8bc5))
* **genshin:** the scene derivation's first tools, and the login's exports drawn through our own scene ([36d90ed](https://github.com/Esposter/Esposter/commit/36d90ed97a21285bb99411c6ff2c50ea65026c69))

# [3.7.0](https://github.com/Esposter/Esposter/compare/v3.6.0...v3.7.0) (2026-09-29)

**Note:** Version bump only for package genshin-engine

# [3.6.0](https://github.com/Esposter/Esposter/compare/v3.5.1...v3.6.0) (2026-09-29)

### Bug Fixes

* **genshin-engine:** lift the sky test's fixture to module scope, and sort its targets' imports ([185d5e9](https://github.com/Esposter/Esposter/commit/185d5e9bbcc4e228f7a845ad33a7d732981ee8d7))
* **genshin-engine:** name the terrain's boolean callbacks check*, type the streamer test's mocks, and pick the terrain material's options ([bad8680](https://github.com/Esposter/Esposter/commit/bad86806e2829290fc62d8e111f3c29d1051a89a))
* **genshin-engine:** terrain indices widen to 32 bits once a tile's vertices outgrow sixteen ([513c9b0](https://github.com/Esposter/Esposter/commit/513c9b0e1f7a20d6e8c75b1b1035c116987d2c56))
* **genshin-engine:** the height fog takes the level integral for any ray that climbs through no falloff ([ab31e91](https://github.com/Esposter/Esposter/commit/ab31e914f99531236a67065f96de76e9d00c55f4))
* **genshin-engine:** the origin shift reports none when it rounds to none ([232e9a5](https://github.com/Esposter/Esposter/commit/232e9a51b9f193c88a8cc07bacad43973322f742))
* **genshin-engine:** the tile cache keeps drawn ancestors and frees late arrivals the view moved on from ([d1ecee3](https://github.com/Esposter/Esposter/commit/d1ecee3726e27d517fc2e7b968fa1c88858802cd))
* main goes green — four failing tests and one size snapshot ([8d26d11](https://github.com/Esposter/Esposter/commit/8d26d119f9eb237bb926b402cba4dd139ee623a0))
* repair main's lint and coverage reds from the Genshin parity loop ([7f95d3b](https://github.com/Esposter/Esposter/commit/7f95d3baec5218d97b9f98f17f4c6c48cc4d8edd))
* repair main's lint, constant scope and duplicate prose reds ([e8c980a](https://github.com/Esposter/Esposter/commit/e8c980a9e5867d2b0cb66c6ad3b2c19ed389d3bf))
* **web:** keep the terrain worker's message event whole, and sort the water's uniforms ([65eeb39](https://github.com/Esposter/Esposter/commit/65eeb39044981d89c15ec23e9038b0369dbb2be6))

### Features

* **genshin-engine:** a published engine package, and Windrise as the console's world ([fcb70cd](https://github.com/Esposter/Esposter/commit/fcb70cd27592474305a86a0de6dc8b4ecad0c531))
* **genshin-engine:** cascaded shadows, god rays, height fog, a grade and TRAA, and ship the rendering style ([3f625f4](https://github.com/Esposter/Esposter/commit/3f625f4b4d45ec568d2a72b68c6958490d3822bd))
* **genshin-engine:** one wind field and GPU grass in two rings, and ship the vegetation ([ae49966](https://github.com/Esposter/Esposter/commit/ae499660529c6f415746e7c035b4d3a6a8e74122))
* **genshin-engine:** still water graded by depth, with foam, glints, caustics and an underwater fog, and ship it ([c8b64d3](https://github.com/Esposter/Esposter/commit/c8b64d3fef9420887ef0198773160f8441c72117))
* **genshin-engine:** stream the ground on a CDLOD quadtree with a floating origin, and ship the terrain ([e003511](https://github.com/Esposter/Esposter/commit/e0035112efca5daeb7c6ee0a2616b42da8636b04))
* **genshin-engine:** the game's day under a painted sky, and ship sky and time ([6cbc939](https://github.com/Esposter/Esposter/commit/6cbc9395a5bef7fe8f238c2613853687c813f07f))
* **web:** the world map's catalogue and region data loaded by reach, and ship the world map ([a883b28](https://github.com/Esposter/Esposter/commit/a883b28c471e56f990fd8dd17e39d1ab8be5dfb1))
