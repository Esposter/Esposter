# Resident schedules

The game's people keep hours. A resident stands at one spot in the day and another at night, and some are seen only at one time. The [dialogue](../dialogue/design.md) page's residents are placed in a region's data with a day spot, a night spot, or one of the two, and this page is the rule that picks the spot the world shows at the clock's minute.

## How it works

```mermaid
flowchart TD
  CLOCK["The world's clock<br/>in minutes past midnight"] --> PERIOD{"From six to seven?"}
  PERIOD -->|"yes"| DAY["The day spot"]
  PERIOD -->|"no"| NIGHT["The night spot<br/>or the day spot when none is kept"]
  PERIOD -->|"no, absent at night"| ABSENT["Absent"]
  DAY --> TARGET["The spot the clock gives, or absent"]
  NIGHT --> TARGET
  ABSENT --> TARGET
  TARGET --> SHOWN{"Different from the spot shown, and in view?"}
  SHOWN -->|"yes"| HELD["The spot shown holds"]
  SHOWN -->|"no"| MOVED["The spot the clock gives is shown"]
```

- **Two spots by the hour.** `computeResidentSpot` returns the day spot from six in the morning until seven at night and the night spot the rest of the day (`packages/genshin-world/src/services/resident/computeResidentSpot.ts`, with the hours in `packages/genshin-world/src/services/resident/constants.ts`). A resident with no night spot keeps their day spot through the night, and is absent at night only when the data sets `absentAtNight`. A resident with no day spot is absent in the day, so is neither drawn nor offered as a talk then (`packages/genshin-world/src/services/resident/computeResidentSpot.ts`).
- **Held while in view.** `computeShownResidentSpot` keeps the spot a resident stands at while the spot the clock now gives differs and the resident is in view, and moves them once they are out of view (`packages/genshin-world/src/services/resident/computeShownResidentSpot.ts`). An absence is treated as a spot, so a resident who appears or disappears at the turn does so out of view too.
- **Read each frame.** `useResidentSpots` runs each frame in the world: it reads the clock's minute, tests each resident's ground point against the camera's frustum in world coordinates, and replaces its map of shown spots only when one changed (`packages/genshin-world/src/composables/world/windrise/useResidentSpots.ts`). A resident is placed the first frame they are in the data, and one whose region leaves reach is dropped, so they are placed afresh on return (`packages/genshin-world/src/composables/world/windrise/useResidentSpots.ts`). Each spot's ground height is read the first time the spot is tested and cached on the spot, and every cached height is read again once the world hands over a new ground function, since that function changes identity when a height it gives may have changed (`getCurrentGroundHeight` in `packages/genshin-world/src/components/World/Windrise/Index.vue`).
- **Vendors by their hours.** `checkIsVendorHourOpen` opens a city vendor's shop only in the hours the code gives (`packages/genshin-world/src/services/shop/checkIsVendorHourOpen.ts`, with `DAY_VENDOR_SHOP_IDS` in `packages/genshin-world/src/services/shop/constants.ts`): Draff's and Brook's from six in the morning until seven at night (`{cache-root}/genshin-wiki/Page_Draff.json` line 20, where he sells "during the day (06:00 – 19:00)"; `{cache-root}/genshin-wiki/Page_Brook.json` line 13, where she can be found from 06:00 – 19:00), and every other vendor's at any hour: Blanche's and Sara's pages say their shops are open all day (`{cache-root}/genshin-wiki/Page_Blanche_(Mondstadt).json` line 21, `{cache-root}/genshin-wiki/Page_Sara.json` line 18), and the rest give no hours. The world's talk opens a dialogue in place of a shop outside them, as it does for a Souvenir Shop still closed (`packages/genshin-world/src/services/shop/checkIsVendorShopOpen.ts`), and no shop opens before the world's clock is read (`packages/genshin-world/src/composables/world/session/useWorldTalks.ts`).
- **Consumers read the shown spot.** The world screen's prompts list a resident at their shown spot, and the quest's navigation marker points at it (`packages/genshin-world/src/components/World/Session/Index.vue`, `packages/genshin-world/src/composables/world/session/useWorldQuestTargets.ts`, `packages/genshin-world/src/services/quest/findQuestTargetPosition.ts`), so a resident absent at this hour is neither a prompt nor a marker.

## Where the residents come from

