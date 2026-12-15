# Engine architecture

The Genshin program is long: terrain, water, vegetation, every region, then a character and its play. A world built as one scene component would couple its terrain to its camera and its sky to its grass, and be rewritten by the third region. So the engine is divided into modules, each with one job, a typed interface and its own tests, and the modules meet only through those interfaces (`packages/genshin-engine/src/`).

## How it is divided

- **The engine is a published package; the app only mounts it.** `genshin-engine`, public on npm like `keyframe-store` and `vue-phaserjs` (`packages/genshin-engine/package.json`, `packages/keyframe-store/package.json`, `packages/vue-phaserjs/package.json`), holds the engine as plain TypeScript and TSL node graphs, free of Vue, of stores and of any DOM past a canvas (`packages/genshin-engine/src/`). It is tested without a DOM (`packages/genshin-engine/vitest.config.ts`, `packages/configuration/src/services/getVitestConfiguration.ts`), and nothing in the app reaches past a module's interface.
- **The game's world is a second package over the engine.** `genshin-world`, published beside it (`packages/genshin-world/package.json`), holds what is Genshin's rather than any engine's: the catalogue of regions and areas, each region's data, the scenes and screens, and the Vue components and composables that create the engine's modules for them. The engine knows no place by name (`packages/genshin-engine/src/`). The world's session owns its canvas, which its screen only mounts (`packages/genshin-world/src/components/World/Session/Index.vue`, `packages/genshin-world/src/components/World/Screen/Index.vue`); the app keeps its stores and hands the world only what a bundler or a server decides: the terrain worker, where region data is served, and whether the tuning panel shows (`packages/genshin-world/src/models/world/WorldScreenProps.ts`). Its peers besides the engine's and the framework's are `@esposter/shared`, `hosted-assets` and `zod`. `@esposter/shared` is the one whose copy must be the app's, because `getSynchronizedFunction` queues each call in shared's module-level set that `waitForSynchronizedFunctions` drains, so the world's calls must land in the app's one copy of shared; `genshin-interface` and `genshin-text` are dependencies, since they hold no state the app shares.
- **A Node script reads the world without three.js.** `genshin-world/definitions` loads no three.js: every module it reaches takes the engine's helpers and enums from `genshin-engine/pure`, the entry of the engine's helpers with no three.js in their graph (`packages/genshin-engine/src/pure.ts`), and `scripts/src/workspace/genshin/definitionsThreeFree.test.ts` walks its runtime imports to hold that. The ground's height is `genshin-world/worldHeight` instead (`packages/genshin-world/src/worldHeight.ts`), since its terrain generators run three's math in the terrain worker, and the scripts that read it load three anyway.
- **One module, one job.** Each is a folder of the engine's source (`packages/genshin-engine/src/`):

  | Module       | Its job                                                                                                                                             |
  | :----------- | :-------------------------------------------------------------------------------------------------------------------------------------------------- |
  | `renderer`   | builds `WebGPURenderer` and owns the quality tier                                                                                                   |
  | `clock`      | the game's day, advanced by each frame's seconds                                                                                                    |
  | `world`      | the floating origin's shift, and how far the camera stands from an area's outline                                                                   |
  | `simulation` | fixed steps from an accumulator, at most five a frame, so a motion is the same at any rate                                                          |
  | `input`      | the keys, mouse buttons, the locked pointer, a gamepad and the touch controls, read once a frame into one move, look and the actions the game binds |
  | `camera`     | the follow camera behind a body, pulled in by what stands between, and the free camera's flight, held above the ground                              |
  | `collision`  | what a moving thing meets: the ground under it, the water's surface, and the landmarks' meshes a capsule is pushed out of and a sphere cast against |
  | `locomotion` | the character's body through the game's movement states, and the stamina they spend                                                                 |
  | `character`  | an MMD model read from its PMX file, and drawn as one skinned mesh in the game's character shader                                                   |
  | `streaming`  | which tiles are wanted, asked for coarsest first, and a cache that frees the least wanted                                                           |
  | `terrain`    | height tiles, the CDLOD selection and mesh, and the ground material                                                                                 |
  | `atmosphere` | the sky, its clouds and the light state they produce                                                                                                |
  | `wind`       | the shared wind field                                                                                                                               |
  | `materials`  | the toon ramp every environment material reads                                                                                                      |
  | `nodes`      | every TSL node graph: the toon, stone, leaf and water materials, the sky, the rim, the wind                                                         |
  | `post`       | what follows the scene: outlines, occlusion, god rays, fog, the sight, bloom, grade, anti-aliasing                                                  |
  | `vegetation` | grass generated round the camera, and the ground capture it stands on                                                                               |
  | `water`      | still water's uniforms, and the fog under its surface                                                                                               |
  | `kits`       | the parametric generators a region's kits are built from: trees, the statue, architecture                                                           |
  | `audio`      | the music's player, its synthesizer and sampler, and the sound effects' buffers                                                                     |
  | `noise`      | simplex noise, the one source of procedural detail                                                                                                  |
  | `random`     | a seeded random source, so a generator runs the same everywhere                                                                                     |

  A module is added by the proposal that first needs it, never ahead of it as an empty folder: `input`, `simulation`, `camera` and `collision` with the [free camera](../free-camera/design.md), `locomotion` with the [character controller](../character-controller/design.md) (`packages/genshin-engine/src/input`, `packages/genshin-engine/src/simulation`, `packages/genshin-engine/src/camera`, `packages/genshin-engine/src/collision`, `packages/genshin-engine/src/locomotion`), and per-instance culling with [trees and scatter](../../../changes/genshin-trees-and-scatter/design.md).

