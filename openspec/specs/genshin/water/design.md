# Water

The game draws its water clear and bright. The floor shows through the shallows, a white band of foam marks every shore, and the sun breaks on the surface into hard glints. Windrise's creek round the oak and the lake beyond it are where the water is first shown (`packages/genshin-world/src/components/World/Windrise/Index.vue`).

## How it works

```mermaid
flowchart TD
  IN{Over a region with waters of its own?} -->|no| S[Surface: one square at the sea's level, under the camera]
  IN -->|yes| OWN[Surfaces: each water filled at its own level]
  OWN --> D
  S --> D[Depth behind it, from the scene's depth along the view]
  D --> C[Shallow colour to deep colour]
  D --> FL{Shallow?}
  FL -->|yes| FLOOR[Floor shows through, bent by the ripples]
  D --> FO{Depth under the foam depth?}
  FO -->|yes| FOAM[Animated foam lines]
  N[Two drifting noise layers: the ripples' normal] --> GL[Stepped glints in the light's colour]
  N --> FLOOR
  N --> R[Sky reflected toward the horizon]
  C --> OUT[Water colour]
  FLOOR --> OUT
  FOAM --> OUT
  GL --> OUT
  R --> OUT
  E{Eye under the surface?} -->|yes| U[Fog turns even, thick and the water's colour]
  E -->|surfacing| A[The fog above given back]
```

- **One surface for every sea and lake.** A single square at the sea's level is kept under the camera (`packages/genshin-world/src/components/World/Water/Index.vue`), so every place the ground dips beneath the level shows water through it and the ground hides it everywhere else. It is one draw for all of a region's still water.
- **A region can hold its own waters.** Snezhnaya's valleys lie far under the sea and are dry, so its region data holds its `waters`: each still water's level and shore, fitted from the game's own water meshes (`fitRegionWaters`). They are filled in one draw in the sea's place while the camera is over the box they span (`createWaterSurfacesGeometry`), and the level a body swims at, a chest's drops fall away at and the fog turns at is read at a point (`createWaterLevelQuery`), far under any ground where there is no water.
- **Colour by depth.** The surface reads the scene's depth behind it, and the distance between the surface and the floor along the view grades its colour from the shallow tint to the deep one by the region's deep depth (`createWaterMaterial`, `packages/genshin-engine/src/nodes/createWaterMaterial.ts`).
- **The floor through the shallows.** The scene behind the surface is read and shown through the shallows, tinted by the shallow colour and bent by the ripples. Where the bend would pull in something standing in front of the water, the unbent floor is read instead (`packages/genshin-engine/src/nodes/createWaterMaterial.ts`).
- **Foam where water meets anything.** Where the depth behind the surface is under the foam depth, at every shore, rock and pillar, animated noise is cut into foam lines, so no foam mesh is authored (`packages/genshin-engine/src/nodes/createWaterMaterial.ts`).
- **Ripples, glints and the sky.** Two layers of noise drift apart, and their slopes tilt the surface's normal. The light's reflection off it goes through a narrow step, so the sun breaks into bright shapes brighter than white, which bloom lifts where a scene draws it, rather than a smooth highlight. Toward the horizon the sky's colours are reflected by a Fresnel term (`packages/genshin-engine/src/nodes/createWaterMaterial.ts`).
- **Caustics on the floor.** The ground under the water shimmers with two layers of animated Voronoi cells, stepped into veins in the light's colour, fading out by the deep depth (`createCausticsNode`, `packages/genshin-engine/src/nodes/createCausticsNode.ts`, added to the ground by `packages/genshin-engine/src/terrain/createTerrainMaterial.ts`), so they dim at night with the light.
- **The world under the surface.** Before the water pass each frame, the sky supplies the current fog colour, height falloff and start distance. `updateUnderwaterFog` in `packages/genshin-engine/src/water/updateUnderwaterFog.ts` overrides them only while submerged. A region transition can therefore settle at zero during a dive. The pass saves the maximum opacity on entry and tracks changes in weather density through the surfacing frame.
- **The water is region data.** Its level, colours, depths, caustics and underwater fog are `WaterUniforms`, which a region sets (`packages/genshin-engine/src/models/water/WaterUniforms.ts`).

