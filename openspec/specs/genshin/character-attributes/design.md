# Character attributes

Every number the character screen's Attributes tab shows is computed the way the game computes it, from the game's own tables. A character's Max HP, for one, is its base HP grown along a curve to its level, plus what its ascension phase adds, raised by every HP percentage it carries, plus every flat HP. `genshin-world` holds the tables as data, loaded only once the world needs them, and the sum as a pure function.

## How it works

```mermaid
flowchart LR
  DUMP["The dump's game tables, outside the repository"] -->|"genshin:assets stats"| TABLES["buildStatTables: the stat tables"]
  TABLES -->|"published under stats/ keys"| HOSTED["The hosted game data"]
  HOSTED -->|"readStatTables, fetched by key as the world starts"| STAT_TABLES["StatTables: each table by id or name"]
  STAT_TABLES -->|"the roster"| CREATE["createCharacter"]
  CREATE --> CHARACTER["A Character: level, ascension, weapon, artifacts"]
  CHARACTER --> LINES["getCharacterAttributeLines"]
  STAT_TABLES -->|"handed to the character screen"| LINES
  LINES -->|"every attribute line it carries"| SUM["computeCharacterAttributes"]
  SUM --> ATTRIBUTES["The character's attributes"]
```

### The tables

- **The data keeps the game's shapes.** A `CharacterData` is a character of the roster by the game's id: its element, its weapon type, its rarity, its region, its body, the weapon it comes with, the attributes that grow with its level, its ascension phases and the attributes every level of it starts with (5% CRIT Rate, 50% CRIT DMG and 100% Energy Recharge; `{data-root}/genshin-parity/text/ExcelBinOutput/AvatarExcelConfigData.json`: `critical` 0.05 in every row but the crossbow forms the roster leaves out, and `criticalHurt` 0.5 and `chargeEfficiency` 1.0 in every row). A `WeaponData` is a weapon's growth and phases, an `ArtifactSetData` a set's bonus at each piece count, its attributes and the numbers its effect in combat reads from the set's affix (`paramList`, its trailing zeros cut), and an `ArtifactMainAffixCurve` what a main affix gives at a rarity and each level from +0.
- **Every name is the game's own.** `Attribute`, `BodyType`, `WeaponType`, `ArtifactSlot` and `Element` take the game's own ids as their values (`FIGHT_PROP_BASE_HP`, `BODY_GIRL`, `EQUIP_BRACER`, `Fire`; in `{data-root}/genshin-parity/text/ExcelBinOutput/`: `FIGHT_PROP_BASE_HP` as a `textMapId` in `ManualTextMapConfigData.json`, `BODY_GIRL` as a `bodyType` in `AvatarExcelConfigData.json`, `EQUIP_BRACER` as an `equipType` in `ReliquaryExcelConfigData.json`, `Fire` as a `costElemType` in `AvatarSkillExcelConfigData.json`), so a table parses straight into them, and the game's own name for each attribute the game names is filed under the same id in its text ([game text](../game-text/design.md); a few of the attribute ids have no row in `{data-root}/genshin-parity/text/ExcelBinOutput/ManualTextMapConfigData.json`).
- **A character's region is the catalogue's.** The game files a character under an association, a nation's or another; the region is the [world map](../world-map/design.md)'s region the association names, the Fatui counted as Snezhnaya's as the wiki counts them, and none for the Traveler's, a visitor's or any other (the game's association in `{data-root}/genshin-parity/text/ExcelBinOutput/FetterInfoExcelConfigData.json`, `avatarAssocType`, and the map from it in `scripts/src/services/genshinAssets/stats/constants.ts`, `AssociationRegionIdMap`; the Traveler's avatars 10000005 and 10000007 hold "ASSOC_TYPE_MAINACTOR"). The Traveler has no element until they resonate with a statue, as the game's own tables leave their default skills without one (`{data-root}/genshin-parity/text/ExcelBinOutput/AvatarSkillDepotExcelConfigData.json`, the Traveler's default depots 501 and 701, whose skills carry no `energySkill`), and `packages/genshin-world/src/services/statue/computeTravelerElement.ts`'s `computeTravelerElement` returns none for an empty list of resonated statues, as the test "the Traveler holds no element before any statue is resonated with" in `packages/genshin-world/src/services/statue/computeTravelerElement.test.ts` asserts.
- **Written by one command, checked as they load.** `pnpm -C scripts genshin:assets stats` reads the tables from the dump the [game text](../game-text/design.md) is read from, keeps the curves the roster and the weapons name, and publishes each to the [hosted game data](../hosted-game-data/design.md) under its own key, `stats/characters` for the roster (`packages/genshin-world/src/generated/gameDataLock.json`), checked against the world's schema as it is built and again as the world loads it. A property no attribute names is left out and printed. The roster is the character table's formal rows that wield one of the five weapon kinds, read by `readPlayableAvatarRows` for every builder that walks the roster: from 7.1 the table also holds a crossbow, wielded only by the Traveler's discarded shooter forms, so those rows and the crossbow weapon are left out, the weapon with a printed note (`{data-root}/genshin-parity/text/ExcelBinOutput/AvatarExcelConfigData.json`, five `WEAPON_CROSSBOW` rows: 10000134, 10000135, 11000047, 11000134 and 11000135; `WeaponExcelConfigData.json` holds the crossbow weapon).
- **Fetched as the world opens, never with the package.** The tables run to hundreds of kilobytes, and the package is one bundle every page of the opening downloads, so nothing imports them. `readStatTables` fetches every table at once, each by its key from the base URL the world is given, and parses them into a `StatTables`. Each table is fetched as its raw value, the level coefficient tables among them, and `parseStatTables` checks every one against its schema before it builds the keyed maps. `RawStatTables` therefore holds every table as `unknown`, with no table checked before the parse. The world screen reads them before it opens: `packages/genshin-world/src/components/World/Screen` loads the tables and the names together, and only then makes the world, whose party's Traveler is made from the roster, and the character screen is handed the tables to sum from. A table that fails to load is logged and the world stays shut, though it still reports itself ready, as a world that cannot start does, so the host waiting on it moves on (`packages/genshin-world/src/components/World/Screen/Index.vue`: one all-or-nothing `Promise.all` load, measured as `world-gate`, gates the world, and the failure handler of that load logs the error and emits `ready`). Only the loading is asynchronous: every function over the tables takes them as an argument and runs synchronously.

### A character's attributes

- **A base grows along its curve, and its phase adds to it.** `getGrownAttributeLines` gives a character or a weapon at a level and a phase: each growing attribute's value at level 1 times its curve's multiplier at the level, and every attribute the phase adds, the earlier phases' included. A phase holds the levels from the cap before it to its own, the first from level 1, as the game ascends at a cap (`{data-root}/genshin-parity/text/ExcelBinOutput/AvatarPromoteExcelConfigData.json`, `unlockMaxLevel`): a level outside its phase is refused (`packages/genshin-world/src/services/character/getGrownAttributeLines.test.ts`).
- **Every line is summed.** `getCharacterAttributeLines` gives everything a `Character` carries: its own grown lines and starting lines, its weapon's grown lines, each artifact's main affix at its rarity and level and its minor affixes, and the bonuses of its sets (`getArtifactSetAttributeLines`, every bonus a set's worn pieces reach, so four pieces earn the two and the four piece bonus both; `packages/genshin-world/src/services/character/getCharacterAttributeLines.test.ts`, `packages/genshin-world/src/services/artifact/getArtifactSetAttributeLines.test.ts`).
- **Three are built from a base.** `computeCharacterAttributes` sums the lines by attribute, then Max HP, ATK and DEF are each the base times one plus its percentage, plus its flat. A weapon's base ATK is a line of the base like the character's own, so an ATK percentage raises both (`packages/genshin-world/src/services/character/computeCharacterAttributes.test.ts`).
- **A weapon's totals are read one way.** `getWeaponAttributeTotals` sums a weapon's grown lines at its level and phase, and the Weapons panel of the character and the Weapon screen both read their base ATK and secondary from it.
- **A caption is the game's word or empty.** `getAttributeLabel` captions an attribute in the game's words, and an attribute the label map names no caption for is captioned empty, the absence the lists leave undrawn.

A new character is `createCharacter` over the roster: level 1 in its first phase, with the weapon it comes with at the weapon's level 1, and no artifacts (`packages/genshin-world/src/services/character/createCharacter.ts`'s `createCharacter`).

## Key files

| File                                                                           | Role                                                                              |
| :----------------------------------------------------------------------------- | :-------------------------------------------------------------------------------- |
| `packages/genshin-world/src/models/character/Attribute.ts`                     | Every attribute summed, by the game's own id                                      |
| `packages/genshin-world/src/models/character/CharacterData.ts`                 | A character of the roster as the tables hold it                                   |
| `packages/genshin-world/src/models/character/Character.ts`                     | A character the player has: level, phase, weapon, artifacts and Companionship EXP |
| `packages/genshin-world/src/models/character/StatTables.ts`                    | Every table a character is made and summed from                                   |
| `packages/genshin-world/src/services/character/readRawStatTables.ts`           | The tables fetched by their keys as their raw values                              |
| `packages/genshin-world/src/services/character/readStatTables.ts`              | The raw tables parsed into a `StatTables`                                         |
| `packages/genshin-world/src/services/character/getGrownAttributeLines.ts`      | A base grown along its curve, and its phase's lines                               |
| `packages/genshin-world/src/services/character/getCharacterAttributeLines.ts`  | Every line a character carries                                                    |
| `packages/genshin-world/src/services/character/computeCharacterAttributes.ts`  | The lines summed, and Max HP, ATK and DEF built from their bases                  |
| `packages/genshin-world/src/services/weapon/getWeaponAttributeTotals.ts`       | A weapon's attribute totals at its level and phase, as its panels sum them        |
| `packages/genshin-world/src/services/character/getAttributeLabel.ts`           | An attribute's caption in the game's words, empty where the label map holds none  |
| `packages/genshin-world/src/services/artifact/getArtifactSetAttributeLines.ts` | The bonuses a set's worn pieces reach                                             |
| `packages/genshin-world/src/services/character/createCharacter.ts`             | A character as the game gives one                                                 |
| `scripts/src/services/genshinAssets/stats/buildStatTables.ts`                  | The tables read from the dump and published to the game data                      |
| `scripts/src/services/genshinAssets/stats/readPlayableAvatarRows.ts`           | The roster's rows: the formal characters of the five weapon kinds                 |

## Notes

- **The Traveler at level 90 is the run's check.** The tables hold the whole roster, every weapon and every set, and the Traveler at level 90 with a Dull Blade gives the wiki's 10,874.91 Max HP and 682.52 DEF, which a test holds every regeneration to (`packages/genshin-world/src/services/character/getCharacterAttributeLines.test.ts`).
- **A set's bonus adds only its attributes.** A bonus that waits on a condition, a 4-piece's effect in combat, adds no line (`{data-root}/genshin-parity/text/ExcelBinOutput/EquipAffixExcelConfigData.json`: each row of the fifteen sets 215001 to 215015 that names its condition in "openConfig" holds no "addProps", as lines 30331 and 30862 show, while each flat row holds one; `scripts/src/services/genshinAssets/stats/getArtifactSetDatas.ts`'s `getArtifactSetDatas` turns only "addProps" into lines); [artifact enhancement](../artifact-enhancement/design.md) says how it is answered, or the set's description alone stands until its set has one.

## Sources

- [AnimeGameData](https://github.com/DimbreathBot/AnimeGameData), a dump of the game's tables the community makes each patch: `AvatarExcelConfigData`, `AvatarCurveExcelConfigData`, `AvatarPromoteExcelConfigData`, `AvatarSkillDepotExcelConfigData`, `AvatarSkillExcelConfigData`, `ProudSkillExcelConfigData`, `FetterInfoExcelConfigData`, `WeaponExcelConfigData`, `WeaponCurveExcelConfigData`, `WeaponPromoteExcelConfigData`, `ReliquaryExcelConfigData`, `ReliquaryMainPropExcelConfigData` and `ReliquaryAffixExcelConfigData` with `ReliquaryLevelExcelConfigData`, `ReliquarySetExcelConfigData` and `EquipAffixExcelConfigData`, and `MaterialExcelConfigData` for the items that feed artifact EXP, the tables the run reads.
- [Character](https://genshin-impact.fandom.com/wiki/Character), Genshin Impact Wiki: the ascension phases, their level caps and the bonus attribute from the second.
- [Traveler](https://genshin-impact.fandom.com/wiki/Traveler), Genshin Impact Wiki: the Traveler's base HP, ATK and DEF at each level and phase, which the tables reproduce.
- [Attributes](https://genshin-impact.fandom.com/wiki/Attributes), Genshin Impact Wiki: the basic and advanced attributes and the damage bonuses.
- [Artifact](https://genshin-impact.fandom.com/wiki/Artifact), Genshin Impact Wiki: five pieces, a main affix and up to four minor affixes each.
- `{data-root}/genshin-parity/text/ExcelBinOutput/AvatarCurveExcelConfigData.json`, where level 90's HP curve is 8.349; grounds "Base attributes grow along the level curve and rise with ascension".
- `{data-root}/genshin-parity/text/ExcelBinOutput/AvatarPromoteExcelConfigData.json`, whose phases add base props; grounds "Base attributes grow along the level curve and rise with ascension".
- `{data-root}/genshin-parity/text/ExcelBinOutput/WeaponCurveExcelConfigData.json`, alike the avatar tables; grounds "Base attributes grow along the level curve and rise with ascension".
- `{data-root}/genshin-parity/text/ExcelBinOutput/WeaponPromoteExcelConfigData.json`, alike the avatar tables; grounds "Base attributes grow along the level curve and rise with ascension".
- `{data-root}/genshin-parity/text/ExcelBinOutput/AvatarSkillDepotExcelConfigData.json`, the Traveler's default depots 501 and 701, whose skills carry no `energySkill`; grounds "The Traveler has no element until it resonates with a statue".
- `{cache-root}/genshin-wiki/Page_Fatui.json`, wikitext line 13: the faction infobox's "region = Snezhnaya"; grounds the Fatui counted as Snezhnaya's under "A character's region is the catalogue's".

## Open

The open items the [spec](spec.md) also holds are listed there, not here.

- [ ] **Every Attributes-tab number is computed the way the game computes it** — no source yet: no test sums a recorded character's lines to its Attributes tab; the one capture, `{data-root}/genshin-parity/captures/character-attributes-1080.png` (Jean at level 50: Max HP 8,639, ATK 625, DEF 397), has no test. Viewed as a still, the capture shows the numbers but not how they are computed.
- [ ] **Every attribute's name is filed under its id in the game's text** — contradicted by `{data-root}/genshin-parity/text/ExcelBinOutput/ManualTextMapConfigData.json`: a few of the Attribute ids have no row there.
- [ ] **The crossbow rows are the Traveler's discarded shooter forms, from 7.1** — no source yet: the five rows' depots and bodies are the Traveler's, but the English text names no Traveler shooter form, the avatar table holds no patch version, and their name hashes have no English text in `{data-root}/genshin-dump-backup-6.6/TextMap/TextMapEN.json`.
- [ ] **The tables run to hundreds of kilobytes** — no source yet: the published stats files are not in the checkout, so only the build of `pnpm -C scripts genshin:assets stats`, measured before its publish, gives their size.
- [ ] **The Traveler's base HP, ATK and DEF match the wiki at each level and phase** — no source yet: the wiki's Traveler page is cached, but its stats are the transcluded "Character Ascensions and Stats" template (`{cache-root}/genshin-wiki/Page_Traveler.json`, wikitext line 47), which the cache does not hold.
