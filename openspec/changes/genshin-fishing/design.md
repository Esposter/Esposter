# Fishing

Fishing is one of the game's pastimes: bait crafted for the fish wanted, a line cast at a rippling fishing point, a bite struck, and the fish reeled in by keeping the line's tension in its zone. Fish are cooked, kept in the Serenitea Pot's ponds, and traded at each region's Fishing Association for rods and rewards. The game holds all of it in tables the client keeps whole, so it can be rebuilt to the number. Its bait is crafted ([crafting](../archive/2026-10-18-genshin-crafting/design.md)). The [fishing](../../specs/genshin/fishing/design.md) page holds the points, stocks, fish, rods and the cast's and reel's rules.

## Decisions

- **A point's stock is its region's pools, for now.** Each region's pools are the game's, filed by city. Neither the official map's points nor the dump's tables tie a point to one pool, so until a recording shows which pool a point draws from, a point draws from every pool of its region. Nod-Krai's pools (city 7) and Snezhnaya's (city 8) are filed under their regions, and the fifty-four pools filed under city zero, which no region names, are left out until a recording places them.
- **Each bait draws its fish from the dump.** A bait names either pools, as the Glowgrass Bait names pool 10007, or feature tags it weights. A pool draws its fish less the ones it excludes, and a tag draws each fish whose monster is filed under a feature tag group holding that tag (`toFishingBait`). This joins 118 of the 121 fish. Fish 1019 is excluded from its pool and holds no bait's tag. Fish 1046 and 1062, both naming reward 242045, are filed under no group and no pool, and no wiki fish page names their items either. Fish 5, 6, 7 and 15 draw a second bait through pool 10007, which no wiki fish page names. Of the 59 wiki fish pages naming an item and a bait, 55 name exactly the join's bait and the other four name its tag bait alone, so the wiki is a cross-check and the dump is the join. Each kind is drawn only by its own bait, crafted from its recipe in the bench's combine table ([crafting](../archive/2026-10-18-genshin-crafting/design.md)). A cast draws only among the fish its bait names (`drawFishingPointFish`), the set the screen passes in from the bait's record.
- **The bite is the fish's own.** A fish nibbles for a time within its feeler range and bites, and the bite is struck within its `biteTimeout` or lost. The timing and the caller's clock are not yet built.
- **The nibble's length is drawn from the fish's feeler times.** `feelerTimes` is a range in seconds, its least and its most (from `[0.75, 1]` to `[2, 8]` across the table), so a fish nibbles for a time drawn evenly between them by the caller's random source, as `claimExpedition` draws a count. A strike while it only nibbles scares it off and the cast is back to aiming, as a strike after `biteTimeout` seconds of biting is. The owed `yt-iKr-nF1P7xQ-fishing-reel.mkv` checks the scare; it does not gate the build.
- **The reel's zone travels by the fish's own fields, provisionally.** The zone's width is the fish's `bonusWidth`, and its offset, speed and duration are drawn from the fish's `bonusOffset`, `bonusSpeed` and `bonusDuration` ranges by the caller, as the nibble is. The zone starts at its offset, moves at its speed for its duration, holds where that leaves it and is kept within the bar (`computeFishingZone`). This is a best estimate, marked provisional as the Provisional section says: no table gives the travel's direction or its hold, and the `yt-iKr-nF1P7xQ-fishing-reel.mkv` recording re-measures it.
- **The Provisional section of the as-built page governs.** Where this page and that section disagree, the section's list is the one held provisional: the gear's rates are the table's and are not provisional, while the zone's travel, the bar's scale and the allowance are ([fishing](../../specs/genshin/fishing/design.md)).
- **The tension moves at the gear's rates.** `FishProficient.gear`'s `inSpeed` moves the tension while it lies inside the zone and its `outSpeed` while it lies outside, rising while the reel is held and falling while it is not. The reel takes the gear row it is given, and which row a player holds is read by no table here, so the cast takes the fish's proficiency's first row. The bar is read as one hundred units (`REEL_BAR_MAX`), the scale the table's widths and speeds fit, and that scale is provisional until the recording sets it.
- **A skill's bonus applies only where its meaning is plain.** Each fish's skills from `FishSkillExcelConfigData` are read, but no field of a skill row has a plain meaning from the table, so none is applied yet. Its `bonusWidth`, `bonusOffset`, `bonusSpeed` and `bonusDuration` (the skill's own ranges, beside the fish's), `param`, `forceFactor`, `duration` and `strength` stay unapplied and are named here until the recording shows what each does. The reel moves on the fish's own zone fields and the gear alone.
- **The stock limits stay unread.** Each pool's two limit numbers have scrambled names, and their meaning is not settled by any table here, so they wait on a reading.
- **What a catch gives.** The items its fish's reward row gives go into the bag, the fish's own item only where that row names it: the two fish sharing row 242045 give item 131044 and not their own. No table gives proficiency per catch, so none is counted, and the Fishing Association's exchange is fish for goods, not proficiency: its shop prices each good in fish, as step 5 reads ([shops](../genshin-shops/design.md)).
- **Opened as the game opens it, provisionally.** Fishing opens at a point once the Serenitea Pot is owned and the quest that unlocks it is finished, as the wiki gives the unlock (`checkIsFishingOpen`). The Pot is the bag's item 220026, the widget material the game names Serenitea Pot. The unlocking quest is Exploding Population (main quest 70661), which the save does not carry (`QuestIds` does not list it), so while it is not carried the gate is the Pot alone. Once it is carried, its finished state in the save's quests holds the gate. The realm's Adventure Rank 28 (`checkIsHomeRealmOpen`) opens the pot's realm and does not gate fishing.
- **A point's prompt is its own row.** Each fishing point is offered as a Use row named by the game's fishing text (`UI_FISH_ENTRANCE_BUTTON`) while fishing is open (`computeFishingInteractables`), and the prompts' reach picks the ones in range. The row holds no height, as no row does ([interaction](../../specs/genshin/interaction/design.md)), so its reach is measured from the ground beneath the point. The gate's inputs are read as the gate bullet above says, and the cast takes the rod and the bait the bullets below choose.

