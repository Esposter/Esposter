# The world package build

Read when the world package's build is in question.

- **The world package is published and builds through `getTsdownConfigurationVue()`**, with no element list: its templates compile as ordinary Vue components. It imports Vue's and VueUse's names like every package. Its terrain worker is its own entry (`genshin-world/terrainTileWorker`), which the app bundles with `?worker`, and everything on the worker's path imports the engine through `genshin-engine/terrainWorker`, never its barrel, since a worker loading the barrel loads the whole renderer before its first tile; `terrainTile.worker.test.ts` scans the worker's graph and fails on any package past three.