`pnpm -C scripts genshin:assets residents` writes the residents of each region the official map fitted to the scene into its region data, from the NPCs the [scene group record](../scene-groups/design.md) places, in their groups' order (`scripts/src/services/genshinAssets/residents/writeResidents.ts`). Each is placed in the region of the nearest mapped point, carried into the region's own axes round Windrise's oak, and filed under the catalogue area whose outline holds its place (`findAreaAt`), or, where no outline holds it, under the area of the nearest landmark only when that area's outline lies within the world's reach of the place (`REGION_REACH`, `checkIsOutlineInReach`); a resident no area is in reach of is not written and is counted in the report (`scripts/src/services/genshinAssets/residents/findResidentAreaId.ts`). A label is the area a resident belongs to, so a landmark nearer across an outline's edge never files it. The NPC's name is the text id of its row in the game's NPC table. Reputation is NPC `1663`, whose billboard icon is "UI_NPCTopIcon_Reputation" (`{data-root}/genshin-parity/text/ExcelBinOutput/NpcExcelConfigData.json`), and Hertha keeps that point: her name's text id 2945467501 reads Hertha in `{data-root}/genshin-parity/text/TextMap/TextMap_MediumEN.json`, and the region data marks her `keepsReputation` (`packages/genshin-world/src/data/regions/mondstadt.json`). Its talk is its standing talk where the talk table gives it one, the talk F begins on it whatever the quests hold ([dialogue](../dialogue/design.md)), and otherwise the lowest-numbered talk the dialog table has it speak in (`scripts/src/services/genshinAssets/residents/writeResidents.ts`). An NPC with neither is left out, since the schema needs a talk (`scripts/src/services/genshinAssets/residents/joinResidents.ts`). The NPC a crafting bench stands for is left out too: its member is found in the bench's scene group by [findCraftingBenchMember](../../../../scripts/src/services/genshinAssets/crafting/findCraftingBenchMember.ts), the same member the bench's place is built from, so the bench is never a resident (`scripts/src/services/genshinAssets/residents/joinResidents.ts`).

```mermaid
flowchart TD
  BIRTH["The scene group record's placed NPCs"] --> REGION{"Within reach of a mapped point of a fitted region?"}
  REGION -->|"no"| OUT["Left out, counted"]
  REGION -->|"yes"| FIRST{"First place of this NPC in the region?"}
  FIRST -->|"no"| REPEAT["Left out, counted"]
  FIRST -->|"yes"| TALK{"The NPC has a name and a talk?"}
  TALK -->|"no"| SKIP["Left out, counted"]
  TALK -->|"yes"| DAY["A resident<br/>its place the day spot"]
  DAY --> DATA["The region's residents in its data"]
```

The record's NPCs are filled from the dump's NPC births, which give one place for most residents (the resident entries in `packages/genshin-world/src/data/regions/*.json` mostly name an NPC with one birth in `{data-root}/genshin-dump-backup-6.6/BinOutput/Scene/SceneNpcBorn/scene3_npcborn.json`, line 3), so most have a day spot and no night spot, and stand at their day spot through the night (`packages/genshin-world/src/data/regions/*.json`: every resident there carries a `day` spot, and none a `night` one). Most of the game's people stand in one place day and night, so absence is recorded only where the data says so, as `absentAtNight` (no resident in `packages/genshin-world/src/data/regions/*.json` carries it). A resident the record places more than once in a region is the same NPC at nearly the same spot rather than a day and a night, so only its first place is kept (`scripts/src/services/genshinAssets/residents/joinResidents.ts`). The wiki gives a resident's daytime and nighttime location as gallery pictures captioned by the hour, not as text naming a place, so no place is matched to a night spot from it. The join takes night spots by NPC id from `RESIDENT_NIGHT_SPOT_MAP`, which is empty until a position is read for each NPC, so no resident gains one yet (`scripts/src/services/genshinAssets/residents/constants.ts`; no resident in `packages/genshin-world/src/data/regions/*.json` has a `night` spot). A shopkeeper or keeper the births do not hold is placed at the scene's building point of her shop or service: `BUILDING_NPC_ID_MAP` names each point's id and its NPC, and Hertha keeps the point named Reputation through `REPUTATION_KEEPER_NPC_ID_MAP` (`scripts/src/services/genshinAssets/residents/constants.ts`, where `Reputation` is NPC `1663`; `scripts/src/services/genshinAssets/residents/writeResidents.ts` looks both maps up). Each such place is an estimate of the NPC's standing place, provisional until the scene's group export places them.

