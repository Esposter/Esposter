# Exploring

A Teleport Waypoint is a jump target, and every jump lands at the game's own arrival place, facing the turn the game gives there (`{data-root}/genshin-parity/text/BinOutput/Scene/Point/scene3_point.json`, point 1865's `tranPos` and `tranRot`). This page is how the waypoints come to be in the world's data: each ground waypoint on the official map paired with the scene's transport point it stands at, the arrival each of them carries, and the jump that reads them. The [map](../map/design.md) page owns the map's drawing and the fade a jump makes, and [spawned places](../spawned-places/design.md) owns the fit the pairs are matched through.

## How it works

```mermaid
flowchart TD
  OM["The official map's ground waypoints in the region's map area"] --> PAIR{"Paired with a transport point within the fit's bar?"}
  TP["The scene's transport points, each with its place and turn"] --> PAIR
  PAIR -->|"no"| NONE["No waypoint: the point is not listed"]
  PAIR -->|"yes"| ARR["Its own place and its arrival, each on a floor"]
  ARR --> DATA["The region's data: its Teleport Waypoints, rewritten by each fit"]
  DATA --> LOCKED["Locked: offered to F, which unlocks it"]
  LOCKED --> UNLOCKED["Unlocked: listed on the map, the minimap and the jump list, named by its area"]
  UNLOCKED -->|"chosen"| PANEL["The teleport panel on the map"]
  PANEL -->|"Teleport"| POSE["computeJumpPose: the arrival's place and turn"]
```

## The fit

The waypoints command writes every region's Teleport Waypoints and statues in one pass over `RegionId`, the closed set of the world's regions (`packages/genshin-world/src/models/shared/RegionId.ts`). Each region's row of `InteractiveMapRegionMap` names its area on the official map and the kind of statue the map's statue label marks there: the Statue of The Seven, or in Nod-Krai the Statue of the New Moon. The table is keyed by `RegionId`, so a region added to the set fails the typecheck until it has its row (`scripts/src/services/genshinAssets/points/InteractiveMapRegionMap.ts`).

