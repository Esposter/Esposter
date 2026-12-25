# Character controller

The world is walked, as the game's is. A body stands where the character does, and the player moves it through the game's movement states with the game's keys: it walks, runs, sprints and dashes on the ground, jumps and falls, opens a glider high enough up and plunges from it, climbs any surface too steep to walk, and swims in deep water. The states that take effort spend one stamina pool, and running out of it stops them as the game does. The [follow camera](../follow-camera/design.md) stands behind the body.

The mechanism is `genshin-engine`'s `locomotion` module, which knows no place and no character: `createCharacterController` moves a capsule against a ground query and the landmark collider (`collision`), and `computeLocomotionState` and `createStamina` hold the rules. The world's `WorldCharacter` wires it to Windrise's ground and to the party's character on the field, whose body type gives the body its numbers.

## A frame and its steps

The fixed-step loop counts whole steps with a rounding allowance at the boundary. It runs at most `MAX_STEPS_PER_FRAME` and discards only excess whole steps. The remaining fraction still blends the drawn pose and counts toward the next step, even after a long frame.

```mermaid
sequenceDiagram
  participant WS as World screen (beforeLoop)
  participant WC as WorldCharacter (camera priority)
  participant CC as Character controller
  participant FC as Follow camera
  participant FO as Floating origin
  WS->>WS: readInput, once a frame
  WC->>CC: holdPresses: the frame's presses kept for the next step
  WC->>FC: look: the yaw, pitch and zoom turned once
  loop each whole fixed step
    WC->>CC: step(input, camera's yaw, body type's numbers)
    CC->>CC: read the contact, move to the next state, spend or refill stamina, move and collide
  end
  WC->>WC: the drawn body blended between the last two steps by the step's share left over
  WC->>FC: follow the blended body
  WS->>FO: the shift reads where the camera now stands
```

- **Fixed steps, a press kept until one reads it.** The body moves in steps of a sixtieth of a second (`FIXED_STEP_SECONDS`), so a run covers the same ground at any frame rate. A frame's presses (jump, dash, drop, attack, the walk switch) are held by the controller until the next step reads them, so a press in a frame that runs no step, on a display faster than the step, is never lost; the step that reads them lets them go (`packages/genshin-world/src/services/constants.ts`).
- **A kit reads the presses before the step spends them.** `heldPresses` is the frame's presses as the next step will read them, so the character's kit takes its attack, skill and burst presses from it before the step clears them. While a kit's action plays, the step is given the same presses with no move, so the body holds where it stands and the presses still reach the controller.
- **The move is relative to the camera.** `W` moves along the camera's yaw over the ground and `A` and `D` across it, as the game's controls bind them ([controls](../controls/design.md)). On a wall `W` climbs up and `A` and `D` climb across, whatever the camera faces.
- **The body moves in the world's own coordinates.** It reads the terrain's height function directly, so the [floating origin](../terrain/design.md) never has to move it: what is drawn on it is placed in the world group, which the origin offsets, at the body's place, and the camera is placed in the scene's coordinates by the origin. Its frame callback runs at `CAMERA_FRAME_PRIORITY`, ahead of the origin's shift whatever order it mounts in (`packages/genshin-world/src/services/constants.ts`).

## The states