## What it costs to run

- **One draw**, a two-triangle square or a region's own waters, whose shader samples the scene's depth twice and its colour once (`packages/genshin-engine/src/nodes/createWaterMaterial.ts`).
- **The caustics are arithmetic in the ground's shader**, only where there is water, and nothing where there is none (`packages/genshin-engine/src/nodes/createCausticsNode.ts`).
- **Every frame writes a position and, under water, a colour**, with nothing allocated (`packages/genshin-world/src/components/World/Water/Index.vue`).

## Decisions

- **Each water's own shore over a mask on the one square.** Cutting dry land out of the single square was rejected, since a region's ponds each lie at a level of their own, which one flat square cannot show.
- **Only a water that lies on the ground is kept.** A basin inside a building or a ledge of a fall stands over open ground, and a body walking under it would swim up into the air, so the fit leaves out a water its shore's ground is far from (`selectGroundedWaters`).

## Key files

| File                                                          | Role                                                                   |
| :------------------------------------------------------------ | :--------------------------------------------------------------------- |
| `packages/genshin-engine/src/nodes/createWaterMaterial.ts`    | The surface: depth colour, floor, foam, ripples, glints and reflection |
| `packages/genshin-engine/src/water/createWaterLevelQuery.ts`  | The water's level at a point, a region's own waters' or the sea's      |
| `packages/genshin-engine/src/nodes/createCausticsNode.ts`     | The shimmer on the ground under the water                              |
| `packages/genshin-engine/src/water/updateUnderwaterFog.ts`    | The fog turned to the water's under the surface, and given back above  |
| `packages/genshin-world/src/components/World/Water/Index.vue` | The surface kept under the camera, and the fog swapped each frame      |
| `scripts/src/services/genshinAssets/fit/fitRegionWaters.ts`   | A region's own waters, from the game's water meshes                    |
| `packages/genshin-world/src/services/windrise/constants.ts`   | Windrise's water: its colours, depths and underwater fog               |
| `packages/genshin-world/src/models/windrise/WindriseWater.ts` | Windrise's water level, fitted from the game's own                     |

## Notes

- **Still water is one level per region.** A lake above the sea would need its own surface; Windrise's ponds above its valley's water, beside the oak and up its cliffs, are dry until one is drawn (`packages/genshin-world/src/components/World/Water/Index.vue`, one level for the region). Rivers and waterfalls are the [flowing water](../../../changes/genshin-flowing-water/design.md) proposal.
- **The surface seen from below is the same surface.** The game's window of sky through the surface and the mirrored depths around it are [deferred](../../../deferred/genshin/underwater-window/design.md) until Fontaine.
- **Screen-space reflections are deferred.** The sky's reflection carries the look, and the proposal never let it depend on them ([screen-space reflections](../../../deferred/genshin/water-screen-space-reflections/design.md)).

## Sources

- [webgpu_backdrop_water](https://threejs.org/examples/webgpu_backdrop_water.html), three.js: water depth from the scene's depth behind a surface, the refracted backdrop, and Voronoi caustics.
- [Fontaine](https://genshin-impact.fandom.com/wiki/Fontaine), Genshin Impact Wiki: the nation whose explorable underwater areas make the world under the surface part of the engine rather than a special case.

## Open

- [ ] **The game draws its water clear and bright, with the floor showing through the shallows, a white foam band on every shore and hard sun glints** — no source yet: no capture under `{data-root}/genshin-parity/captures/` is named for Windrise's creek or lake, and the wiki has no description of the rendering; `captures/` names no water clip, so a still of the creek or lake is needed.
- [ ] **Windrise's water level is the game's own, fitted from its tile and fetched at the world's gate** — no source yet: the water level the game sets at Windrise, which the environment export at `{data-root}/genshin-parity/references/windrise-environment/` does not hold (its `README.md` names no water level).
- [ ] **Still water is one level per region, and Windrise's ponds above the valley's water are dry** — no source yet: the ponds' water levels, which the environment export at `{data-root}/genshin-parity/references/windrise-environment/` does not hold.