- **Only ground waypoints pair.** A waypoint is a point the official map labels as a Teleport Waypoint on the ground layer, within the region's own map area. Waypoints on a floor under the ground are never listed (`scripts/src/services/genshinAssets/fit/toPairedLandmarks.ts`). Each one is matched to a transport point of the scene under the fitted similarity, within the fit's bar (`INTERACTIVE_MAP_FIT_BAR` in `scripts/src/services/genshinAssets/points/constants.ts`, used at `scripts/src/services/genshinAssets/fit/toPairedLandmarks.ts`), and a transport point no waypoint pairs with gives none.
- **A waypoint stands at one place and is landed at by another.** The game's point holds both: its own place (`pos`, `rot`), where the waypoint is, and its transport place (`tranPos`, `tranRot`), a few steps in front of it, where a jump lands. `toLandmarkPlace` carries each round the world's origin into the region's axes, as every other place is (`scripts/src/services/genshinAssets/shared/toLandmarkPlace.ts`), so the character lands beside the waypoint and never inside it.
- **Each place stands on a floor the world has.** A place's height is written as how far over our ground its floor is: the street, terrace or building the world draws at or under the game's own height there, and the ground where it draws none (`scripts/src/services/genshinAssets/shared/readFloorOffset.ts`). The game stands much of its land on rock models the world does not build yet, so a waypoint kept at the game's height would hang in the air or lie buried, tens of metres off across most regions. The floors are found by casting down through every region's buildings and lofts with the collider the character walks on, so when a region gains what its waypoints stand on, the next run of the command lifts them onto it.
- **Every kind is drawn.** A waypoint, a statue of either kind and a domain entrance are drawn as the model of the prefab the game stands at their scene point, which the landmark names by the point's gadget (`packages/genshin-world/src/components/World/LandmarkModels/Index.vue`), every landmark of a model an instance of one mesh. `World/Landmarks` builds the rest, a building, a tree, a rock and an offering, by a kit of its kind. A model's record is read with the first region that stands it, and a model id with no published record fails the typecheck (`packages/genshin-world/src/services/world/readRegionLandmarkModels.ts`).
- **Its id and its area.** A waypoint's id is its region, the word `waypoint` and the transport point's id, the same id its first-unlock reward would be keyed by (Mondstadt's waypoints, which `packages/genshin-world/src/data/regions/mondstadt.json` holds, carry ids such as `mondstadt-waypoint-1865`). Its area is the catalogue area whose outline is nearest its arrival, so a waypoint standing outside every outline still names one (`scripts/src/services/genshinAssets/fit/findAreaId.ts`).
- **One command writes it.** `pnpm -C scripts genshin:assets waypoints` writes each region's waypoints and Statues of the New Moon into its region file, replacing the ones an earlier run wrote and keeping the region's other landmarks, in every region of the two lists even one its fit matched no point in, and writes the region's jump landmarks into its landmarks file beside it (`packages/genshin-world/src/data/regions/<id>.landmarks.json`, by `scripts/src/services/genshinAssets/shared/writeRegionData.ts`). Its `--dry-run` counts them and writes nothing, and a region whose file would not change is not written (`scripts/src/services/genshinAssets/commands/waypointsCommand.ts` for the flag; `scripts/src/services/genshinAssets/fit/fitRegionWaypoints.ts`, for the replacement and the unchanged file).
- **Statues get their arrival from the same scene.** `fitRegionLandmarks` gives each Statue of The Seven the arrival of the transport point it stands at. A statue with no such point is an error rather than a statue a jump cannot reach (`scripts/src/services/genshinAssets/fit/fitRegionLandmarks.ts`).

## The jump

- **Four kinds jump.** `JUMP_LANDMARK_KINDS` holds the Statue of The Seven, the Statue of the New Moon, the Teleport Waypoint and the domain entrance (`packages/genshin-world/src/services/map/constants.ts`). A tree or a building is never a jump target.
- **A waypoint always has an arrival.** `WaypointLandmark` requires its `arrival` in its schema (`packages/genshin-world/src/models/world/WaypointLandmark.ts`), and a Statue of the New Moon requires it likewise (`packages/genshin-world/src/models/world/StatueOfTheNewMoonLandmark.ts`). Every landmark's base allows one, and `computeJumpPose` treats a jump to a landmark without one as an error, since there is nowhere to land (`packages/genshin-world/src/services/map/computeJumpPose.ts`).
- **The landing is the arrival.** `computeJumpPose` puts the character at the arrival's place, at its height offset and facing its rotation (`packages/genshin-world/src/services/map/computeJumpPose.ts`).
- **Only unlocked landmarks are offered.** `useWorldMapStore` gives the jump list and a revive the unlocked jump landmarks alone, and the map and the minimap mark the locked ones they show as locked, whether they are statues, waypoints or domain entrances (`packages/genshin-world/src/store/world/map.ts`). A locked one is offered to F under its own title, a Teleport Waypoint's "Teleport Waypoint" and a statue's "Statue of The Seven" (`computeJumpLandmarkTextKey`; `packages/genshin-text/src/generated/text/English.json`), and activating it unlocks it.
- **The jump list names by area.** It groups the jumps by region, and each is named by its area's name, so a waypoint and a statue in one area read alike (`packages/genshin-world/src/components/Map/JumpList/Index.vue`).

## Data and measures

- **Read from the game:** the scene's transport points, each with its own place and where a jump lands, a turn and a height with both, read by `readSceneTransportPoints` from the scene points of the kind Windrise's statue holds (`scripts/src/services/genshinAssets/world/readSceneTransportPoints.ts`). The official map's ground waypoints come from the map's references, as the [spawned places](../spawned-places/design.md) page reads them (`scripts/src/services/genshinAssets/points/readFittedMapPoints.ts`, with the fit's transform, and `scripts/src/services/genshinAssets/fit/fitRegionWaypoints.ts`, through `readFittedRegions`).
- **The Windrise statue's arrival is the game's own.** Point 4 of the scene's points, `{data-root}/genshin-parity/text/BinOutput/Scene/Point/scene3_point.json`, holds its `tranPos` (x 1934.3658, y 196.139, z -1266.3422) and `tranRot` (y 90), and its `gadgetId` 70110001 is the gadget `SceneObj_Resident_Goddess` of type "TransPointFirst" in `{data-root}/genshin-parity/text/ExcelBinOutput/GadgetExcelConfigData.json`.
- **Written into region data:** each waypoint's id, arrival, position, rotation, height offset and area, in the `TeleportWaypoint` kind, and each Statue of the New Moon's the same in its own kind (`scripts/src/services/genshinAssets/fit/toPairedLandmarks.ts`, and `fitRegionWaypoints.ts`). A Statue of the New Moon's places are the official map's labels of Nod-Krai's map area, which pair with the transport points of scene 3's file: Nod-Krai's transport points sit in that file with the Mondstadt and the other regions' (gadgets `70130009` to `70130011`, "TransPointFirst" "SceneObj_Area_NodKrai_Property_Ani_Build_NKGoddess_01" to "_03", areas 70 to 76).
- **Measured:** nothing new. The pairing holds to the bar the statues' fit holds to (`INTERACTIVE_MAP_FIT_BAR`, `scripts/src/services/genshinAssets/points/constants.ts`, which `scripts/src/services/genshinAssets/fit/fitInteractiveMap.ts` and `toPairedLandmarks.ts` both use).

## Key files

| File                                                                       | Role                                                                                      |
| :------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------- |
| `packages/genshin-world/src/services/transPoint/computeLandmarkPointId.ts` | A landmark's scene point: a statue's by its map, a waypoint's by its id                   |
| `scripts/src/services/genshinAssets/fit/toPairedLandmarks.ts`              | Pairs each ground label of one kind with a transport point and builds its landmark        |
| `scripts/src/services/genshinAssets/fit/fitRegionWaypoints.ts`             | Writes each fitted region's waypoints and statues into its region file and landmarks file |
| `scripts/src/services/genshinAssets/commands/waypointsCommand.ts`          | The `waypoints` command of `genshin:assets`                                               |
| `scripts/src/services/genshinAssets/shared/toLandmarkPlace.ts`             | A place of the scene as a landmark's own or as its arrival                                |
| `scripts/src/services/genshinAssets/shared/readFloorOffset.ts`             | How far over our ground the floor the world builds at a place is                          |
| `scripts/src/services/genshinAssets/fit/fitRegionLandmarks.ts`             | Gives each statue its arrival from its scene point                                        |
| `scripts/src/services/genshinAssets/world/readSceneTransportPoints.ts`     | Reads every transport point of the scene                                                  |
| `scripts/src/services/genshinAssets/points/InteractiveMapRegionMap.ts`     | Each region's area on the official map and the kind of statue it holds                    |
| `packages/genshin-world/src/models/shared/RegionId.ts`                     | The closed set of regions every per-region table is keyed by                              |
| `packages/genshin-world/src/services/world/parsePointLandmarkId.ts`        | Reads a waypoint's or a statue's region, kind and scene point from its id                 |
| `scripts/src/services/genshinAssets/points/constants.ts`                   | `INTERACTIVE_MAP_FIT_BAR` and the waypoint's label on the official map                    |
| `packages/genshin-world/src/models/world/WaypointLandmark.ts`              | The Teleport Waypoint landmark, its arrival required                                      |
| `packages/genshin-world/src/models/world/StatueOfTheNewMoonLandmark.ts`    | The Statue of the New Moon landmark, its arrival required                                 |
| `packages/genshin-world/src/models/world/LandmarkArrival.ts`               | A landmark's arrival: place, turn and height                                              |
| `packages/genshin-world/src/models/world/BaseLandmark.ts`                  | The fields every landmark has, and the optional arrival                                   |
| `packages/genshin-world/src/services/map/constants.ts`                     | `JUMP_LANDMARK_KINDS`, the kinds a jump lands at                                          |
| `packages/genshin-world/src/services/map/computeJumpPose.ts`               | Where a jump lands and which way it faces                                                 |
| `packages/genshin-world/src/store/world/map.ts`                            | Unlocks landmarks, reads every region's jump landmarks once, and offers the unlocked ones |
| `packages/genshin-world/src/data/regions/mondstadt.json`                   | Mondstadt's landmarks, its waypoints among them                                           |

## Notes

- **A waypoint's first unlock pays its point's reward.** `computeLandmarkPointId` keys each waypoint and each statue by the point its id ends in (`packages/genshin-world/src/services/transPoint/computeLandmarkPointId.ts`), so its Primogems and Adventure EXP are the point's row, as the [map unlocking](../map-unlocking/design.md) page sets out, and the waypoints in points 1865 to 2051 pay nothing (`{data-root}/genshin-parity/text/ExcelBinOutput/TransPointRewardConfigData.json` holds no row for those points, and `packages/genshin-world/src/data/regions/mondstadt.json` holds the waypoints in that range, identified by the number after each id's last hyphen). The transport-point achievement counts only a Statue of The Seven (`packages/genshin-world/src/store/world/map.ts`), so a waypoint's unlock counts toward it not at all.
- **An id says what it names.** A waypoint's or a statue's id is its region, its kind's word and its scene point, such as `mondstadt-seven-statue-4`, written by `toPointLandmarkId` and read back by `parsePointLandmarkId` (`packages/genshin-world/src/services/world/`). The save holds ids alone and is read before any region is, so a statue is told from a waypoint, and its region known, with no region loaded.
- **A statue its prefab places keeps that place.** Windrise's statue stands where its prefab does (`scripts/src/services/genshinAssets/fit/fitRegionLandmarks.ts`), so the waypoints command leaves it as it is and writes the others at their transport points.

## Sources

- [Teleport Waypoint](https://genshin-impact.fandom.com/wiki/Teleport_Waypoint), Genshin Impact Wiki: the fast-travel points a jump goes to.

## Open

The open check for a jump's arrival outside scene 3 is recorded with its requirement in [the spec](spec.md).