```mermaid
stateDiagram-v2
  [*] --> OnFoot
  state OnFoot {
    Idle --> Walk: a move, walking chosen
    Idle --> Run: a move
    Run --> Dash: sprint pressed, stamina left
    Dash --> Sprint: its seconds over, sprint held, stamina left
    Sprint --> Run: sprint let go, or stamina out
  }
  OnFoot --> Jump: jump pressed
  OnFoot --> Fall: the ground drops away
  OnFoot --> Climb: a move into a wall, stamina 5 or more
  OnFoot --> Swim: deep water
  Jump --> Fall: no longer rising
  Jump --> Glide: jump pressed high enough, stamina left
  Fall --> Glide: jump pressed high enough, stamina left
  Fall --> Plunge: attack pressed high enough
  Glide --> Plunge: attack pressed
  Glide --> Fall: jump pressed, or stamina out
  Jump --> Climb: a move into a wall
  Fall --> Climb: a move into a wall, once falling a moment
  Glide --> Climb: a wall ahead
  Climb --> ClimbJump: jump pressed
  ClimbJump --> Climb: its seconds over
  Climb --> Fall: drop pressed, or stamina out
  Climb --> OnFoot: over the top, or down onto walkable ground
  Swim --> SwimDash: sprint pressed while moving
  SwimDash --> Swim: sprint let go
  Swim --> Drown: stamina out
  Drown --> OnFoot: its seconds over, back where stamina was last full
  Swim --> OnFoot: ground within wading depth
  Fall --> OnFoot: lands
  Glide --> OnFoot: lands
  Plunge --> OnFoot: lands
  Jump --> Swim: lands in deep water
  Fall --> Swim: lands in deep water
```

`computeLocomotionState` is these gates as a pure function of the body's phase (its state and the seconds it has been in it), the step's input, what the world says of the body and the stamina left. What the world says is a `LocomotionContact`: whether the body stands on walkable ground, still rises from a jump, is high enough above the ground to open its glider or plunge, is in water deeper than it wades, and faces a surface too steep to walk. A dash, a climb's jump and drowning last their own seconds. A fall catches a wall only once it has fallen a moment, so a drop is not caught at once by the move still pushing into the wall. Walking is the walk switch the [controls](../controls/design.md) page binds, or a stick pushed only part way, as a light push walks in the game.

## The body

Each fixed step samples the terrain at the capsule's starting point. Collision resolution reuses that height and normal while the horizontal coordinates are unchanged, including during a vertical jump. The controller keeps its own copy because a wall probe overwrites the ground query's sample. Moving to a new point takes a fresh sample, as does the next step even if the terrain alone has changed.

After each fixed step, the character measures its height over the terrain once for both the active kit and the [grass trail](../vegetation/design.md). Only horizontal movement within `GROUND_CONTACT_DISTANCE` of the terrain stamps the trail. A jump or a crossing on an elevated floor still moves the trail centre and lets old bends decay.

The body is a kinematic capsule, moved by queries rather than a physics solver, since the game drives its movement directly and nothing in the world is a stack of falling boxes (the game's clips move a body by their root).

- **On foot** it follows the terrain up and down anything within its step, and stops at a rise steeper than it can walk, which it then faces as a wall. A drop past its step leaves it in the air.
- **In the air** it falls under gravity up to its fall's top speed, steered at the speed it left the ground at. A jump leaves at the speed that reaches its jump's height. Landing on ground too steep to stand on slides it down.
- **On a wall** it moves in the wall's plane. A terrain cliff holds it to the terrain's own surface, read through the height function; a landmark's wall holds it by pressing it into the wall each step, so the push back out reports the wall again. Past a wall's top the body falls onto what stands above, or climbs over onto walkable ground.
- **In water** it floats with its feet its wading depth under the surface, and stands once the ground rises to meet them.
- **Turned on the spot.** `face` turns the body to a facing without moving it, which a kit's action does to aim at the enemy it targets. The body's facing is the one the camera follows and the hits are drawn from.

After each move the capsule is pushed out of the landmarks it overlaps. A push mostly upward stands it on a landmark's floor, one mostly sideways holds it against a wall it may climb, and one downward stops a jump under a ceiling.

## The landmarks

`createLandmarkCollider` holds each landmark's triangles in a bounding volume hierarchy, `three-mesh-bvh`'s, built once as the landmark arrives in the frame of the group the landmarks stand in, which is the world's own coordinates; the floating origin moves the group without moving that frame. Each landmark's meshes are merged into one geometry in that frame, their positions transformed once into one typed array and their indices into another, with no object made per triangle, and the hierarchy is built over it. `WorldLandmarks` gives the collider its group once the scene holds the meshes and again whenever the regions in reach change, and the collider builds what is new and lets go of what has gone. A shape placed many times, as [region lofts](../region-lofts/design.md) are, keeps one hierarchy that every copy of it is tested through. Everything a landmark draws collides, its crown's leaves too (`packages/genshin-engine/src/collision/createLandmarkCollider.ts` traverses every mesh under each landmark, and `packages/genshin-world/src/components/World/Landmark/Tree/Index.vue` puts the crown's leaf mesh under the tree landmark). A query walks only the landmarks whose bounds it reaches, and down each only the nodes it reaches, testing each triangle there with three's octree's own capsule and sphere tests: the capsule's push and the [follow camera](../follow-camera/design.md)'s sphere cast along its arm.

