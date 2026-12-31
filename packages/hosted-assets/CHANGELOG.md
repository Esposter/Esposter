# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

# [4.27.0](https://github.com/Esposter/Esposter/compare/v4.26.0...v4.27.0) (2026-12-31)

**Note:** Version bump only for package hosted-assets

# [4.26.0](https://github.com/Esposter/Esposter/compare/v4.25.0...v4.26.0) (2026-12-27)

**Note:** Version bump only for package hosted-assets

# [4.25.0](https://github.com/Esposter/Esposter/compare/v4.24.2...v4.25.0) (2026-12-26)

**Note:** Version bump only for package hosted-assets

## [4.24.2](https://github.com/Esposter/Esposter/compare/v4.24.1...v4.24.2) (2026-12-19)

**Note:** Version bump only for package hosted-assets

## [4.24.1](https://github.com/Esposter/Esposter/compare/v4.24.0...v4.24.1) (2026-12-17)

**Note:** Version bump only for package hosted-assets

# [4.24.0](https://github.com/Esposter/Esposter/compare/v4.23.0...v4.24.0) (2026-12-16)

**Note:** Version bump only for package hosted-assets

# [4.23.0](https://github.com/Esposter/Esposter/compare/v4.22.0...v4.23.0) (2026-12-14)

### Bug Fixes

