# The world package build

Read when the world package's build is in question.

- **The world package is published and builds through `getTsdownConfigurationVue()`**, with no element list: its templates compile as ordinary Vue components. It imports Vue's and VueUse's names like every package. Each of its workers is an entry of its own (`genshin-world/regionRecordWorker`, `genshin-world/terrainTileWorker`), which the app bundles with `?worker`, and everything on a worker's path imports the engine through `genshin-engine/worker`, never its barrel, since a worker loading the barrel loads the whole renderer before its first answer; `regionRecord.worker.test.ts` and `terrainTile.worker.test.ts` each scan their worker's graph and fail on any package past the ones it names.