## Stamina

One pool, shared by the party, starts at `STAMINA_MAX`, rises with the statues' reached levels to `MAXIMUM_STAMINA_CAP` at most ([statues of The Seven](../statues-of-the-seven/design.md)), and refills at the rate `STAMINA_REFILL_PER_SECOND` sets once `STAMINA_REFILL_DELAY_SECONDS` passes with no action that costs it, as the game's wiki gives it. A dash costs `DASH_STAMINA_COST` as it starts, a sprint `SPRINT_STAMINA_PER_SECOND` a second, a climb's jump `CLIMB_JUMP_STAMINA_COST`, and a swim's dash `SWIM_DASH_STAMINA_COST` to start and `SWIM_DASH_STAMINA_PER_SECOND` a second while it moves. A swim's stroke costs `SWIM_STROKE_STAMINA_COST`, one as it starts and one each stroke on, a stroke to each cycle of the swim clip, whether the body moves or treads water. A glide costs `GLIDE_STAMINA_PER_SECOND` a second, the wiki's approximation, which a published study timing a full pool's drain confirms. A climb costs by the second while the body moves on the wall, which the wiki leaves unknown: the same study counts one stamina a climbing action, and a body's climb clip makes two actions a cycle; a climb needs `CLIMB_START_STAMINA` to start (`{data-root}/genshin-parity/captures/bili-av251752644-stamina.mp4`). The pool refills on foot and in the air outside the glider, and never on a wall, in water or under the glider.

A kit's action spends its own stamina as it starts, through `spend`, which takes the amount at once and restarts the refill's rest, so the pool refills only once the delay has passed from that spend. A kit's effect gives stamina back through `restore`, which adds the amount up to the most and takes no consumption multiplier, and leaves the rest as it was. A sword's charged attack spends 20 (`{cache-root}/gcsim-v2.47.2/internal/template/character/stam.go`, lines 19 to 21), and a catalyst's 50 (the same file, line 25). Every spend is multiplied by the pool's consumption multiplier, `createStamina`'s second argument, read at each spend and 1 when none is given, which is how the party's Impetuous Winds cuts the stamina it takes ([party](../party/design.md)); a charged attack is gated by `checkCanSpend` at that same multiplied cost, so the gate and the spend agree. The controller takes either the party's pool or the means to build its own (`staminaMaximum` and an optional `getStaminaConsumptionMultiplier`), never both, so a pool it is given is never handed a multiplier or a maximum it would ignore: the pool's owner builds it with both (`packages/genshin-engine/src/models/locomotion/CharacterControllerOptions.ts`).

Running out stops what costs: a sprint drops to a run, a climb lets go and falls (`{cache-root}/genshin-wiki/Page_Climbing.json`, wikitext line 6), a glide closes, and a swim drowns. A drowned body comes back where its stamina was last full on foot, refilled, as the game returns its party. The pool's most is the maximum it is built with: `useWorldCombatStore` builds the party's pool from the statues store's `staminaMaximum`, which starts at `STAMINA_MAX` and rises with each statue level reached, to `MAXIMUM_STAMINA_CAP` at most, and a level reached while the pool is full leaves it full at the new maximum ([Statues of The Seven](../statues-of-the-seven/design.md)) (`packages/genshin-world/src/store/encounters/combat.ts`, `packages/genshin-world/src/services/statue/computeMaximumStamina.ts`).