- **The rod's multipliers act on the reel and the zone, provisionally.** The rod's `attackMag` multiplies the wear on the fish's hit points each second the fish lies inside its zone, the wear being the rod's `baseAttack` (`stepFishingReel`), and its `attackAcc` multiplies the zone's width as the travel is drawn (`drawFishingZoneTravel`). No source gives either formula, so both stay provisional. The dump omits a field whose value is zero, so an omitted multiplier reads as one and leaves the rod unchanged; reading it as zero would leave a rod that never wears a fish down or never widens its zone.
- **A cast takes the rod held and the bait the player chooses.** The rod is the first rod held in the bag, since no save field holds an equipped rod: a rod is a material, not a gadget, and the quick-use slot takes gadgets only. The bait is the one the player chooses, defaulting to the first held bait that pulls a fish at the point (`pickFishingBait`). The first held rod stands in until the save holds an equipped rod.
- **The cast, strike and reel reuse `NormalAttack`.** As the PC client's left mouse button does, a press while aiming casts, a press while a fish bites or nibbles strikes it, and a hold while the fish is reeled holds the tension. No binding is added to `InputActionBindingMap`.

## How it works

```mermaid
stateDiagram-v2
  [*] --> Aiming: at a fishing point, rod out
  Aiming --> Waiting: cast
  Waiting --> Aiming: the lure within a fish's flee range, it flees
  Waiting --> Aiming: struck while a fish within attract range only nibbles, it is scared off
  Waiting --> Biting: the nibble's seconds drawn from its feeler times pass, it bites
  Biting --> Aiming: not struck within its bite timeout
  Biting --> Reeling: struck
  Reeling --> Caught: its health worn to none
  Reeling --> Lost: the tension out of the zone too long
  Caught --> [*]
  Lost --> [*]
```

## Scope and order

**This adds, in order:**

```text
packages/genshin-world/src/
├── models/fishing/FishingBite.ts
└── services/fishing/stepFishingBite.ts
```

1. **The bite and the nibbles, as a pure rule.** No source is owed: the `fishing/fish` record already holds each fish's `feelerTimes` and `biteTimeout`.
   - `FishingBite.ts`: a bite under way, its `nibbleSeconds` and its `elapsedSeconds`. The caller draws `nibbleSeconds` from the fish's feeler range when the fish turns to the lure, as the Decisions above state, with no helper around it.
   - `stepFishingBite.ts`: the bite after `seconds`, given whether the strike was pressed, returning its next `FishingPhase` and bite: `Waiting` while it nibbles, `Biting` from `nibbleSeconds`, `Reeling` on a strike while biting, and `Aiming` on a strike while nibbling or once `biteTimeout` seconds of biting pass unstruck.
   - `stepFishingBite.test.ts` beside it asserts each of those four transitions on a fish with `biteTimeout: 5` and a bite with `nibbleSeconds: 1`.
