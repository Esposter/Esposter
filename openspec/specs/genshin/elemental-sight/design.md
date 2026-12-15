# Elemental Sight

Elemental Sight shows what can be acted on. Pressed, a range spreads out from the character, and inside it what cannot be acted on goes dark while the drops, the residents and the enemies stand lit. The [controls](../controls/design.md) read its binding, and the world answers it here. Trails are drawn for the Seelies, the bounties and the quests (`packages/genshin-world/src/services/elementalSight/computeQuestClueTrailEnds.ts`); the notes say what they wait on.

## How it works

```mermaid
flowchart TD
  PRESS["The sight's binding pressed"] --> STEP["stepElementalSight: on where the character stands, or off"]
  STEP --> WALK{"Walked past the walk limit?"}
  WALK -->|"yes"| OFF["Off until it is pressed again"]
  WALK -->|"no"| SPREAD["The radius grows at the spread speed, held at the reach"]
  SPREAD --> UNI[Sight uniforms]
  STAND[Lit things] --> PROXY["A stand-in sharing its matrices, lit in its colour"]
  PROXY --> LIT["litScene: drawn once beside the scene"]
  UNI --> NODE["createSightNode after the fog, before bloom"]
  LIT --> NODE
  NODE --> FRAME["Frame"]
```

- **The range is a circle on the ground.** Its centre is where the sight was turned on, not where the character stands now, so a walk moves the character out of it before the sight ends (`packages/genshin-world/src/services/elementalSight/stepElementalSight.ts`).
- **One pass, one shared material.** The stand-ins are one basic material per kind of thing, with each enemy's colour as its instance colour. No material the world draws changes for the sight (`packages/genshin-world/src/services/elementalSight/createSightProxy.ts`). While the sight is off its strength is zero, so every pixel is left as it was.

## What a thing shows

- **Things that cannot be acted on go dark inside the range.** The scene keeps a quarter of its own brightness, with its colour gone. Outside the range nothing changes.
- **Interactables show white.** A drop and a resident are lit white.
- **Enemies show the element on them.** An enemy's colour is its strongest aura's element, else its innate element, else white (`packages/genshin-world/src/services/elementalSight/computeSightElement.ts`). The wiki highlights an affected enemy in its element's colour (`{cache-root}/genshin-wiki/Page_Elemental_Sight.json` wikitext line 18). Burning counts as Pyro and Freeze as Cryo, as the wiki has them: its Burning aura is an animated Pyro aura (`{cache-root}/genshin-wiki/Page_Burning.json` wikitext line 10), and its Freeze aura is Cryo-coloured (`{cache-root}/genshin-wiki/Page_Elemental_Gauge_Theory.json` wikitext line 122). Quicken names two elements, so it counts for none (`packages/genshin-world/src/services/combat/aura/AuraElementMap.ts`).
- **Enemies show their name.** A living enemy within the range has its name over its head, projected through the camera. An enemy whose name the game's text does not give shows no tag (`packages/genshin-world/src/components/World/EnemyNameTags/Index.vue`).
- **A thing behind a wall stays dark.** A stand-in is lit only where it is the nearest thing the scene draws, so the sight never shows through a wall (`packages/genshin-engine/src/post/createSightNode.ts`).
- **A ring marks the reach.** A white ring sits at the range's edge while the sight is on (`packages/genshin-engine/src/post/createSightNode.ts`).

## Ends and spreads

- **The range spreads, then holds.** The radius grows at the spread speed from where the sight was turned on, and stops at the reach (`packages/genshin-world/src/services/elementalSight/stepElementalSight.ts`).
- **A walk past the limit turns it off.** The check is on the ground from the point it was turned on. Standing still keeps it on (`packages/genshin-world/src/services/elementalSight/stepElementalSight.ts`). The wiki says it deactivates after moving a short distance (`{cache-root}/genshin-wiki/Page_Elemental_Sight.json` wikitext line 20).
- **A press turns it off** at once, wherever the character stands (`packages/genshin-world/src/services/elementalSight/stepElementalSight.ts`).
- **A screen over the world turns it off.** The menus, the map and a talk end the sight, which a press turns on again (`packages/genshin-world/src/composables/world/session/useWorldElementalSight.ts`, whose step the frame runs while the world is in play).

## Decisions

- **White is the colour of what no element affects.** The wiki's colour key gives white to things with no element on them (`{cache-root}/genshin-wiki/Page_Elemental_Sight.json` wikitext lines 44 and 45), which covers interactables and an enemy with no element (`packages/genshin-world/src/services/elementalSight/constants.ts`, `SIGHT_UNAFFECTED_COLOR`).

## Notes