## The numbers

Every speed, height and threshold is a body type's, since how far a character sprints and jumps differs by its body. `BodyTypeLocomotionMap` holds one `Locomotion` for each of the game's body types, and `getCharacterLocomotion` reads the party's character on the field into its body type's. Each type's entry is its own and never lent to another; what nothing of the game holds yet, every type takes from `PROVISIONAL_LOCOMOTION`. Each number is traced to its source by the [parity](../parity/passes/design.md) passes rule, which takes the exact source first, and every reading is kept in the character's reference topics, `Locomotion.reference.ts` and `Stamina.reference.ts`:

- **The game's own clips** for the speeds: `pnpm -C scripts genshin:assets locomotion <body>` exports a body type's walk, run, sprint, dash, jump, climb, climb jump, swim, swim dash, drowning and glide clips from the asset index and reads each one's root motion, its seconds, the ground it covers and its rise beside the average speed it records. The clips are humanoid, so their root moves in Mecanim's normalised space, and the game moves a body by it times its avatar's human scale, the height of the body's centre in its T-pose: the command exports a character's avatar of the body and reads every clip in metres at its scale. Read so, the tall male sprints and dashes farthest, then the tall female and the medium male, the medium female and the short female, the order the wiki gives; unscaled, the order is reversed (`{data-root}/genshin-parity/extracted/locomotion/{Male,Lady,Boy,Girl,Loli}/locomotion.json`, whose dash clips cover 11.2, 11.0, 10.5, 9.6 and 9.3 m). Every body type's walk, run and sprint, their dash, their climb and climb jump, their swim and swim dash and their drowning are its own clips' root motion, each speed within a fraction of a percent of the average its clip records but the short female's dash, about a percent under it (`{data-root}/genshin-parity/extracted/locomotion/Girl/locomotion.json` and `.../Loli/locomotion.json`, the dash 0.3% and 1.1% under its clip's average).
- **The jump clip's root curve** for the jump and the fall. The command reads a clip's root only where it starts and stops, which for the jump is a long fall; the curve between is read by decoding the clip's compressed tracks with ACL's own decompressor, given the clip's database as its streamer, which AnimeStudio's export does not pass. The root rises to an apex and falls back through its take-off height about half a second in: the apex is the body's jump height, and its gravity is the one that returns the body to the ground when the clip's root does, since the clip's rise and fall each stray from one parabola. Its fall then settles at a steady speed, which is where the body's fall tops out.
- **The game's data** for the capsule: the community's dump of each character's configuration holds the character's height, a field whose name is obfuscated but which stands a head's height over the head bone of every body's avatar. A body's capsule stands as tall as the character whose avatar gives its scale, and it swims where water reaches seven tenths of that height, since the wiki gives deep water's threshold varying with the character's height; the share is a best estimate.
- **Best estimates** for what none of these hold: the glide's forward speed and its sink, the height the glider opens at, the plunge's speed, the capsule's radius, the step, the steepest walkable slope and the slide down ground too steep to stand on. A published clip timing a glide against a tall male's sprint along one street shows the glide the slower, without a distance to measure it by, so the glide's forward speed is set under the sprint's. Each is provisional, and is replaced when a recording's motion pass reads it.

## Decisions

- **A kinematic capsule on queries, no physics engine.** The game's movement is kinematic: the controller asks the world where the body may go and slides it along what it meets. A rigid-body engine's solver would fight the movement the game's feel depends on, and nothing in the world is a stack of falling boxes.
- **The game's states, and each of its distinct moves a state of its own.** A dash, a climb's jump and a swim's dash move and cost apart from what they start from, so each is a state, and the plunge is the fall the attack starts; the plunge's attack is combat's (the game's clip set).
- **The landmarks collide through a bounding volume hierarchy, `three-mesh-bvh`'s, and three's octree keeps only its triangle tests.** The octree's build, from three's examples, makes a `Triangle` and three `Vector3`s per triangle, then splits by testing every triangle against every child's box, which takes several seconds on the main thread for the great oak's and the statue's tens of thousands of triangles. The hierarchy builds each over typed arrays in tens of milliseconds ([load budget](../load-budget/design.md)). Its `shapecast` walks only the nodes a capsule or a sphere reaches, and each triangle there is tested by the octree's `triangleCapsuleIntersect` and `triangleSphereIntersect`, so a touch, its normal and its depth are what they were; only the order a capsule meets several triangles in follows the hierarchy's nodes rather than the octree's cells. The package is an engine, kept rather than absorbed ([dependency admission](../../architecture/dependency-admission/design.md)).
- **The medium female body is measured first.** The world plays the Traveler, whose body it is, so that body type is the one walked.
- **Swimming strokes cost while treading water.** The wiki gives a stroke's cost and not whether a still body strokes; treading is charged as stroking until a recording of the meter in still water says otherwise.
- **The costs are the party's, not a body's.** The stamina pool is shared, so each action costs every body the same. The study counts the short female's climbing actions cheaper and faster than the other bodies', which comes to a third more a second; the shared cost is the other four bodies' (`{data-root}/genshin-parity/extracted/locomotion/Loli/locomotion.json`, whose climb clip lasts 0.67 s against a second for the others).
- **The wiki's costs stand over the study's.** Where the wiki and the study both give a cost, the study's sprint, climb jump, slow stroke and refill each differ from the wiki's by a point or less, and the wiki's stands, being the first source in the order [parity](../parity/README.md) ranks (the study's sprint 17, climb jump 24, slow stroke 3.4 and refill 24 against the wiki's 18, 25, 4 and 25).
- **The best estimates are the numbers in `PROVISIONAL_LOCOMOTION`, and the engine's `STEEP_SLIDE_SPEED` and `SWIM_STROKE_STAMINA_COST`.** Every body type shares them, each a field of `PROVISIONAL_LOCOMOTION`: a glide covers at the speed `glideForwardSpeed` sets over level ground (the published clip `{data-root}/genshin-parity/captures/yt-kyXg-Hx3Xlo-glide-compare.mp4` times a glide along Mondstadt's street at 15.0 seconds against a tall male's sprint at 11.9, with no distance) and sinks at `glideSinkSpeed`, the glider opens only at `glideMinHeight` or more above the ground, a plunge falls at `plungeSpeed`, the body walks up a step of `stepHeight` and a slope up to `maxWalkableSlope`, and its capsule's radius is `capsuleRadius`; it swims where the water reaches about seven tenths of its height, slides down too-steep ground at the speed `STEEP_SLIDE_SPEED` sets, and a body treading still water spends a stroke's stamina at a time. A recording of the Traveler showing otherwise gives the number the constant then takes.