- **State flows one way.** Modules expose read-only state and commands. The light state and the wind are uniforms that materials read, so the hour and the wind move the whole world by writing a few values (`packages/genshin-engine/src/atmosphere/createSkyUniforms.ts`, `packages/genshin-engine/src/wind/createWindUniforms.ts`). Region data flows from the world package into the terrain worker, the vegetation and the kits (`packages/genshin-world/src/workers/terrainTile.worker.ts`, `packages/genshin-world/src/components/World/Grass/Index.vue`, `packages/genshin-world/src/services/world/BuildingKitPartsMap.ts`). No module imports a sibling's internals, and a dependency that points back up the frame's order is a design error.
- **Every generator is pure and seeded.** Tile heights, grass and kit geometry are pure functions of region data, a tile key and a seed, returning typed arrays (`packages/genshin-engine/src/terrain/computeTerrainTile.ts`, `packages/genshin-engine/src/vegetation/createGrassCell.ts`, `packages/genshin-engine/src/kits/tree/computeLeafCards.ts`). They run the same in a worker, a test or a bench, and the same spot always generates the same world. The ones the terrain worker runs are also the engine's second entry, `genshin-engine/terrainWorker` (`packages/genshin-engine/package.json`, `packages/genshin-engine/src/terrainWorker.ts`), so a worker loads them and three's math without the renderer the package's own entry reaches.

## How a frame runs

```mermaid
flowchart TD
  CLK["clock: the day advanced by the frame's seconds"] --> ATM["atmosphere: sky state, written into the light uniforms"]
  CAM["The camera's position"] --> ORG{"world: far from the origin?"}
  ORG -->|yes| SHIFT["Shift the world group back round the origin"]
  ORG -->|no| SEL
  SHIFT --> SEL["terrain: the CDLOD tiles wanted, at what detail"]
  SEL --> DRW["terrain: the cached tiles drawn, an ancestor in place of one still missing"]
  SEL --> STR["streaming: missing tiles asked for, coarsest first"]
  STR --> WK["worker: heights and colours as transferable buffers"]
  WK -->|a later frame| CACHE["streaming: the cache, least wanted freed"]
  CACHE --> DRW
  DRW --> RND["renderer: the scene pass"]
  ATM --> RND
  RND --> PST["post: outlines, occlusion, god rays, fog, the sight, bloom, grade, anti-aliasing"]
```

The stages are the modules' own (`packages/genshin-engine/src/clock`, `packages/genshin-engine/src/world`, `packages/genshin-engine/src/streaming/createTileStreamer.ts`, `packages/genshin-engine/src/renderer/createGenshinRenderer.ts`). Nothing reads state that a later stage of the same frame writes: the light is written before the scene draws (`packages/genshin-engine/src/atmosphere/createSkyUniforms.ts`), and only a tile already in the cache is drawn, its nearest cached ancestor standing in for one still asked for until it arrives in a later frame (`packages/genshin-engine/src/streaming/createTileStreamer.ts`).

## It runs in the reader's browser, so it is minimal first

Every module is judged by what it costs a mid-range laptop's integrated GPU and a phone:

- a frame allocates nothing
- draws are tens, never thousands, through instancing and batching
- generation happens off the main thread
- the engine's code and each region's data load only when needed
- a quality tier lowers cost before the frame budget is missed, and never removes the style