- **The reach, the spread speed, the walk limit, the colours, the ring's width and the muting are provisional.** No published source gives a distance, and the colours are named only in hues. Each is a constant marked provisional, and a recording owed in the roadmap measures it.
- **The element colours are the persona's nameplate table.** They are the table the persona's nameplates keep (`packages/genshin-persona/src/generated/genshinText/services/ElementColorMap.ts`), and whether the game's interface uses them is open (Open). The highlight may differ from the interface, and the same recording settles that.
- **The middle mouse button is also Reset Camera.** The controls bind the middle button to both (`packages/genshin-engine/src/input/InputActionBindingMap.ts`), and the follow camera resets on that press, so a press of the sight also resets the camera. Whether the game does both is the recording's question.
- **A name tag is not hidden by a wall.** The tag is drawn over the canvas from the enemy's projected head (`packages/genshin-world/src/components/World/EnemyNameTags/Index.vue`), and only the near and far planes cut it, so an enemy within the range behind a wall shows its name while its highlight stays muted. Hiding it needs either the scene's depth read back from the GPU, a frame late, or a ray from the camera through the landmarks and the ground for each enemy. Whether the game hides the tag at all is unmeasured, so the test waits on the sight's recording in the roadmap.
- **The Hilichurl's name has no text in the dump.** Its monster row names a text id that has no English text in the dump (`{data-root}/genshin-parity/text/ExcelBinOutput/MonsterExcelConfigData.json`, row `21010101`, `nameTextMapHash` 2561869745, which `{data-root}/genshin-parity/text/TextMap/TextMapEN.json` does not hold), so its tag stays blank until the game's text is found.
- **An empty ribbon is hidden, not drawn with a range of zero.** While the sight is off no trail is written, and a zero-range draw still goes to the GPU, which the browser warns about on every frame. `packages/genshin-world/src/components/World/SightTrails/Index.vue` sets the mesh's visibility from the written count in the frame's loop callback, before the scene renders, so a hidden ribbon is never drawn.
- While the sight is on, a ground trail runs from the character toward each resting Seelie's court, sampled every `SIGHT_TRAIL_STEP` metres on the world's height and cut at the reach. It is drawn white in the sight's lit scene, so the mute leaves it bright, and its width and fade are provisional until the recording measures them. A bounty's trail runs from the character to its target's spawn point while the target stands, drawn from the placed camps the [Reputation](../../../changes/genshin-reputation/design.md) bounty spawns, and none once it is defeated. A quest's clue trail runs from the character to the go-to place each quest in progress names at its current step, once the region data places that place, and none while it is unplaced. The go-to places are the ones the [quests](../../../changes/genshin-quests/design.md) page places in region data (`packages/genshin-world/src/services/elementalSight/computeSightTrail.ts`, `packages/genshin-world/src/services/elementalSight/computeBountyTrailEnds.ts`, `packages/genshin-world/src/services/elementalSight/computeQuestClueTrailEnds.ts`).

## Key files

| File                                                                             | Role                                                                                          |
| :------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------- |
| `packages/genshin-engine/src/post/createSightNode.ts`                            | The mute, the highlight and the ring, over the scene's depth                                  |
| `packages/genshin-engine/src/post/createSightUniforms.ts`                        | The origin, radius and strength the pass reads each frame                                     |
| `packages/genshin-engine/src/post/createPostPipeline.ts`                         | The sight's pass, drawn after the fog and before the bloom                                    |
| `packages/genshin-world/src/services/elementalSight/stepElementalSight.ts`       | The press, the spread and the walk that ends the sight                                        |
| `packages/genshin-world/src/services/elementalSight/computeSightTrail.ts`        | The points a trail runs through from the character to its end, cut at the reach               |
| `packages/genshin-world/src/services/elementalSight/writeSightTrails.ts`         | Each trail written as a white ribbon into the sight's scene                                   |
| `packages/genshin-world/src/components/World/SightTrails/Index.vue`              | The ribbon mesh the trails are drawn on, in the sight's lit scene only                        |
| `packages/genshin-world/src/services/elementalSight/computeSightElement.ts`      | The element a target shows, from its aura or its innate element                               |
| `packages/genshin-world/src/models/combat/ElementalState.ts`                     | The aura a lit thing or enemy shows                                                           |
| `packages/genshin-world/src/models/enemy/EnemyKindTraits.ts`                     | An enemy's innate element, from its kind's traits                                             |
| `packages/genshin-world/src/services/elementalSight/createSightProxy.ts`         | A stand-in sharing an instanced mesh's matrices                                               |
| `packages/genshin-world/src/services/elementalSight/checkIsInSightReach.ts`      | Whether a ground point lies within the range                                                  |
| `packages/genshin-world/src/components/World/EnemyNameTags/Index.vue`            | The enemies' names over their heads, projected each frame                                     |
| `packages/genshin-world/src/components/World/Windrise/Index.vue`                 | The sight's scene and uniforms, written each frame from the screen                            |
| `packages/genshin-world/src/components/World/Session/Index.vue`                  | Holds the sight and the screens that end it                                                   |
| `packages/genshin-world/src/composables/world/session/useWorldElementalSight.ts` | The frame step that turns the sight on while the key is held in the world, and off outside it |

## Sources

- [Elemental Sight](https://genshin-impact.fandom.com/wiki/Elemental_Sight), Genshin Impact Wiki: the binding, the white range that spreads from the character, the colour key of white for what no element affects and the element hues, the interactables it highlights and those it leaves unlit, and its end after a short walk.

## Open

- [ ] **things that cannot be acted on go dark, and interactables and residents show lit white** — contradicted by `{cache-root}/genshin-wiki/Page_Elemental_Sight.json` wikitext line 27: interactables are highlighted "typically in white or by a color corresponding to the element", where this page says they show white; the dark is "most" such things (`{cache-root}/genshin-wiki/Page_Elemental_Sight.json` wikitext line 16), and the residents' white is at line 29.
- [ ] **the element colours are the game's interface colours** — no source yet: the game's interface colour for each element, which no dump table holds (the repo keeps the table by hand in `genshin-text`); the wiki's table names each element only by a hue (`{cache-root}/genshin-wiki/Page_Elemental_Sight.json` wikitext lines 47–73), so a recording frame of an element's interface colour would settle it.
- [ ] **enemies within the range show their names over their heads** — the wiki names enemy name tags (`{cache-root}/genshin-wiki/Page_Elemental_Sight.json` wikitext line 14) and limits the sight's range (line 20), but gives no range for the tags; a recording of an enemy outside the range would settle it.