2. **The reel's zone and tension.** The zone travels and the tension moves as the Decisions above state, the travel provisional; the skills from `FishSkillExcelConfigData` stay unapplied.
3. **Bait and the rod's choice**, which fish each bait draws joined from the dump's pools and feature tag groups, with the crafting recipes and the rod's multiplier and accuracy.
4. **The screen, the prompt in reach, the cast's input and the catch into the bag.**
5. **The Fishing Associations' exchanges.** Each region's association sells goods for fish, and no proficiency is spent. `buyShopGood` already pays a cost held as an item from the bag, and the goods are the published `shops/*Fishing` records that `buildFishingAssociationGoods` builds. A good holds its list of costs, so the build keeps every good the association sells, one priced in several fish as well as one priced in one: all 39 of the dump's association goods are kept, the 18 priced in several fish among them, such as Windtangler and Wishmaker. The goods priced in one fish are eleven formulas and eight Fishing Line Stabilizers at 3 Medaka, and Pool of Sapphire Grace and Shaded Clarity at 10 Medaka, and the wiki's prices match the rows checked, the several-fish ones among them. `buyShopGood` pays every fish of a good's costs, and only when the bag holds all of them.

## Data and measures

- **Read from the game's tables:** the fish, pool, stock and rod tables, and now `FishSkillExcelConfigData`, `FishBaitExcelConfigData`, `FeatureTagGroupExcelConfigData` and `FishProficientExcelConfigData` and each fish's catch reward row, published as `fishing/skills`, `fishing/baits` (each with the fish it draws), `fishing/proficiency` and `fishing/rewards`.
- **Provisional until a clip shows them:** the bar's scale and the allowance, the zone's travel over its duration, and which pool a point draws from. Each ships as a best estimate, held provisional, and is listed on the [roadmap](../genshin-roadmap/tasks.md)'s References sought list until a published clip sets it.

## Key files

| File                                                                           | Role after the change                                     |
| :----------------------------------------------------------------------------- | :-------------------------------------------------------- |
| `packages/genshin-world/src/services/interaction/computeInteractionPrompts.ts` | Offers fishing at a point in reach                        |
| `packages/genshin-engine/src/input/InputActionBindingMap.ts`                   | Unchanged: the cast, strike and reel reuse `NormalAttack` |
| `packages/genshin-world/src/services/fishing/addFishingCatch.ts`               | The catch's reward row, into the bag                      |
| `packages/genshin-world/src/services/inventory/addInventoryItem.ts`            | Each reward item, into the bag                            |
| `packages/genshin-world/src/models/screen/ScreenKind.ts`                       | Gains the fishing view                                    |
| `packages/genshin-world/src/services/fishing/stepFishingCast.ts`               | Steps the cast's bite, reel and zone                      |
| `packages/genshin-world/src/store/encounters/fishing.ts`                       | Holds the cast and the fishing loop                       |
| `packages/genshin-world/src/components/Fishing/Screen/Index.vue`               | The fishing view's tension bar                            |

## Sources

