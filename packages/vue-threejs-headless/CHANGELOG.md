# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

# [4.27.0](https://github.com/Esposter/Esposter/compare/v4.26.0...v4.27.0) (2026-12-31)

**Note:** Version bump only for package vue-threejs-headless

# [4.26.0](https://github.com/Esposter/Esposter/compare/v4.25.0...v4.26.0) (2026-12-27)

**Note:** Version bump only for package vue-threejs-headless

# [4.25.0](https://github.com/Esposter/Esposter/compare/v4.24.2...v4.25.0) (2026-12-26)

### Bug Fixes

* **vue-threejs-headless:** ignore queued frames and resizes after canvas teardown ([03a4b9a](https://github.com/Esposter/Esposter/commit/03a4b9a6dab1640c01ae9a20cb2ce6a5d12630c7))
* **vue-threejs-headless:** notify frame readers only after a successful draw ([b1dbd73](https://github.com/Esposter/Esposter/commit/b1dbd7393b73bbfa967ea787facb146f7fff5086))

## [4.24.2](https://github.com/Esposter/Esposter/compare/v4.24.1...v4.24.2) (2026-12-19)

**Note:** Version bump only for package vue-threejs-headless

## [4.24.1](https://github.com/Esposter/Esposter/compare/v4.24.0...v4.24.1) (2026-12-17)

**Note:** Version bump only for package vue-threejs-headless

# [4.24.0](https://github.com/Esposter/Esposter/compare/v4.23.0...v4.24.0) (2026-12-16)

**Note:** Version bump only for package vue-threejs-headless

# [4.23.0](https://github.com/Esposter/Esposter/compare/v4.22.0...v4.23.0) (2026-12-14)

### Bug Fixes

* **genshin-interface, vue-threejs-headless, renovate:** the server suites hold their constants in their describe, the Renovate pin's @TODO carries its link, and the scene-components tasks cite the package path ([f044c0e](https://github.com/Esposter/Esposter/commit/f044c0eccd072adcb4ef22b693acc69beed1f905))
* **genshin-world, vue-threejs-headless, genshin-interface:** the scene roots declare their slot in macro order, and the Vapor browser tests and the terrain receiver type the renderer they are given ([3125692](https://github.com/Esposter/Esposter/commit/31256921f18cf073e15c01a970fd194657df70e6))
* **genshin-world:** a canvas with no area is not ready, and its frames run nothing ([3b26afb](https://github.com/Esposter/Esposter/commit/3b26afb3c68cb7fc81ef40897994aaf985a6b103))
* **genshin-world:** browser tests size their scene canvases, and a handler is called rather than named ([48a50ac](https://github.com/Esposter/Esposter/commit/48a50ac942d6c6220d4c3e8e2aec84b182a167d1))
* **genshin-world:** the scene model and canvas lint errors are rewrapped and bound, behaviour unchanged ([9fe485d](https://github.com/Esposter/Esposter/commit/9fe485d0628f3bfba60de30f0c349daed3ca0995))
* keep the server renderer the compiled components import ([304e654](https://github.com/Esposter/Esposter/commit/304e654298a053ed1737231eafc24b4b3cd3139d))
* **vue-threejs-headless:** a box that unmounts gives its mesh back the geometry it displaced ([da443c8](https://github.com/Esposter/Esposter/commit/da443c8fb624592b65db075ec86591c96420d6f3))
* **vue-threejs-headless:** a box with no area is reported once, after layout ([12a3f6a](https://github.com/Esposter/Esposter/commit/12a3f6a714c09d3544e03b9a2dc9f4acf687795e))
* **vue-threejs-headless:** a camera's lens is live, and a lookAt's rotation is not applied ([ec1e7de](https://github.com/Esposter/Esposter/commit/ec1e7de84bcd150b7838e95a97bd8475a5a5614e))
* **vue-threejs-headless:** a canvas that lost its area gives its first visible frame no delta ([18ea707](https://github.com/Esposter/Esposter/commit/18ea707e3b6689198ca78fa4fa0fb34c97c11d99))
* **vue-threejs-headless:** a canvas with no factory draws multisampled with ACES Filmic and an opaque clear, as the TresJS canvas did ([d8e1a9c](https://github.com/Esposter/Esposter/commit/d8e1a9cd57f6fd3159404299165ef387aa4d188a))
* **vue-threejs-headless:** a changed pixel ratio range is followed, and the canvas's wrapper is named ([d1fe492](https://github.com/Esposter/Esposter/commit/d1fe49256b502b2c6f1d1416df9636b3510049e7))
* **vue-threejs-headless:** a collapsed canvas keeps its cameras aspect ([106c8ae](https://github.com/Esposter/Esposter/commit/106c8aef5876b211bd5843d42e1bd64ffa4e07ef))
* **vue-threejs-headless:** a draw registered twice is removed by its own piece ([bfd507b](https://github.com/Esposter/Esposter/commit/bfd507b85dffde928feab5f5da9bd0d21eeadfae))
* **vue-threejs-headless:** a frame skips a callback an earlier callback removed this frame ([11fe67b](https://github.com/Esposter/Esposter/commit/11fe67bcead460160e81867eec065e8667302b76))
* **vue-threejs-headless:** a material piece leaves the material its parent handed in after it mounted ([656f9f7](https://github.com/Esposter/Esposter/commit/656f9f7754d999086639828793c5011dc7fb385a))
* **vue-threejs-headless:** a piece writes only the field that changed, follows a late object, and disposes what it made ([33f917b](https://github.com/Esposter/Esposter/commit/33f917b139b74d3a2745c8139a183386b6b54810))
* **vue-threejs-headless:** a piece's resources are disposed through one path, and a light's shadow with it ([d225de6](https://github.com/Esposter/Esposter/commit/d225de6e785dd02efdf5bf61c2911503e931f3fa))
* **vue-threejs-headless:** a replaced draw is restored in any teardown order ([1f2c8aa](https://github.com/Esposter/Esposter/commit/1f2c8aaf8ea5975565a05cdac618ca39e0f3df83))
* **vue-threejs-headless:** a transform piece with no visible prop is drawn ([fdbab86](https://github.com/Esposter/Esposter/commit/fdbab86cad3cc388f5dbcb59882c3fca191b54d6))
* **vue-threejs-headless:** a withdrawn mesh geometry or material falls back to the mesh's own ([afc3b80](https://github.com/Esposter/Esposter/commit/afc3b80e32264ecd097b8e5114177df1170e5cd9))
* **vue-threejs-headless:** an absent isVisible leaves the object's visibility as made ([3974d36](https://github.com/Esposter/Esposter/commit/3974d366fae50accad05888904f0ba1abae427b1))
* **vue-threejs-headless:** the canvas layout is a scoped stylesheet ([60550b1](https://github.com/Esposter/Esposter/commit/60550b14b65294a12235b2f0a2c415521fd02340))
* **vue-threejs-headless:** the canvas's onError option is listed before onReady, as the object's keys are sorted ([a8d1046](https://github.com/Esposter/Esposter/commit/a8d1046ac799d535f2f2851f823634a6f37826b0))
* **vue-threejs-headless:** the canvas's two layout styles are inline under a runtime directive, not bound from script, since the package ships no stylesheet and the lint rule is documented where it is excused ([2cfe8b0](https://github.com/Esposter/Esposter/commit/2cfe8b00d480b28fe2a37ed6361601c36cedd4ed))
* **vue-threejs-headless:** the composable test hosts are *Fixture.vue, and their lint findings are fixed at their cause ([264880e](https://github.com/Esposter/Esposter/commit/264880e2ecc1bc4b1b9be7aafd237ca1babfc28a))
* **vue-threejs-headless:** the frame callback's comment capitalises its second line, as the package's other comments do ([6f290df](https://github.com/Esposter/Esposter/commit/6f290dfa82f9b9a33fca1152b55ba7459fe89600))
* **vue-threejs-headless:** the lint findings are fixed at their cause ([cb0fd33](https://github.com/Esposter/Esposter/commit/cb0fd330aa5f980f10aab33dd3fe9b73fcbe8eba))
* **vue-threejs-headless:** the package keeps its stylesheets through sideEffects ([7ca3115](https://github.com/Esposter/Esposter/commit/7ca311509c29958e41fc6892089cadbe2a5fd3f7))
* **vue-threejs-headless:** the resize's own draw signals ready, so a paused canvas that gains area is ready ([9717c9d](https://github.com/Esposter/Esposter/commit/9717c9dbca9b33d9666923a803d6442ed8433b7f))
* **vue-threejs-headless:** the scene canvas is laid out inline again, so the package ships no stylesheet ([50c0af3](https://github.com/Esposter/Esposter/commit/50c0af35701bd9d592630a7b1306c5e639cf5869))
* **vue-threejs-headless:** the scene canvas lays itself out inline, so the package ships no stylesheet ([8d27dcc](https://github.com/Esposter/Esposter/commit/8d27dccce2240a811daa63245f572eb7a18e12e7))
* **vue-threejs-headless:** the scene canvas's options are listed in key order ([781e4e6](https://github.com/Esposter/Esposter/commit/781e4e66190a120447bdd6bdf472067b6d7cb3a8))
* **vue-threejs-headless:** the Vapor test hosts are *Fixture.vue, and their lint findings are fixed at their cause ([fdc3d32](https://github.com/Esposter/Esposter/commit/fdc3d32578d7ab7c2a3923d9bd13c974dd782ff9))

### Features

* **genshin-interface, vue-threejs-headless:** the root entry's node condition takes a server build, which plain Node renders and the Vapor client build hydrates ([5fec05d](https://github.com/Esposter/Esposter/commit/5fec05d7985338aa50e9881ce1209c2e814c003b))
* **vue-threejs-headless:** a canvas whose renderer fails to be made emits an error event as well as logging it, so the World's canvas can be ready on it ([eb0192d](https://github.com/Esposter/Esposter/commit/eb0192d686e2676f161a68be8ede0a2fcc316a0c))
* **vue-threejs-headless:** a frame callback takes a priority, lowest first as TresJS ran its loop, and a root provides a scene the canvas does not draw ([7c506a3](https://github.com/Esposter/Esposter/commit/7c506a3cb9ea87b3c9438b202dad28b5f13f8349))
* **vue-threejs-headless:** a headless scene package with the canvas, its loop and the attach-and-dispose composables ([2e3c3b2](https://github.com/Esposter/Esposter/commit/2e3c3b2219d2042bda4d9e65038de96d45b0e2cd))
* **vue-threejs-headless:** a mesh piece takes its shadow flags and user data ([8ebce08](https://github.com/Esposter/Esposter/commit/8ebce081adb713809284a108f9a5ae21656da31c))
* **vue-threejs-headless:** a scene group marks its object with the user data it is given ([f800b52](https://github.com/Esposter/Esposter/commit/f800b5262748848e042085873deb238d0feb0403))
* **vue-threejs-headless:** scene components, and the review fixes ([9158fd4](https://github.com/Esposter/Esposter/commit/9158fd46c17e67b0eb0827e524f8619eb7066040))
* **vue-threejs-headless:** SceneMesh draws the geometry and material it is handed ([4c00da7](https://github.com/Esposter/Esposter/commit/4c00da7a148bbfbb24e5d140a9f117ecfa9fc713))
* **vue-threejs-headless:** the canvas's wrapper fills its parent by default ([4222959](https://github.com/Esposter/Esposter/commit/42229593c0be4342bd4221f6bf308ce0e8d4d97a))