## Key files

| File                                                                            | Its role                                                                                        |
| :------------------------------------------------------------------------------ | :---------------------------------------------------------------------------------------------- |
| `packages/genshin-engine/src/locomotion/createCharacterController.ts`           | the body: contact, state, stamina, motion and collision, a step at a time                       |
| `packages/genshin-engine/src/locomotion/computeLocomotionState.ts`              | the states' gates, a pure function                                                              |
| `packages/genshin-engine/src/locomotion/createStamina.ts`                       | the pool: what each state costs, and when it refills                                            |
| `packages/genshin-engine/src/locomotion/constants.ts`                           | the pool's numbers and the body's own thresholds                                                |
| `packages/genshin-engine/src/collision/createLandmarkCollider.ts`               | each landmark's hierarchy, the capsule's push and the sphere's cast                             |
| `packages/genshin-engine/src/simulation/createFixedStepLoop.ts`                 | the steps, and the share of a step a frame has come into                                        |
| `packages/genshin-world/src/components/World/Character/Index.vue`               | the wiring: steps, the kit's presses, the drawn body's blend, the follow camera, a jump's place |
| `packages/genshin-world/src/services/kit/stepActiveKit.ts`                      | the kit's step: the body turned to its target, and its strikes                                  |
| `packages/genshin-world/src/services/world/locomotion/BodyTypeLocomotionMap.ts` | each body type's numbers                                                                        |
| `packages/genshin-world/src/services/world/locomotion/constants.ts`             | the best estimates every type shares, where nothing of the game holds the number                |
| `packages/genshin-world/src/components/World/Character/Locomotion.reference.ts` | each reading of the body's numbers, with its source and outcome                                 |
| `packages/genshin-world/src/components/World/Character/Stamina.reference.ts`    | each reading of the pool's costs                                                                |
| `packages/genshin-world/src/components/World/Landmarks/Index.vue`               | gives the collider the landmarks as they arrive                                                 |
| `scripts/src/services/genshinAssets/locomotion/readLocomotionClips.ts`          | a body type's clips exported and read for their root motion                                     |
| `scripts/src/services/genshinAssets/locomotion/readBodyHumanScale.ts`           | a body type's human scale, off a character's avatar of the body                                 |

