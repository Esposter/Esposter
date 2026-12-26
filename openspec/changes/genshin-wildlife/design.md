# Wildlife

The game's world is lived in by animals: birds that scatter, boars that charge, crystalflies to catch and cats on the roofs. They give the meat, fowl and materials cooking and crafting spend, and fill in the archive's living beings. They are a kind of [enemies](../../specs/genshin/enemies/design.md)' camp with an AI of their own, standing where the [spawned places](../genshin-spawned-places/design.md) fit them. The fleeing birds and beasts of Mondstadt are built, as the [as-built page](../../specs/genshin/wildlife/design.md) describes; the parts still to come are marked in the order below.

## Decisions

- **Three kinds, by what they give.** Pets, the cats and dogs, cannot be interacted with. Birds and beasts drop their items when struck down. Material sources, crystalflies, butterflies, lizards, frogs, crabs and the like, are picked up as an item through the [interaction](../../specs/genshin/interaction/design.md) prompts and vanish in a puff of smoke. A fish in shallow water can be struck or picked up.
- **Pets are deferred, not built by hand.** `WildlifeKind` holds no pet member, and the official map's Animals subtree (`references/interactive-map/label-tree.json`) has no label for a Mondstadt cat or dog, so a pet kind has no place in the data to be read from. Task 5.1 waits: when the map carries the labels, the kind joins `WildlifeKind` with its spawns in the region's data, and it is struck or picked up as no animal is. Until then no animal is marked a pet and none is refused.
- **Each kind's numbers are the game's, where a table holds them.** `EnvAnimalGatherExcelConfigData` gives the material sources their escape radius and time, how long they live, the weathers they hide in (rain, thunderstorms and snow for some) and the items they give. `CaptureExcelConfigData` gives what each beast drops when caught, and the monster table its kind, which the enemies' run already reads.
- **Birds and beasts are the archive's animals, and no table gives their flight.** The environment table holds the critters, fish and gadgets. The birds and beasts are monsters filed under the archive's aviary and animal groups, and no row of the table gives their escape radius or time. Until a recording times them, they stand on the closest values the table does hold, the gadget rows' radius of four metres and time of one second, marked provisional.
- **They flee on the enemies' step.** A startled animal runs from the player once within its escape radius, as a stepped state beside the enemies' own, and most come into being only when the player is near. Boars charge and can hurt a player in their way; Sumeru's beasts fight back with health bars and draw the player into combat; Chenyu Vale's flee and vanish when struck.
- **Struck down by a hit, as combat deals it.** A bird or beast falls to the hit [combat](../../specs/genshin/combat/design.md) prices, one hit for most. A hit on wildlife triggers a weapon's passive and the artifact sets that answer it, Bloodstained Chivalry alone, and no other set's. A hit sends a `WildlifeStruck` kit event for each animal it fells, which the weapons' passive kits hear, and which the artifact set kit passes on only to Bloodstained Chivalry's module (`WILDLIFE_ANSWERING_ARTIFACT_SET_IDS`) and filters from every other set's. The weapon half waits on the conditional passives (genshin-weapon-enhancement 2.2), which are not yet on the integration branch. The capture table's rows name drop ids (`21330001` and on) whose drop tables the community dump does not carry (`DropTreeExcelConfigData` and its kin return 404 on AnimeGameData), so what a bird or beast gives is the wiki's Wildlife page: a White Pigeon one Fowl (item 100064), a Squirrel one Raw Meat (100061), a Crimson Fox two Raw Meat. Both items are already in the `items/materials` record with their names, so they show as any material does.
- **They come back on the game's refresh**, as gathering points do, by their kind's policy.
- **A crystalfly is a material source in its own dataset.** `materialSources` publishes each crystalfly's point, the official map's label of its kind, with the id of the item its gather row gives, read off `EnvAnimalGatherExcelConfigData` through the animal's English name. A crystalfly is a PickUp prompt in the world and is taken out of it with the pick up, and the bag holds the item. It is its own dataset because it is picked up whole and never flees. It is not drawn yet, and it does not return on the refresh yet.
- **A hit on an animal gives no attack energy.** The strike loop collects the hits that strike an enemy, and the energy roll counts those alone, so a hit that strikes only an animal leaves the team's energy as it was. Strikes on animals are not counted toward energy until a recording shows the game gives it.
- **A boar charges.** A boar is the Snowboar label (313), the one boar label with points in Mondstadt, and its kind is `Boar`. It charges at a character within its charge reach. Its charge lands once it is within the contact distance: that hit takes a share of the character's Max HP through the team's shields, and the boar then runs off as the fleeing kinds do. Its reach, speed, contact distance and hit damage are provisional constants in `services/wildlife/constants.ts`, each marked provisional until a recording of a charge measures it. A boar's drop is left out: no table the dump carries gives it, and the wiki's entry could not be read, so a struck boar falls and gives nothing until that entry is read. Sumeru's beasts fighting back waits on Sumeru's region.
- **The pets' spawns read the official map's Animals subtree.** That is the source the other animals' places are read from, the map's labels, the boars' Snowboar label among them. The source not taken is the Serenitea Pot's animal table: it holds the realm's own animals, which the pot's load counts and no world spawn reads, so a world cat or dog read from it would place the pot's animals. A pet kind joins once the map carries a Mondstadt cat or dog label, which task 5.1 waits on.