## Key files

| File                                                                        | Role                                                                                 |
| :-------------------------------------------------------------------------- | :----------------------------------------------------------------------------------- |
| `packages/genshin-world/src/models/world/Resident.ts`                       | A resident with an optional day spot, night spot and explicit absence at night       |
| `packages/genshin-world/src/models/world/ResidentSpot.ts`                   | One spot: its ground point and the way it faces                                      |
| `packages/genshin-world/src/services/resident/computeResidentSpot.ts`       | The spot the clock gives at a minute, or none                                        |
| `packages/genshin-world/src/services/resident/computeShownResidentSpot.ts`  | The spot shown, held while the resident is in view across a change                   |
| `packages/genshin-world/src/composables/world/windrise/useResidentSpots.ts` | The shown spot of each resident, read each frame from the clock and the camera       |
| `packages/genshin-world/src/services/shop/checkIsVendorHourOpen.ts`         | The hours a city vendor's shop is open, from the wiki's pages                        |
| `packages/genshin-world/src/components/World/Windrise/Index.vue`            | Holds the residents' spots and exposes them to the world screen                      |
| `packages/genshin-world/src/components/World/Session/Index.vue`             | Hands the residents at their shown spot to the HUD, which lists them as talk prompts |
| `packages/genshin-world/src/services/quest/findQuestTargetPosition.ts`      | A quest target resident's shown spot, for the navigation marker                      |
| `scripts/src/services/genshinAssets/residents/writeResidents.ts`            | `genshin:assets residents`, joining the record's NPCs to names, talks and regions    |
| `scripts/src/services/genshinAssets/residents/joinResidents.ts`             | The join: one resident per NPC per region, and what was left out                     |
| `packages/genshin-world/src/data/regions/<region>.json`                     | Each fitted region's residents, written by the generator beside its landmarks        |

## Sources

- [NPC](https://genshin-impact.fandom.com/wiki/NPC), Genshin Impact Wiki: open-world residents with their daytime and nighttime locations.

## Open

- [ ] **Most of the game's people stand in one place day and night** — no source yet: the NPC page (`{cache-root}/genshin-wiki/Page_NPC.json`) gives no residents' hours, so no count by hour is checked; a count over the per-NPC pages' Daytime and Nighttime galleries would settle it.
- [ ] **The game's residents stand at one spot by day and another by night** — needs a recording: Draff's location gallery names a Nighttime picture, "NPC Location Draff Nighttime.png" (`{cache-root}/genshin-wiki/Page_Draff.json` line 37), which is not on disk, and the dump gives no night spot for any resident (`RESIDENT_NIGHT_SPOT_MAP` is empty).
- [ ] **The wiki gives a resident's daytime and nighttime location only as gallery pictures captioned by the hour** — contradicted by `{cache-root}/genshin-wiki/Page_Draff.json` lines 35 and 37: its location gallery is captioned "(Daytime)" and "(Nighttime)", not by the hour.
- [ ] **The rest of the city vendors give no hours** — no source yet: the NPC page gives no vendor's hours, and no other vendor's wiki page is in the cache.
- [ ] **A repeated placement is the same NPC at nearly the same spot** — no source yet: no distance between an NPC's repeated births is recorded in the repo or under `{data-root}`; a script that prints the distance between an NPC's places in the scene group record would settle it, and none exists.
- [ ] **A city vendor's shop is open only in the hours its wiki page gives** — no source yet beyond four vendors: Draff's, Brook's, Blanche's and Sara's pages agree with it, and no other vendor's page is in the cache.
- [ ] **A resident the game shows only by day is marked absent at night** — no source yet that a generated resident is marked: the wiki has Brook found only from 06:00 to 19:00 (`{cache-root}/genshin-wiki/Page_Brook.json` line 13), but no region holds her as a resident, and no generator or data file sets `absentAtNight` (only `packages/genshin-world/src/models/world/Resident.ts` and `packages/genshin-world/src/services/resident/computeResidentSpot.ts` read it).
- [ ] **Snezhnaya has no residents until its other areas have outlines** — the interactive-map fit of Snezhnaya gives the writer one resident, 7418. No outline holds its place, and the nearest landmark's area (everfrozen-earth, the only Snezhnaya area with an outline) lies beyond the world's reach of it, so the writer leaves 7418 out and reports it, and Snezhnaya's region file keeps no residents. The writer files them once the other four areas have outlines.
