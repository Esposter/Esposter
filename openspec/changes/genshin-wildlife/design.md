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