## How it works

```mermaid
stateDiagram-v2
  [*] --> Idle: spawned when the player is near
  Idle --> Fleeing: the player within its escape radius
  Fleeing --> Idle: escaped, after its escape time
  Idle --> Charging: a boar with the player in its charge reach
  Charging --> Fleeing: its charge lands on the player
  Charging --> Idle: the player out of its charge reach
  Idle --> Fallen: struck down
  Fleeing --> Fallen: struck down
  Idle --> Picked: a material source picked up
  Fallen --> [*]: its items dropped
  Picked --> [*]: a puff of smoke
```

## Scope and order

**The new files, then the order, with what is built:**

```text
packages/genshin-world/src/services/wildlife/
├── strikeWildlife.ts
└── WildlifeKindDropMap.ts
```

1. **What a struck bird or beast gives.** Built.
   - `WildlifeKindDropMap.ts`: each `WildlifeKind` to its `DroppedItem`, as the Decisions give them.
   - `WildlifeState` gains `Struck`, and `strikeWildlife.ts` sets an animal not yet struck to it and returns its drop, or nothing for one already struck; `checkWildlifeStepHit` leaves a struck animal where it fell.
   - Tests: `strikeWildlife.test.ts` (a Crimson Fox gives two Raw Meat once, and nothing when struck again) and a case in `checkWildlifeStepHit.test.ts` (a struck animal in reach does not flee).
2. **The strike reaching the animals.** Built: the strike loop calls `strikeKitWildlife` (`services/kit/strikeKitEnemies.ts`). The animals move from `components/World/Wildlife/Index.vue`'s own list into the session's combat, beside `useWorldCombatStore`'s `enemyMap`, so the strike loop in `services/kit/strikeKitEnemies.ts` tests each against `checkIsInAttackArea` as it does an enemy and calls `strikeWildlife`, dropping what it gives as an enemy's drops are; the Wildlife component steps and draws the list it is given, as the Enemies component does, and skips a struck one.
3. **Material sources, picked up.** Built: `pickUpMaterialSource` is called from `useWorldPickupsStore`, in `packages/genshin-world/src/store/gathering/pickups.ts`.
4. **Boars, and the wildlife that fights back.** Boars are built (`chargePartyMember`, called from `useWorldCombatStore`); the fighting back waits on Sumeru's region.
5. **Pets**, deferred until the map carries their labels (see the Decisions), and each region's own animals when its region lands.

## Data and measures

- **Read from the game's tables:** `EnvAnimalGatherExcelConfigData` for the material sources, `CaptureExcelConfigData` for the birds' and beasts' captures, and `AnimalCodexExcelConfigData` and the animals' monster rows.
- **Placed by the spawned places:** where each kind lives, from the official map's marks.
- **Measured:** how fast each bird and beast flees, and its escape radius and time, timed off recordings of each. Until a clip lands the flight stays provisional.

## Key files

