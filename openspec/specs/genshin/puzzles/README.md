# Puzzles

The puzzles' places follow the [spawned places](../spawned-places/design.md) page, with the map's public points standing in for them as the Open list below records. This page is the built half of the [puzzles](../../../changes/archive/2026-11-18-genshin-puzzles/design.md) proposal: each puzzle mark the map gives is carried into its region's slice by its kind (`scripts/src/services/genshinAssets/puzzles/buildPuzzlePlaces.ts`), and an Elemental Monument is a small state machine that a strike or a reaction lights (`packages/genshin-world/src/models/puzzle/ElementalMonument.ts`, lit by `packages/genshin-world/src/services/puzzle/strikeElementalMonument.ts`). The Mondstadt Seelies are paired with their courts and led in the world (`packages/genshin-world/src/services/puzzle/pairSeelieCourts.ts`, led by `packages/genshin-world/src/services/puzzle/stepSeelie.ts`); each monument mark is placed in the world as a puzzle of its own, and a hit's element strikes it (`packages/genshin-world/src/store/world/puzzles.ts`). Each Mondstadt Shrine of Depths is offered beneath its point while the bag holds a key of its region, opens with that key and then holds its Luxurious chest (`packages/genshin-world/src/composables/world/session/useWorldShrines.ts`, `packages/genshin-world/src/services/puzzle/openShrineOfDepths.ts`, `packages/genshin-world/src/services/puzzle/computeShrineChestPlaces.ts`).

## How it works

```mermaid
flowchart TD
  P["The official map's points, read into the references folder"] --> K{"A puzzle label: monument, Seelie, shrine or time trial?"}
  K -->|"no"| SKIP["Not a puzzle: left alone"]
  K -->|"yes"| L{"On the ground layer, in a mapped region?"}
  L -->|"no"| LEFT["Left out, and counted in the report"]
  L -->|"yes"| T["Carried into the game's coordinates by the fit's transform, then into its region's axes"]
  T --> S["One slice per region, published to the puzzles dataset of the hosted game data"]
```

## The builder

`pnpm -C scripts genshin:assets puzzles` publishes one slice per region to the puzzles dataset of the [hosted game data](../hosted-game-data/design.md), in the shape the [chests](../chests/design.md) page describes. Its report lists each region's places and the ones it left out (`scripts/src/services/genshinAssets/commands/puzzlesCommand.ts`).

- **The five kinds are the map's labels.** An Elemental Monument is the monument label, a Seelie is the Seelie label with the two variants the map names beside it (Electro and Warming), a Seelie court is the Seelie Court label, a Shrine of Depths is each nation's and the borderland's shrine label, and a Time Trial Challenge is the challenge label. The map gives each nation's shrine a label of its own, so the kind is the one thing those labels share (`scripts/src/services/genshinAssets/puzzles/PuzzleKindLabelIdsMap.ts`).
- **The ground only and the mapped areas only.** As the chests are, a point on a layer under the ground or in an area no region is mapped to is counted and left out (`scripts/src/services/genshinAssets/puzzles/buildPuzzlePlaces.ts`).
- **Only places.** The map gives no element, no timing and no wiring for a mark, so none of those is published. The builder shares its placement with the chests' builder, the `placeMapPoints` primitive, so a kind of point is one label map away from a slice (`scripts/src/services/genshinAssets/points/placeMapPoints.ts`).

## The pages of this set

| Page                                                   | Holds                                                                     |
| :----------------------------------------------------- | :------------------------------------------------------------------------ |
| [Elemental monument](monument/design.md)               | the state machine an Elemental Monument is, lit by a strike or a reaction |
| [The Seelie](seelie/design.md)                         | a Seelie led along its route, settled at its court or sent back to rest   |
| [Time Trial Challenge](time-trial-challenge/design.md) | a timed challenge solved by striking its targets                          |

## Key files

| File                                                                      | Role                                                                    |
| :------------------------------------------------------------------------ | :---------------------------------------------------------------------- |
| `packages/genshin-world/src/models/puzzle/PuzzleKind.ts`                  | The five kinds the official map marks as puzzles                        |
| `packages/genshin-world/src/models/puzzle/PuzzlePlace.ts`                 | A placed puzzle mechanism: its id, kind and ground point                |
| `packages/genshin-world/src/services/puzzle/constants.ts`                 | The puzzles' timings and reaches, and the chest kinds they spawn        |
| `packages/genshin-world/src/services/puzzle/openShrineOfDepths.ts`        | A shrine opened by a key of its own region, and no other                |
| `packages/genshin-world/src/composables/world/session/useWorldShrines.ts` | The shut shrines offered beneath their points, and opened with a key    |
| `packages/genshin-world/src/services/puzzle/computeShrineChestPlaces.ts`  | The Luxurious chest an open shrine holds                                |
| `scripts/src/services/genshinAssets/puzzles/PuzzleKindLabelIdsMap.ts`     | Each kind's labels on the official map                                  |
| `scripts/src/services/genshinAssets/puzzles/buildPuzzlePlaces.ts`         | Builds each region's puzzle places from the points                      |
| `scripts/src/services/genshinAssets/points/placeMapPoints.ts`             | Carries a kind's labelled points into their regions, shared with chests |
| `scripts/src/services/genshinAssets/commands/puzzlesCommand.ts`           | `genshin:assets puzzles`                                                |

## Sources

- [Teyvat Interactive Map](https://act.hoyolab.com/ys/app/interactive-map/index.html), HoYoLAB: the official map. Its label tree and point list are the public data the builder reads as references.

## Open

- [ ] **The servers' puzzle mechanisms are not in the client's data** — no source yet: the servers' puzzle logic is not on disk; the extracted `lua/raw` folder holds `{data-root}/genshin-parity/extracted/lua/raw/scene3_dummy_points.json`, a table of positions keyed by id, whose puzzle-named keys are quest points ("Q11022Puzzle", line 9398), and "Build_Scripts_Scene_3_scene3_block115.dat" in that folder is not readable Lua, so decoding that block would settle it.
- [ ] **The map gives no element, timing or wiring for a mark** — no source yet: what the points' `ext_attrs` key 11 means for a mark is not settled; its values 71 to 73 are named Torch Puzzle, Large Rock Pile and Small Rock Pile in `{data-root}/genshin-parity/references/interactive-map/label-tree.json`.
- [ ] **Most Shrine of Depths keys are not carried** — no source yet for them: quests 21004, 21007, 21021 and 2008 give Liyue's and Inazuma's keys, which the [quests](../quests/design.md) page leaves for the PC's export; the other rewards that name a key (two investigations, a tutorial, an NPC and one reward no row owns), the keys of regions no quest names, and the statue, domain and Adventure Rank sources the dump does not link to a key are not carried either.