The generators and per-frame selections the engine's bench files cover (`packages/genshin-engine/src`) are benched under the `bench` skill at two or more named cases each; the terrain shape height varies its hill count (`packages/genshin-engine/src/terrain/createTerrainShapeHeight.bench.ts`). `createGrassCell` (`packages/genshin-engine/src/vegetation/createGrassCell.ts`) is a TSL node graph whose cost is paid on the GPU, so a CPU bench does not measure it. The CPU paths with no bench are the piece loop behind `createWorldHeight` (`packages/genshin-world/src/services/world/createTerrainPiecesHeight.ts`, which samples each piece filed in the point's cell) and `computeScatterPoints` (`packages/genshin-engine/src/vegetation/computeScatterPoints.ts`), which runs once per finest tile. A module whose bench grows with the continent is redesigned, not tuned.

## The world screen is composition

The world screen loads the names and the game's tables the save is read by and the rules run on, and the ground, the catalogue and the animals the first frame draws, each from the [hosted game data](../hosted-game-data/design.md) (`packages/genshin-world/src/components/World/Screen/Index.vue`), then opens the world session, which composes the systems and their records, and defines a few functions of its own such as `getGroundHeight` (`packages/genshin-world/src/components/World/Session/Index.vue`). The session composes the ground every reader stands on once (`getGroundHeight`, [region buildings](../region-buildings/design.md)) and passes it and each record to what reads them (`packages/genshin-world/src/components/World/Session/Index.vue`). Each system of the world (the save and the bag, the pick ups, the quests, the talks and residents, the Archive, the party and its combat, the landmarks and the jump, the achievements) is one composable in `packages/genshin-world/src/composables/`, taking its dependencies as arguments and returning what the template or another system reads. A system reacts to another's doing through one typed event map, `WorldEventMap` (`packages/genshin-world/src/models/world/WorldEventMap.ts`), emitted on one `WorldEvents` the session creates (`packages/genshin-world/src/services/world/createWorldEvents.ts`):

```mermaid
flowchart LR
  Pick[useWorldPickupsStore] -->|questEvent| Quests[useWorldQuestsStore]
  Pick -->|pickUpMora| Combat[world/combat store]
  Combat -->|defeatEnemy| Archive[useWorldArchiveStore]
  Combat -->|questEvent| Quests
  Session[useWorldSessionStore] -->|bagChange| Archive
  Quests -->|achievementEvents| Achievements[useWorldAchievementsStore]
  Quests -->|parentQuestFinish| Archive
  Map[useWorldMapStore] -->|questEvent| Quests
```

The edges are emitted by `packages/genshin-world/src/store/gathering/pickups.ts`, `packages/genshin-world/src/store/encounters/combat.ts`, `packages/genshin-world/src/store/world/map.ts` and `packages/genshin-world/src/store/progression/quests.ts`. The Session's edge is the bag change that `setInventory` in `packages/genshin-world/src/store/session/session.ts` emits. `packages/genshin-world/src/composables/world/session/useWorldTalks.ts` raises the talk-to quest event as a talk ends, an edge the diagram leaves out.

## Key files

| File                                                            | Role                                                                                                             |
| :-------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------- |
| `packages/genshin-engine/package.json`                          | The package's entry: its export map names the barrel the build writes, which the world imports every module from |
| `packages/genshin-engine/src/pure.ts`                           | The engine's three-free entry: the helpers and enums a world's Node-readable modules take from it                |
| `packages/genshin-engine/src/terrainWorker.ts`                  | The terrain worker's entry: the generators it runs and the typed read they share, alone                          |
| `packages/genshin-engine/src/renderer/createGenshinRenderer.ts` | The renderer every scene draws through                                                                           |
| `packages/genshin-engine/src/streaming/createTileStreamer.ts`   | The tile streamer, run the same over a worker pool or a test                                                     |
| `packages/genshin-world/src/workers/terrainTile.worker.ts`      | The worker the ground's tiles are generated in                                                                   |
| `packages/genshin-world/src/components/World/Screen/Index.vue`  | The world's screen the app mounts, loading the tables it reads                                                   |
| `packages/genshin-world/src/components/World/Session/Index.vue` | The world's session, owning its own canvas and mounting the HUD and every screen over it                         |

## Open

The open checks for the quality tier and the lazy loading are recorded with their requirements in [the spec](spec.md).