- [Fishing](https://genshin-impact.fandom.com/wiki/Fishing), Genshin Impact Wiki: the unlock after the Serenitea Pot, one bait per fish, the cast's distance, the bite and the tension, points emptied and back every 72 hours with separate day and night fish, and the Fishing Associations.
- [AnimeGameData](https://github.com/DimbreathBot/AnimeGameData), the community's per-patch dump: the skill, bait, feature tag and proficiency tables, which the build reads.

## Reference

- `yt-iKr-nF1P7xQ-fishing-reel.mkv` — a fish struck and reeled from its bite to its catch or the line's break, the reel held and released in turns with the tension bar in view, 60 seconds at most; the bar's full range (`REEL_BAR_MAX`), how long the line may lie out of its zone before it breaks (`REEL_LOST_OUT_OF_ZONE_SECONDS`) and how the zone travels over its duration are read from it, in `packages/genshin-world/src/services/fishing/constants.ts` and the reel's zone, each provisional until then ([fishing](../../specs/genshin/fishing/design.md)). On the wiki and YouTube, none found.
- `fishing-point-pool.mkv` — three fishing points of one region, each cast from in turn in the day and again at night, each catch's fish named, 3 minutes at most; which pool a point draws its fish from is read off the catches, and the region's pools it draws from are narrowed to the ones it shows ([fishing](design.md)). On the wiki and YouTube, none found.

## Asset plan

### What the game has

`{data-root}` is the machine's data root. The install is the game's own folder, which the fleet detects as the `game-install` capability (`scripts/src/services/fleet/readDetectedCapabilities.ts`).

| Item                              | Where it is read from                                                                                                                  | Magnitude                                                                                   | On the Mac                                       |
| :-------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------ | :----------------------------------------------- |
| Fish records and their codex rows | the fish table in `{data-root}/genshin-parity/text/ExcelBinOutput/`, joined to the animal codex by monster id and model path           | about a hundred and twenty fish; all but a couple of their monster ids name a codex row     | yes                                              |
| Fish pools, stock, rods and baits | the pool, stock, rod and bait tables in the same folder                                                                                | about a hundred and sixty pools; about two dozen rods and baits                             | yes                                              |
| Fishing points                    | the official map's points under the fishing label, read by `scripts/src/services/genshinAssets/fishing/constants.ts`                   | about a hundred points, about ten of them in Mondstadt                                      | yes                                              |
| Fishing-area props                | each region's witness layout, `{data-root}/genshin-parity/extracted/<component>/witness.json`, and its meshes exported as OBJ          | several placements in each of four regions; about twenty OBJ exported                       | yes                                              |
| Fish, rod and float models        | the asset index, `{data-root}/genshin-parity/extracted/maps/index.tsv`, built from the install's blocks                                | about twenty fishable models, about ten rod models, one float effect                        | names yes; the bytes are in the install's blocks |
| Cast, ripple and splash effects   | the same index                                                                                                                         | the cast effect, a few hundred ripple and splash names, none tagged to fishing but the cast | names yes; the bytes are in the blocks           |
| Fish, bait and rod icons          | `UI_ItemIcon_*` textures, `Btn_Fishing_Bait` and `UI_EquipIcon_Pole_Rod`                                                               | seven fish item icons out of about a hundred and twenty; two rod textures                   | partly; the rest are in the install              |
| Reel reference recording          | `{data-root}/genshin-parity/captures/yt-iKr-nF1P7xQ-fishing-reel.mkv`                                                                  | about a minute of the English PC client, read at 52.5 seconds for the screen's reference    | yes                                              |
| Challenge panel words             | the English text map that `genshin:text write` reads, `{data-root}/genshin-parity/text/`, since the 6.6 backup's hashes differ from it | the four strings the reel's panel shows                                                     | yes                                              |

The Mac holds the install's blocks, the asset index and the map built from them, so the animal and fishing bytes are reachable on the Mac and not only on the PC. Nothing here checks the PC's install.

### What the repo draws today

| Piece                                                  | File and symbol                                                                                                                                                    | What it is                                                                                                                                           | How close to the game                                                                                                |
| :----------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------- |
| Reel overlay: bar, zone, tension marker, ring and hook | `packages/genshin-world/src/components/Fishing/Screen/Index.vue`, `FishingScreen`                                                                                  | Plain CSS and SVG over the world; the hook is traced from a still                                                                                    | Its parity score is taken over the reference frame as the backdrop, so it measures the overlay alone (see Decisions) |
| Fishing points                                         | `packages/genshin-world/src/services/fishing/computeFishingInteractables.ts`, `computeFishingInteractables`                                                        | One Use row per point in reach; `packages/genshin-world/src/components/Fishing/Scene/PointRing/Index.vue` draws the rings, but nothing mounts it yet | none                                                                                                                 |
| Cast and reel logic                                    | `packages/genshin-world/src/store/encounters/fishing.ts` and `packages/genshin-world/src/services/fishing/stepFishingReel.ts`                                      | The rules the scene's pieces are drawn from                                                                                                          | not measured                                                                                                         |
| Rod, float, hooked fish and splash                     | `packages/genshin-world/src/components/World/Windrise/Index.vue`, which mounts `FishingSceneRod`, `FishingSceneFloat`, `FishingSceneFish` and `FishingSceneSplash` | Generated stand-ins, drawn in Windrise while a cast is out; no line is drawn                                                                         | not measured                                                                                                         |
| Fishing-area props                                     | `packages/genshin-world/src/components/Fishing/Props/Index.vue`, mounted by the same scene once per region in reach                                                | One generated stand-in per prop, at its layout's place                                                                                               | not measured                                                                                                         |
| Splash and ripple in the engine                        | `packages/genshin-engine/src/atmosphere/constants.ts` (rain) and `packages/genshin-engine/src/nodes/createWaterMaterial.ts` (water)                                | Rain and water, not fishing; the water ripple node is the reuse for the cast's rings                                                                 | not applicable                                                                                                       |
| Prompt icons                                           | `packages/genshin-interface/src/components/InteractionPrompts/Index.vue`                                                                                           | A disc in the icon's place, marked provisional                                                                                                       | a disc until a traced glyph replaces it                                                                              |
| World export families                                  | `packages/genshin-world/src/services/world/WorldSceneExportFamilyMeshRegexMap.ts`                                                                                  | Each region's building family, and Windrise's oak, paving and statue; no prop family                                                                 | none                                                                                                                 |

### The gap

| Id  | Gap                                          | Why it matters                                                                                   | Smallest piece                                                                                                                | Needs                                                                      |
| :-- | :------------------------------------------- | :----------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------- |
| F1  | The hooked fish is a stand-in                | The hooked fish is the cast's payoff, and every fish shows the one standard body                 | A silhouette fitted to each fish's model, task 7.1                                                                            | The install, which the Mac holds                                           |
| F2  | The rod is a stand-in                        | The reference frame's picture is a rod and a line                                                | The tapered rod's parameters fitted to the rod models, task 7.2                                                               | The install                                                                |
| F3  | The float is a stand-in                      | The float marks where the lure lies on the water, which the bite depends on                      | The float's parameters fitted to its effect mesh, task 7.3                                                                    | The install                                                                |
| F4  | The splash is a stand-in                     | The reference frame shows the game's own spray and rings at the strike                           | The splash's rings and spray fitted to the game's effects, task 7.4                                                           | The install and a cut reference                                            |
| F5  | Fishing points show nothing until the prompt | The fishing rule says a ripple marks a point with fish, and the ring built for it is not mounted | The mount of the rings in the world, task 6.7                                                                                 | The fitted ground under the points                                         |
| P1  | Fishing-area props are stand-ins             | They are placed in four regions' layouts, each drawn as a generated shape                        | Each kind's outline fitted to its mesh, task 7.5                                                                              | The install                                                                |
| I1  | Icons are discs                              | The bag, the prompts and the codex show discs, since the game's icon files cannot ship           | Traced glyphs of the fish, bait and rod icons, and of the animal icons                                                        | The exports need the install; each trace needs a full-resolution reference |
| R2  | Reel bar, allowance and challenge rules      | Provisional, and the rules sit in no table the repo reads                                        | The bar's range and the allowance, task 2.3, and the challenge's rule, task 2.4, read off frames the command of task 5.3 cuts | The reel recording                                                         |

### The conversion path

The steps run in the order of the derived-assets recipe: map, extract, read, fit, publish, check. Every step names its command, and a step with no command yet names the task that builds it, so each missing command is a task here.

```mermaid
flowchart LR
  M["map: the asset index"] --> X["extract: the component's closure"]
  X --> K1{"gate: every name found, no pointer unresolved"}
  K1 -->|"yes"| R["read: bounds, clips, icons, motion"]
  K1 -->|"no: fix the component's patterns"| X
  R -->|"stand-in: no fit, phase 6"| D["draw: generated shapes"]
  R --> F["fit: our parameters"]
  F --> K2{"gate: the dry run's counts hold on a rerun"}
  K2 -->|"yes"| P["publish: one key, then verify"]
  P --> K3{"gate: genshin:data verify passes"}
  K3 -->|"yes"| D
  D --> K4{"gate: compare under its bar on the cast or flight reference"}
  K4 -->|"no: refit"| F
```

The map and the inventory are shared by every component: `pnpm -C scripts genshin:assets map` (once per patch) and `pnpm -C scripts genshin:assets inventory <component>`, both of which exist. Every other step is per gap.

- **F1, fish.** Extract: `pnpm -C scripts genshin:assets extract animals`, the component task 5.1 names. Read: `pnpm -C scripts genshin:assets bounds animals <name>`, which task 5.2 writes. Fit: no fit yet; task 7.1 writes it, then `pnpm -C scripts genshin:assets fit animals --dry-run`. Publish: no key yet; task 7.1 names it, then `pnpm -C scripts genshin:assets fit animals --only <key>` and `pnpm -C scripts genshin:data verify`. Check: `pnpm -C scripts genshin:parity compare <reference>` over the bite's reference, which task 5.3 cuts. The stand-in (task 6.1) skips extract and fit and is checked the same way.
- **F2, rod.** Extract as F1, with `pnpm -C scripts genshin:assets extract fishing`. Read: bounds, task 5.2. Fit: no fit yet; task 7.2. Publish: its key from task 7.2. Check: compare over the cast reference from task 5.3.
- **F3, float.** As F2, for the float effect; fit and publish under task 7.3.
- **F4, bite and splash.** Extract `fishing`. The effects' rows are named with `pnpm -C scripts genshin:assets find <pattern>`, which task 5.6 writes, and their shaders read with `pnpm -C scripts genshin:assets shaders fishing`, which takes the `fishing` component that task 5.1 names. Fit: task 7.4. Check: compare over the strike frame from task 5.3.
- **F5, point ripple.** No extract. The points come from `pnpm -C scripts genshin:assets fishing --dry-run`, which exists. The ring is the engine's water ripple node, drawn by task 6.5; there is no fit.
- **P1, props.** Layout: `pnpm -C scripts genshin:assets witness <component>`, which exists and lays the placements out for each region. Placements: task 5.5 adds them to `pnpm -C scripts genshin:assets fishing`, which exists and publishes the fishing dataset. Meshes: `pnpm -C scripts genshin:assets extract <component>` for each region, which exists. Outlines: the props change's `fit props`, with task 7.5 adding the fishing kinds to it; the stand-in is task 8.1.
- **I1, icons.** Export: the named-icon command that [interface art](../../specs/genshin/interface-art/design.md) built, which task 5.4 calls with the fishing names. Trace: `pnpm -C scripts genshin:parity trace <source>`, which exists, on each exported icon at full resolution (task 8.2). Publish: none. A traced path is a shape of ours and ships in the code, as the parity glyphs do.

### Already specified

| Gap                 | Owner                                                                                                                                                                                               | What it already holds                                                                               | What this change adds                                                                                     |
| :------------------ | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------- |
| F5                  | [fishing spec](../../specs/genshin/fishing/spec.md), "A spot's ripple shows only while a stock of its region still has fish"                                                                        | The rule for when a point's ripple shows                                                            | The drawing of the ring, task 6.5                                                                         |
| F1 to F4            | [genshin-fishing](../genshin-fishing/design.md)                                                                                                                                                     | The bite, the reel, the bait and the screen; the cast reuses the character's normal attack          | The bodies, tasks 6.1 to 6.4, and their likeness, tasks 7.1 to 7.4                                        |
| R2                  | The Data and measures section of this page                                                                                                                                                          | The bar's scale and the allowance, provisional until a clip shows them                              | The measurement, task 2.3, and the challenge's rule, task 2.4                                             |
| I1, bag and prompts | [interaction](../../specs/genshin/interaction/design.md), the item icons as discs, and the Use icon with no reference                                                                               | The disc stand-in and the open item that replaces it                                                | The traced glyphs, task 8.2, which close that item                                                        |
| P1                  | [props](../genshin-assets-props/design.md), tasks 1.3 and 1.4, and the [development exports](../../specs/genshin/derived-assets/development-exports/design.md) route for the families a scene names | The props component, each kind's outline fit and the dataset member its record is published through | The fishing-area placements, task 5.5, the fishing kinds' outlines, task 7.5, and the stand-ins, task 8.1 |
| Frame cut           | [parity commands](../../specs/genshin/parity/commands/design.md), `verify`, which cuts each recording source at its named frame                                                                     | The cut itself, `cutRecordingFrame`, which the fishing-screen reference already uses                | The `frame` command over the same cut, task 5.3                                                           |
| Named-icon export   | [interface art](../../specs/genshin/interface-art/design.md), "One named-icon export serves every family"                                                                                           | The one command beside `namecards` that exports a named icon, texture or sprite by name             | The fishing names, task 5.4, and the list of names in task 1.1 of that change                             |
| Pipeline            | [derived assets](../../specs/genshin/derived-assets/design.md)                                                                                                                                      | The pipeline, the component and fit steps, and "only our parameters ship"                           | The family's components and commands, section 5                                                           |
| Phases              | [phases](../genshin-phases/design.md)                                                                                                                                                               | The gates and the marker each task carries                                                          | The marker on each task                                                                                   |

### Not shippable

These are the game's art, which cannot ship. Each row names the stand-in that draws the piece until one of our generated or traced shapes replaces it.

| Art                             | Names, by magnitude                                                                                                  | Form                | Stand-in until                                                                         |
| :------------------------------ | :------------------------------------------------------------------------------------------------------------------- | :------------------ | :------------------------------------------------------------------------------------- |
| Fish meshes and textures        | fish and fishable model names, about twenty-odd, with their textures                                                 | mesh, texture       | the fish silhouette, task 7.1 (F1)                                                     |
| Rod meshes, textures and clips  | ten rod models, about thirty rod texture names, the rod clips                                                        | mesh, texture, clip | the rod, task 6.2 and task 7.2 (F2); the clips never ship, their numbers may           |
| Float                           | one float effect                                                                                                     | mesh                | task 6.3 and task 7.3 (F3)                                                             |
| Cast, ripple and splash effects | the cast effect, the ripple names and the splash names                                                               | texture, mesh       | task 6.4 and task 7.4 (F4); the point ring is task 6.5 (F5)                            |
| Fishing-area props              | the props of the four regions' layouts                                                                               | mesh, texture       | the prop stand-in, task 8.1; the likeness, task 7.5 (P1)                               |
| Icons                           | the animal icons, the fish, bait and rod icons, the Serenitea Pot's fishable icons, and the tutorial's fishing icons | texture             | traced glyphs, task 8.2, or the disc; the tutorial's own screen is outside this change |
| Reel reference frame            | the recording's frame at the screen's reference second                                                               | a reference         | never the overlay's art; it is only the reference the check reads                      |

### Decisions

- **Our shapes ship; the game's bytes never do.** Stand-ins and fits are generated by our code, and the game's files are read for numbers, bounds and traces. Rejected: shipping an exported mesh, which would look right at once, because the derived-assets rule and the refusal of game art rule it out.
- **The animals and the fishing scene are two components.** Each is a `DerivedAssetComponent` member named over the index, so extract, clips, bounds and fit share the one path the recipe already has. Rejected: a separate exporter for the animals, which would copy the closure walk. Each names the world screen as its screen, as the Fontaine component does, since neither has a screen of its own.
- **A fish reaches its model through its codex row.** The fish record names a monster id, that id's codex row names a model path, and the path's species stem finds the index's names. Rejected: matching the fish by name, since the fish record holds only a text id. The two monster ids with no codex row stay unmatched, and task 7.1 prints them.
- **Icons are traced, never shipped.** A game icon is exported to the references folder, traced at full resolution into a path of ours, and only the path ships. Rejected: the disc forever, since the parity loop's glyph route already turns a game mark into a shape of ours (`.agents/skills/genshin-parity/references/glyphs.md`).
- **A stand-in belongs to its system's phase, and the likeness to phase 7.** A stand-in is what the fishing or wildlife system needs in order to be done, so it is phase 6; a likeness is art fidelity, phase 7. Rejected: holding the stand-ins until the likeness, which would park each system behind art its gate does not ask for.
- **The reel's numbers and the challenge's rule are read off the reel recording.** The frame command, task 5.3, cuts its frames; task 2.3 reads the bar's range and the allowance off them, and task 2.4 decides the challenge's rule. Rejected: reading either from a table, since no table the repo reads holds them.
- **A rod, float or splash is checked against a cut frame, not the screen's score.** The fishing screen's reference is a backdrop: its score is taken over the frame's own pixels, which already show the rod, the line, the splash and the panel, so the 0.05% measures the overlay alone and cannot see those pieces. Rejected: reusing that number as the rod's or the splash's check, which would pass an overlay that draws none of them.
- **Props come from the witness layouts.** The fits already read each region's placements from its layouts, so the fishing dataset's placements ride the same source. Rejected: a prop list typed by hand, since the layouts already hold every placement.
- **A fish's category is the feature tag its monster holds that a tag-drawn fishing bait weights.** The bait draws its fish by that tag, so it is the game's own grouping (17 tags, 120 of 121 fish). The dump's `fishCateId` column is not read: it gives each fish its own number, so it groups nothing. A fish whose monster holds no weighted tag files in no category, and one holding two is refused. The monster's tag group is read by the monster's `featureTagGroupID`, which is not its id for two homeworld fish. Rejected: the column, which makes a category a fish, and grouping by name, which the monster names' stems give rather than the table.
- **The reel's challenge panel stops each line before its count.** The count is the reel's, whose rule task 2.4 decides, so the panel shows the words alone. Rejected: drawing the `#1#` placeholder, which the reader would see, or waiting for the count.
- **The fishing-area props are picked by a name pattern over the witness layouts.** The pattern keeps the fishing, fish, fish-stand, pole and globefish props. Rejected: a hand-typed list. Whether `Pole` belongs is a name judgement, not checked in game.
- **`find` and `ui-find` share one matching loop over different indexes.** `find` streams the asset index's rows, and `ui-find` reads the per-block UI indexes; the loop that picks the matching entries is the one helper. Rejected: a second loop beside `ui-find`, which the task forbids.
- **A fish without a fitted body is drawn as one standard stand-in, whatever its category.** The first version spread three invented bodies over the categories by the category's tag id modulo three, which no table states, so those bodies go. The category stays in the record for per-category silhouettes, which a fit can give once a source holds one. Rejected: keeping the three bodies under any rule the dump does not state.
- **The water's ripple normal is one node that the water and the fishing rings both read.** It was lifted out of the water material with its expressions unchanged, so the water draws as before. Rejected: a second copy in the ring's kit. The check is the parity compare of the login references and `windrise-statue-day`, the one scene that mounts the water (`World/Windrise`), at the commit before the lift and at HEAD: login dawn-title 10.85 and 10.85, day-title 13.31 and 13.31, door 13.40 and 13.40, door-recording 17.26 and 17.26, door-session 12.28 and 12.28, night-title 9.42 and 9.42, and windrise-statue-day 26.02 and 26.03 (26.00 on a second run at HEAD). login-screen-dusk reads 20.04 and 20.52 before the lift and 20.31 and 20.18 after: two runs of one commit differ by 0.48, so the dusk frame's own spread is what moves, not the lift.
- **The rod is held at the character's feet plus a fixed height, not at a hand bone.** The rig's hand is not read here, so the height is a constant, and the rod turns to lie along the line toward the lure. Rejected: reading the hand bone, which needs the character's rig, not in this change's reach.
- **The reel's pieces are drawn in Windrise only.** Windrise is the one region whose ground the scene's heights read, so the fish, rod, float and splash mount there. Rejected: mounting them in every region before each region's ground is read, which would place them on the wrong height. Each other region waits on its own ground.

### Key files

| File                                                                         | Role                                                                    |
| :--------------------------------------------------------------------------- | :---------------------------------------------------------------------- |
| `scripts/src/models/genshinAssets/shared/DerivedAssetComponent.ts`           | The enum gains `animals` and `fishing`                                  |
| `scripts/src/services/genshinAssets/shared/DerivedAssetComponentMap.ts`      | Each component's name patterns, clip pattern and world screen           |
| `scripts/src/services/genshinAssets/fit/DerivedAssetFitMap.ts`               | The family's fits, registered beside the existing ones                  |
| `scripts/src/services/genshinAssets/commands/genshinAssetsCommand.ts`        | Gains `bounds`, `motion` and `find`                                     |
| `scripts/src/services/genshinAssets/commands/fishingCommand.ts`              | Publishes the fishing dataset, which gains the fishing-area placements  |
| `scripts/src/services/genshinAssets/commands/namecardsCommand.ts`            | The precedent for the named-icon export interface art's task 1.1 builds |
| `scripts/src/services/genshinAssets/namecards/exportNamecards.ts`            | The precedent's export, which that named-icon command follows           |
| `scripts/src/services/genshinAssets/fishing/toFish.ts`                       | The fish record's reader, which takes the codex model                   |
| `scripts/src/services/genshinAssets/scene/writeWitnessLayout.ts`             | The placements the fishing dataset reads                                |
| `scripts/src/services/genshinParity/commands/traceCommand.ts`                | Traces each exported icon into a path                                   |
| `scripts/src/services/genshinParity/commands/stillCommand.ts`                | The live-game still, beside the new frame command                       |
| `scripts/src/services/genshinParity/reference/cutRecordingFrame.ts`          | The existing cut at a recording's second, which the frame command calls |
| `scripts/src/services/genshinParity/shared/ParityReferenceMap.ts`            | The fishing screen's reference: its source second and its backdrop      |
| `packages/genshin-world/src/services/fishing/computeFishingInteractables.ts` | The points the ripples mark                                             |
| `packages/genshin-world/src/components/Fishing/Screen/Index.vue`             | The reel screen gains the challenge panel and its words                 |
| `packages/genshin-engine/src/nodes/createWaterMaterial.ts`                   | The water ripple node the cast's rings reuse                            |
| `packages/genshin-engine/src/kits/architecture/createBoxesGeometry.ts`       | A box generator the family's stand-ins are built from                   |
| `packages/genshin-engine/src/kits/architecture/createLatheStackGeometry.ts`  | A stacked-lathe generator the family's stand-ins are built from         |
| `packages/genshin-interface/src/components/InteractionPrompts/Index.vue`     | The prompt's icon takes a traced glyph                                  |
| `packages/genshin-text/src/generated/text/English.json`                      | The four challenge keys                                                 |
| `packages/genshin-world/src/generated/gameDataLock.json`                     | Moves on each publish                                                   |
| `openspec/changes/genshin-roadmap/tasks.md`                                  | Gains the `Asset:` lines the art gaps need                              |

```text
packages/genshin-engine/src/kits/fishing/
  createFishGeometry.ts        the one standard fish stand-in (F1)
  createRodGeometry.ts         the tapered rod (F2)
  createFloatGeometry.ts       the float (F3)
  createSplashGeometry.ts      the bite's rings and spray (F4)
packages/genshin-engine/src/kits/props/
  createPropStandInGeometry.ts one stand-in per fishing-area prop (P1), on the props kit's outline builder
```

### Sources

- [AnimeStudio](https://github.com/Escartem/AnimeStudio): the exporter the install's blocks are read through, as the derived-assets page cites it.
- [The fishing reel recording](https://www.youtube.com/watch?v=iKr-nF1P7xQ): the English PC client's reel, the source of the fishing screen's reference frame and of the cast and strike frames task 5.3 cuts.