* **hosted-assets:** a download with a storage failure and a connection failure reports storage, since the storage one is the failure the page explains ([73c2392](https://github.com/Esposter/Esposter/commit/73c2392ef598e3cba5e05771585f856e113b7948))
* **hosted-assets:** a failed download's error says what a file failed with, not only which files ([f2879f9](https://github.com/Esposter/Esposter/commit/f2879f9f71eaefa4a03f2d76b20910db118023f0))
* **hosted-assets:** a file the browser's storage refuses to keep fails the preload as a storage failure, and the studio says so and that a retry keeps what is downloaded ([f53b02a](https://github.com/Esposter/Esposter/commit/f53b02a21a79a9e785a4b180511b1fc1bc719790))
* **hosted-assets:** a model download reads the cache back against the lock, so a file the browser does not keep fails the download with how many are missing ([fdf2c65](https://github.com/Esposter/Esposter/commit/fdf2c65a17cb321ac5e6c3cf8d0d78f1f1a141bc))
* **hosted-assets:** a page opened on its lock evicts the stale entries before it reads its room, so an earlier model no longer blocks Download ([645a77a](https://github.com/Esposter/Esposter/commit/645a77a4ef39964ad1058553a3279075b80c041c))
* **hosted-assets:** the preload test drops an import nothing reads and counts its retry call with toHaveBeenCalledTimes ([dc0a562](https://github.com/Esposter/Esposter/commit/dc0a5623f0c8b5193d520ef0973aa31d0ead9e1e))

### Features

* **hosted-assets:** a .gz object is served as application/gzip, so a gzipped file can be a hosted object ([9a7f946](https://github.com/Esposter/Esposter/commit/9a7f9464954177fc6daaaa525421cbf681efd41f))
* **image-studio:** the LoRA slot list is written from the build's denoiser graph, and hosted assets serve .bin and .onnx files ([d1429dc](https://github.com/Esposter/Esposter/commit/d1429dc026fd27cce696f2925746669228b5299b))

# [4.22.0](https://github.com/Esposter/Esposter/compare/v4.21.0...v4.22.0) (2026-12-05)

**Note:** Version bump only for package hosted-assets

# [4.21.0](https://github.com/Esposter/Esposter/compare/v4.20.0...v4.21.0) (2026-12-03)

**Note:** Version bump only for package hosted-assets

# [4.20.0](https://github.com/Esposter/Esposter/compare/v4.19.0...v4.20.0) (2026-12-02)

### Bug Fixes

* **db-mock,hosted-assets,scripts:** the lint findings in three packages' sources and one matcher, from 6c61ef8760, 002616931f, 21efba7bb9 and 269834abb1 ([277fd7c](https://github.com/Esposter/Esposter/commit/277fd7cc0026e356a3d77700fa4af450fff9988d))
* **hosted-assets:** a joined store is cancelled by its own signal only ([279816e](https://github.com/Esposter/Esposter/commit/279816efdf6e460f193c3501e5a88387829844f9))
* **hosted-assets:** an older preload cannot reset the status a newer one owns ([974c5d3](https://github.com/Esposter/Esposter/commit/974c5d31d413402ff8e1bbedbed4d82b77f61a1c))
* **hosted-assets:** the keys renderer and the new-package template emit the directive policy's kind prefix, so the tests that pin them match the committed output ([b18d2a2](https://github.com/Esposter/Esposter/commit/b18d2a2148fe00e33f4db653de80b0af02479e91))
* **web,packages:** the sort and padding lint findings in a test file ([51c409f](https://github.com/Esposter/Esposter/commit/51c409f8635236d3a800ab274bd9a6783ff76553))

### Features

* **hosted-assets:** a preload takes an abort signal, so a cancelled download stops fetching and keeps what it finished ([2658f4f](https://github.com/Esposter/Esposter/commit/2658f4f020d38aa191713e64174da93fa427fe7f))
* **lint:** sequential-loops/no-await-in-loop replaces the stock rule and reads a carried binding, a guarded exit and a retry try, so the directives for loops whose text shows their dependency are gone ([3a2f94f](https://github.com/Esposter/Esposter/commit/3a2f94f4eef8ecc4917239daf0f6b7259f1bb93b))
* **scripts:** the image studio's wasm parts are a hosted files product, its lock committed ([7d6de1e](https://github.com/Esposter/Esposter/commit/7d6de1e79c1df244c5a59087acedc4993eff37e9))

# [4.19.0](https://github.com/Esposter/Esposter/compare/v4.18.0...v4.19.0) (2026-11-27)

**Note:** Version bump only for package hosted-assets

# [4.18.0](https://github.com/Esposter/Esposter/compare/v4.17.0...v4.18.0) (2026-11-27)

**Note:** Version bump only for package hosted-assets

# [4.17.0](https://github.com/Esposter/Esposter/compare/v4.16.0...v4.17.0) (2026-11-25)

### Bug Fixes

* **genshin:** the login's recordings are read through the hosted cache, so the preload holds each one without fetching it again ([3fed6b3](https://github.com/Esposter/Esposter/commit/3fed6b39452c8849b7879515b1a717d5ef4bc221))
* **hosted-assets:** a generated key line over the formatter's width breaks after its colon, so the install's keys pass the formatter unchanged ([75f1990](https://github.com/Esposter/Esposter/commit/75f199036adf8dc5d7dbbb4ae844d0087b9b7fbd))
* **hosted-assets:** a held set is ready before its stale entries are evicted, and an eviction that fails is logged rather than failing the set ([d392fcc](https://github.com/Esposter/Esposter/commit/d392fcc5499c8eb9a25d891a3bcf8590e8c60d7c))
* **hosted-assets:** a lock entry keeps its extension and not its content type, so the two cannot disagree ([48eac72](https://github.com/Esposter/Esposter/commit/48eac72756abaf9d6754e70a85a6083ade31223a))
* **hosted-assets:** an empty key constant is written on one line, so the install's keys pass the formatter unchanged ([7d4ee14](https://github.com/Esposter/Esposter/commit/7d4ee14bb10d5957a14a2c9cf853d56804482bc5))
* **hosted-assets:** the keys mirror's directive is split across two lines, so each line fits the print width ([3bd9674](https://github.com/Esposter/Esposter/commit/3bd9674d97361f1c88f68d31d272a3bfd01d83cd))
* **hosted-assets:** the rewrapped comments state each sentence whole, and the directive reasons stay on their lines ([a25450e](https://github.com/Esposter/Esposter/commit/a25450ecacea7c70a4feef1bded9359acab06c9f))
* **hosted-assets:** the store answers a url the cache holds, so a read the preload overlaps is not fetched again ([1f8485c](https://github.com/Esposter/Esposter/commit/1f8485c53d0f8c92758a09f1a12512bc1fcc10a0))

### Features

* **dungeons:** the textures, sounds, fonts and tilemaps load from their hosted urls through the key map, and the Preloader downloads each object before the game starts ([178c16f](https://github.com/Esposter/Esposter/commit/178c16f21e8cd544a49db152481830a231bfe167))
* **genshin-world:** the download starts on the title's click, and the launch bar shows its line while bytes arrive ([e3dadb7](https://github.com/Esposter/Esposter/commit/e3dadb7f9fc5bc8cadcd48c48f83520a86fabcf6))
* **genshin:** the login's recordings are a scope of the game data lock, published from a working folder, and a records product stores its binary files as their extension's table names ([3bbdf10](https://github.com/Esposter/Esposter/commit/3bbdf104c884603b4048189f4452afca628381c0))
* **hosted-assets:** a product's lock is one schema, and an object entry without its sha256 is refused ([68168c7](https://github.com/Esposter/Esposter/commit/68168c7467e1f8728c5012c508662c4491d66bbc))
* **hosted-assets:** a product's preload is one headless call and one composable, and the Genshin opening uses them ([d7ebc73](https://github.com/Esposter/Esposter/commit/d7ebc73f1ff39f2cc110e21ec66022ef1e4eed94))
* **hosted-assets:** a successful preload evicts the stale entries of its own scope, and a failed one evicts none ([33d0a74](https://github.com/Esposter/Esposter/commit/33d0a741d3ac08a39042e57c3738983380957c27))
* **hosted-assets:** an object's url is its origin, its scope, its sha256 and its extension ([77f095a](https://github.com/Esposter/Esposter/commit/77f095aa5390a4110edfcbd482b0b423b8fafaf0))
* **hosted-assets:** the test setup answers a hosted object from the mirror, under the hosted base and by its extension's content type ([18d782f](https://github.com/Esposter/Esposter/commit/18d782f479833e275471c7eda114a593705f1434))