## Notes

- **A jump from the map places the body** as the [spec](spec.md) requires, with the follow camera level behind it (`packages/genshin-engine/src/locomotion/createCharacterController.ts`). A place ends a kit's action in progress, since the body no longer stands where it played it (`packages/genshin-world/src/components/World/Character/Index.vue`).
- **A party switch changes the body type the next step moves by** and the model drawn on the body, never the body's place or its stamina, which the party shares (`packages/genshin-world/src/services/world/locomotion/getCharacterLocomotion.ts`).

## Sources

- [Stamina](https://genshin-impact.fandom.com/wiki/Stamina), Genshin Impact Wiki: the shared pool of 100, its refill of 25 a second after 1.5 seconds, each action's cost, the climb's marked unknown and its 5 to start.
- [Sprinting](https://genshin-impact.fandom.com/wiki/Sprint), Genshin Impact Wiki: a dash on the press and a sprint on the hold, and the distance differing by model type.
- [Climbing](https://genshin-impact.fandom.com/wiki/Climbing), Genshin Impact Wiki: any surface short of upside down, the climb jump, and the fall when stamina runs out.
- [Gliding](https://genshin-impact.fandom.com/wiki/Gliding), Genshin Impact Wiki: the glider opened by a jump in mid-air high enough, closed by another, a plunge from it, and its cost approximated from player testing.
- [Swimming](https://genshin-impact.fandom.com/wiki/Swimming), Genshin Impact Wiki: deep water's threshold varying with the character's height.
- [Model Type](https://genshin-impact.fandom.com/wiki/Model_Type), Genshin Impact Wiki: the five playable model types, and movement differing between them.
- [AnimeGameData](https://github.com/DimbreathBot/AnimeGameData), the community's dump of the game's data: the characters' configurations under `BinOutput/Avatar`, their field names obfuscated, among them each character's height.
- [ACL](https://github.com/nfrechette/acl), Nicholas Frechette: the animation compression the game's clips are stored in, and the decompressor that reads a clip's tracks given its database.
- [体力回复与体力消耗（大型实测攻略）](https://www.bilibili.com/video/av251752644), 是水寒啊, Bilibili: every action's stamina timed or counted against a full pool, the glide's and the climb's among them.
- [Is Gliding Really Faster?](https://www.youtube.com/watch?v=kyXg-Hx3Xlo), YouTube: a glide, a glide with the Red Feather Fan and a tall male's sprint timed along one Mondstadt street.
- [Fallen Character](https://genshin-impact.fandom.com/wiki/Fallen_Character), Genshin Impact Wiki: drowning when stamina runs out in water, and the return where stamina was last full.
- [Controls](https://genshin-impact.fandom.com/wiki/Controls), Genshin Impact Wiki: the walk switch, the sprint, the jump and the drop on a PC and a pad.
- [three-mesh-bvh](https://github.com/gkjohnson/three-mesh-bvh), Garrett Johnson: the bounding volume hierarchy each landmark is held in, its `shapecast`, and its character movement example, which pushes a capsule out of the triangles a shape cast reaches.
- [Octree](https://threejs.org/docs/#examples/en/math/Octree), three.js: the capsule and sphere tests against one triangle the landmark collider runs.
- [Fix your timestep!](https://gafferongames.com/post/fix_your_timestep/), Glenn Fiedler: the state drawn blended between the last two steps by the accumulator's remainder.
- [KinematicCharacterController](https://rapier.rs/javascript3d/classes/KinematicCharacterController.html), Rapier: a kinematic controller that hits and slides against obstacles, confirming that the movement the game needs is queries and sliding rather than a rigid-body solve; weighed and not taken.
- `{data-root}/genshin-parity/extracted/locomotion/Male/locomotion.json`; grounds "Each body type moves by its own numbers" and scenario "Tall male covers more ground than short female", 11.2 m over its dash clip.
- `{data-root}/genshin-parity/extracted/locomotion/Loli/locomotion.json`; grounds "Each body type moves by its own numbers" and scenario "Tall male covers more ground than short female", the short female's 9.3 m.
- `{data-root}/genshin-parity/extracted/locomotion/Girl/locomotion.json`, whose climb-jump clip, ClimbDashU, lasts 1.08 s; grounds scenario "Climb jump leaves the wall and resumes climbing".
- `{data-root}/genshin-parity/extracted/locomotion/Girl/locomotion.json`, whose swim-dash clip covers 3.6 m in a second; grounds scenario "Sprint while swimming makes a swim dash".
- `{data-root}/genshin-parity/extracted/locomotion/Girl/locomotion.json`, whose drowning clip, SwimDie, lasts 3 s; grounds scenario "Running out of stamina in water drowns the character".
- `{cache-root}/gcsim-v2.47.2/internal/template/character/stam.go`, lines 19 to 21; grounds scenario "Charged attack spends 20".
- `{cache-root}/genshin-wiki/Page_Controls.json`, wikitext line 348: the walk switch's key under the keyboard's general controls is "Left Ctrl"; grounds scenario "Walk switch walks instead of running".
- `{cache-root}/genshin-wiki/Page_Gliding.json`, wikitext line 8: a jump opens the glider once the body is high enough off the ground, and a jump again or a plunged attack from it closes it; grounds the two glider requirements.
- `{cache-root}/genshin-wiki/Page_Team_Bonus.json`, wikitext line 51: the Impetuous Winds team bonus takes 15% off stamina consumption; grounds scenario "Party effect reduces what each action costs".
- `{cache-root}/genshin-wiki/Page_Stamina.json`, wikitext lines 5 and 12: a base of 100 stamina, and 25 a second back once 1.5 seconds pass with no spend; grounds the requirement on the shared pool's refill after a rest.

## Reference

- `world-movement.mkv` — run, sprint, a jump, a glide off a height, a climb, a swim, the stamina meter in view. Partly found: https://www.youtube.com/watch?v=kyXg-Hx3Xlo (`{data-root}/genshin-parity/captures/yt-kyXg-Hx3Xlo-glide-compare.mp4`) times a glide against a sprint along one street, and https://www.bilibili.com/video/av251752644 (`{data-root}/genshin-parity/captures/bili-av251752644-stamina.mp4`) times or counts every action's stamina against a full pool; the run, the jump and the fall are the body's own clips' ([character controller](design.md)); still sought: a glide off a known height over a known distance, a plunge, a step and a slope walked, and a body treading still water with the meter in view.

## Open

The open items the [spec](spec.md) also holds are listed there, not here.

- [ ] **Running out of stamina drops a sprint to a run, closes a glide and drowns a swim, as the game does** — no source yet: the cached Sprinting, Gliding and Swimming pages say nothing of an empty pool, and the Fallen Character page, which would settle the drowning, is not cached.