| File                                                               | Role after the change                                 |
| :----------------------------------------------------------------- | :---------------------------------------------------- |
| `packages/genshin-world/src/services/enemy/stepEnemy.ts`           | Beside the animals' own fleeing step                  |
| `packages/genshin-world/src/models/enemy/EnemyCamp.ts`             | Animals placed as camps                               |
| `packages/genshin-world/src/components/World/Enemies/Index.vue`    | Steps and draws the animals in reach with the enemies |
| `scripts/src/services/genshinAssets/enemies/buildEnemyKinds.ts`    | Builds the animals' rows beside the enemies'          |
| `packages/genshin-world/src/services/interaction/getHeldPickUp.ts` | Picks up a material source                            |

## Sources

- [Wildlife](https://genshin-impact.fandom.com/wiki/Wildlife), Genshin Impact Wiki: fleeing when approached, boars' charge, Sumeru's that fight back and Chenyu Vale's that vanish, pets, item drops and material sources gone in smoke, fish struck or picked, weapon passives triggered but not artifact sets', and spawning near the player.
- [AnimeGameData](https://github.com/DimbreathBot/AnimeGameData), the community's per-patch dump: the capture table, whose drops the build does not yet read.

## Reference

- `wildlife-flee-white-pigeon.mkv` — a White Pigeon in Windrise's area approached from about ten metres until it runs, the flight followed to where it stands idle, 15 seconds at most; its escape radius, escape time and flight speed are read from it, to replace the provisional constants in `packages/genshin-world/src/services/wildlife/constants.ts`. On the wiki and YouTube, none found.
- `wildlife-flee-squirrel.mkv` — the same flight from a Squirrel in Windrise's area, 15 seconds at most, read into the same constants. On the wiki and YouTube, none found.
- `wildlife-flee-crimson-fox.mkv` — the same flight from a Crimson Fox in Windrise's area, 15 seconds at most, read into the same constants. On the wiki and YouTube, none found.

## Asset plan

### What the game has

`{data-root}` is the machine's data root. The install is the game's own folder, which the fleet detects as the `game-install` capability (`scripts/src/services/fleet/readDetectedCapabilities.ts`).

| Item                           | Where it is read from                                                                                          | Magnitude                                                                        | On the Mac                         |
| :----------------------------- | :------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------- | :--------------------------------- |
| Animal models                  | the same index                                                                                                 | about a hundred and fifty model names over about fifty bases                     | yes                                |
| Animal clips                   | the same index                                                                                                 | over a thousand clip names, the fleeing kinds' run clips among them              | yes; no clip timings exported yet  |
| Critter gather rows            | `EnvAnimalGatherExcelConfigData.json` in the parity folder                                                     | about sixty rows, most of them monsters; some with no describe row               | yes                                |
| Animal describe and codex rows | `AnimalDescribeExcelConfigData.json` and `AnimalCodexExcelConfigData.json` in the parity folder                | several hundred rows, about sixty of them fish                                   | yes                                |
| Critter and animal map points  | `points.json` in `{data-root}/genshin-parity/references/interactive-map/`, the Animals group of its label tree | several thousand points                                                          | yes                                |
| Pet and pot animal rows        | the codex's cat and dog rows; `HomeworldAnimalExcelConfigData.json` for the Serenitea Pot                      | cat and dog rows, and about two hundred pot rows none of which joins a codex row | yes; no builder reads the pot rows |
| Animal icons                   | `UI_AnimalIcon_*` textures under `{data-root}/genshin-parity/extracted/characters/playergirl/raw/`             | sixteen icons                                                                    | yes, for those sixteen only        |
| Flight recordings              | none; the roadmap's References sought                                                                          | none found                                                                       | no                                 |

The Mac holds the install's blocks, the asset index and the map built from them, so the animal and fishing bytes are reachable on the Mac and not only on the PC. Nothing here checks the PC's install.

### What the repo draws today

| Piece                  | File and symbol                                                                   | What it is                                                                                                                               | How close to the game                |
| :--------------------- | :-------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------- | :----------------------------------- |
| Fleeing animals        | `packages/genshin-world/src/components/World/Wildlife/Index.vue`, `WorldWildlife` | One instanced capsule per animal, sized by `packages/genshin-world/src/services/wildlife/constants.ts`; mounted outside the witness only | not measured; no reference shows one |
| Crystalflies           | `packages/genshin-world/src/services/wildlife/pickUpMaterialSource.ts`            | Picked up as an item; no body                                                                                                            | none                                 |
| Archive, Living Beings | `packages/genshin-world/src/components/Archive/Screen/Index.vue`                  | No animal icon is drawn                                                                                                                  | none                                 |
| World export families  | `packages/genshin-world/src/services/world/WorldSceneExportFamilyMeshRegexMap.ts` | Each region's building family, and Windrise's oak, paving and statue; no prop family                                                     | none                                 |

### The gap

| Id  | Gap                                                             | Why it matters                                                                                 | Smallest piece                                                         | Needs                                                                      |
| :-- | :-------------------------------------------------------------- | :--------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------- | :------------------------------------------------------------------------- |
| W1  | Fleeing kinds are capsules                                      | Every White Pigeon, Crimson Fox, Squirrel and Boar in the world is a capsule                   | One silhouette per kind, sized from its exported bounds                | Stand-in: any. Sizing and likeness: the install                            |
| W2  | Critters are not drawn                                          | The gather-row critters and the animal points stand bare, and butterfly kinds have no stand-in | One stand-in per species group at its points                           | Stand-in: any. Likeness: the install                                       |
| W3  | Flight numbers are provisional                                  | The speed is a placeholder and the escape time is a gadget's; no flight recording was found    | The speed and the escape time from each run clip                       | The install, for the clip bytes                                            |
| W4  | Critter groups beyond the crystalflies are not material sources | The wildlife design lists them as picked up, but the build publishes the crystalflies only     | Their labels, joined to their gather rows                              | Any: the points and tables are here                                        |
| W5  | No pet                                                          | Cats and dogs are deferred by the wildlife change, and their models are in the index           | Their models fitted and published, drawn once the pet kind lands       | The install                                                                |
| I1  | Icons are discs                                                 | The bag, the prompts and the codex show discs, since the game's icon files cannot ship         | Traced glyphs of the fish, bait and rod icons, and of the animal icons | The exports need the install; each trace needs a full-resolution reference |

### The conversion path

The [shared conversion sequence](../genshin-fishing/design.md#the-conversion-path) applies to both consumers.

- **W1, fleeing kinds.** Extract `animals`; bounds, [genshin-fishing task 5.2](../genshin-fishing/tasks.md); fit and publish under task 6.6, checked by `pnpm -C scripts genshin:assets fit animals --dry-run` and `genshin:data verify`. Check: a reference of a kind's flight, if a public still shows one (`pnpm -C scripts genshin:parity fetch` finds the source); until one is recorded, the test named for the fleeing kinds' silhouettes in task 6.2 is the check.
- **W2, critters.** Extract `animals`; bounds, [genshin-fishing task 5.2](../genshin-fishing/tasks.md); fit and publish under task 6.7. Check as W1.
- **W3, flight numbers.** Clips: `pnpm -C scripts genshin:assets clips animals`, which exports each run clip as JSON once [genshin-fishing task 5.1](../genshin-fishing/tasks.md) names the `animals` component. Timings: `pnpm -C scripts genshin:assets timings '<clip pattern>'`, which exists and prints seconds and events. Root motion: no command yet; task 6.1 writes `genshin:assets motion`. The write into the wildlife constants is task 6.5, a manual edit checked by the wildlife tests, with no fit.
- **W4, material sources.** `pnpm -C scripts genshin:assets materialSources --dry-run` exists and publishes the crystalflies; task 6.4 adds the other labels and their join, checked by the same dry run.
- **W5, pets.** Extract `animals` (its cat and dog names); fit and publish under task 6.8. The pet kind that draws them is [genshin-wildlife](../genshin-wildlife/design.md) task 5.1.
- **I1, icons.** Export: the named-icon command that [interface art](../../specs/genshin/interface-art/design.md) built, which [genshin-fishing task 5.4](../genshin-fishing/tasks.md) calls with the fishing names. Trace: `pnpm -C scripts genshin:parity trace <source>`, which exists, on each exported icon at full resolution (task 7.1). Publish: none. A traced path is a shape of ours and ships in the code, as the parity glyphs do.

### Already specified

| Gap                       | Owner                                                                                                    | What it already holds                                                               | What this change adds                                               |
| :------------------------ | :------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------- | :------------------------------------------------------------------ |
| W1 and W3                 | [genshin-wildlife](../genshin-wildlife/design.md), "Measured", and the roadmap's three open flight items | The rule that flight numbers come from recordings, and the flight items, none found | The clip route, task 6.1 and task 6.5; a found recording still wins |
| W1                        | [genshin-wildlife](../genshin-wildlife/design.md), "The placement" and the capsule                       | The placement, the flight and the capsule stand-in                                  | The silhouettes, task 6.2                                           |
| W4                        | [genshin-wildlife](../genshin-wildlife/design.md), "Three kinds" and its crystalfly dataset              | The decision that critters are picked up as items                                   | The labels and their joins, task 6.4                                |
| W5                        | [genshin-wildlife](../genshin-wildlife/design.md) task 5.1, deferred                                     | The pet kind, which waits on a map label                                            | The pet models, task 6.8                                            |
| I1, codex                 | [archive](../../specs/genshin/archive/design.md), Living Beings, open on the wildlife strike             | The codex route                                                                     | The traced animal icons, task 7.1                                   |
| Serenitea Pot animal rows | [serenitea pot](../genshin-serenitea-pot/design.md)                                                      | Its own rows; no page names the pot's animal table                                  | Nothing; the rows are recorded above and read by no task            |
| Pipeline                  | [derived assets](../../specs/genshin/derived-assets/design.md)                                           | The pipeline, the component and fit steps, and "only our parameters ship"           | The family's components and commands, sections 6 and 7              |
| Phases                    | [phases](../genshin-phases/design.md)                                                                    | The gates and the marker each task carries                                          | The marker on each task                                             |

### Not shippable

These are the game's art, which cannot ship. Each row names the stand-in that draws the piece until one of our generated or traced shapes replaces it.

| Art           | Names, by magnitude                                                                                                  | Form    | Stand-in until                                                                         |
| :------------ | :------------------------------------------------------------------------------------------------------------------- | :------ | :------------------------------------------------------------------------------------- |
| Animal models | about a hundred and fifty names                                                                                      | mesh    | tasks 6.6, 6.7 and 6.8 (W1, W2, W5)                                                    |
| Animal clips  | over a thousand names                                                                                                | clip    | never ship; their speed and time may, task 6.5 (W3)                                    |
| Icons         | the animal icons, the fish, bait and rod icons, the Serenitea Pot's fishable icons, and the tutorial's fishing icons | texture | traced glyphs, task 7.1, or the disc; the tutorial's own screen is outside this change |
| Pet models    | the cat and dog names                                                                                                | mesh    | task 6.8 (W5)                                                                          |

### Decisions

- **Our shapes ship; the game's bytes never do.** Stand-ins and fits are generated by our code, and the game's files are read for numbers, bounds and traces. Rejected: shipping an exported mesh, which would look right at once, because the derived-assets rule and the refusal of game art rule it out.
- **The animals and the fishing scene are two components.** Each is a `DerivedAssetComponent` member named over the index, so extract, clips, bounds and fit share the one path the recipe already has. Rejected: a separate exporter for the animals, which would copy the closure walk. Each names the world screen as its screen, as the Fontaine component does, since neither has a screen of its own.
- **Flight numbers come from the run clip, and a recording wins when one is found.** The roadmap's three flight searches found none, and a run clip is the game's own motion. Rejected: keeping the provisional numbers until a recording turns up, since none is coming. The escape radius stays provisional, because no clip gives it: it is a trigger distance, not a motion.
- **Icons are traced, never shipped.** A game icon is exported to the references folder, traced at full resolution into a path of ours, and only the path ships. Rejected: the disc forever, since the parity loop's glyph route already turns a game mark into a shape of ours (`.agents/skills/genshin-parity/references/glyphs.md`).
- **A stand-in belongs to its system's phase, and the likeness to phase 7.** A stand-in is what the fishing or wildlife system needs in order to be done, so it is phase 6; a likeness is art fidelity, phase 7. Rejected: holding the stand-ins until the likeness, which would park each system behind art its gate does not ask for.
- **Pets are fitted now and drawn when their kind lands.** Rejected: inventing a pet kind here, since the wildlife change owns the kind and the map has no pet label to carry it.
- **Critter groups join by the name join the crystalflies use.** A second join key would be a second copy of the same match. Rows that do not join print as unmatched and stay out of the dataset.
- **The Coral Butterfly is picked up as a critter, and no butterfly kind gets a stand-in.** Its gather row gives an item, so task 6.4 joins it as a material source, and the premise that butterflies have no gather row was wrong for that one kind. Rejected: leaving it out of the join, which would leave a row the gather table holds unread.
- **A critter stands at its points unless its picked item is a chest, which the dump's material type says.** The dump names no butterfly kind, and the label tree gives every critter a flat leaf under Animals, so no group is there to read. The Coral Butterfly's gather item (`MATERIAL_CHEST`) is the one critter item typed a chest; every other gives an exchange, quest or consumable item. The build reads `hasStandIn` onto each source's kind, and the world reads the flag. An item the material table lacks is refused rather than given a stand-in, and the dump names every gather item, so none is refused today. Rejected: the item id, which is a hand id; matching the name, which breaks in the game's other languages.

### Key files

| File                                                                                | Role                                                          |
| :---------------------------------------------------------------------------------- | :------------------------------------------------------------ |
| `scripts/src/models/genshinAssets/shared/DerivedAssetComponent.ts`                  | The enum gains `animals` and `fishing`                        |
| `scripts/src/services/genshinAssets/shared/DerivedAssetComponentMap.ts`             | Each component's name patterns, clip pattern and world screen |
| `scripts/src/services/genshinAssets/fit/DerivedAssetFitMap.ts`                      | The family's fits, registered beside the existing ones        |
| `scripts/src/services/genshinAssets/commands/genshinAssetsCommand.ts`               | Gains `bounds`, `motion` and `find`                           |
| `scripts/src/services/genshinAssets/commands/clipsCommand.ts`                       | Exports the clips the motion read and the bounds read take    |
| `scripts/src/services/genshinAssets/timings/readClipTimings.ts`                     | The timings the motion read sits beside                       |
| `scripts/src/services/genshinAssets/materialSources/constants.ts`                   | The label list the critter groups join                        |
| `scripts/src/services/genshinAssets/materialSources/readMaterialSourceItemIdMap.ts` | The name join the critter groups reuse                        |
| `scripts/src/services/genshinAssets/wildlife/buildWildlifePlaces.ts`                | The wildlife dataset the kinds are placed from                |
| `scripts/src/services/genshinParity/commands/traceCommand.ts`                       | Traces each exported icon into a path                         |
| `packages/genshin-world/src/services/wildlife/constants.ts`                         | The flight numbers and the capsule the silhouettes replace    |
| `packages/genshin-world/src/services/wildlife/checkWildlifeStepHit.ts`              | The flight step the speed and the time feed                   |
| `packages/genshin-world/src/components/World/Wildlife/Index.vue`                    | Draws the animals, now as silhouettes                         |
| `packages/genshin-world/src/services/wildlife/pickUpMaterialSource.ts`              | Picks up a critter as its item                                |
| `packages/genshin-world/src/components/Archive/Screen/Index.vue`                    | Draws the traced animal icons in Living Beings                |
| `packages/genshin-world/src/generated/gameDataLock.json`                            | Moves on each publish                                         |
| `openspec/changes/genshin-roadmap/tasks.md`                                         | Gains the `Asset:` lines the art gaps need                    |

```text
packages/genshin-engine/src/kits/wildlife/
  createSilhouetteGeometry.ts  one silhouette per fleeing kind (W1)
  createCritterGeometry.ts     one stand-in per critter group (W2)
```

### Sources

- [AnimeStudio](https://github.com/Escartem/AnimeStudio): the exporter the install's blocks are read through, as the derived-assets page cites it.
