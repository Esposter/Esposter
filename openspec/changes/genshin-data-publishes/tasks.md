# Genshin Data Publishes

Each task is done when its slice is published (the `genshin-data` skill), its reader reads the record, and the hand-kept copy is deleted. Easiest first.

## 1. A field the builder already reads

- [x] 1.1 Drop `characterIds` from the published `gcg/deck` records: the builder stops writing them, the publish runs, and `gcgDeckSchema.ts` (~line 33) stops stripping them. Verify: the gcg deck suites, with no strip left.
- [x] 1.2 Rename the `home/areas` record's `exterior` flag to `isExterior` in the scripts builder, publish, and rename `HomeArea.ts`'s field in the same commit. Verify: the home suites.
- [x] 1.3 Carry the level a namecard unlocks at in the friendship slice, and read it where `friendship/constants.ts` (~line 2) holds it. Verify: the friendship suites.
- [x] 1.4 Carry the fishing material id (`MaterialExcelConfigData` 220026) and main quest id (70661) in the fishing slice, read where `fishing/constants.ts` (~lines 22 and 26) holds them. Verify: the fishing suites.

## 2. A record the builder gains

- [ ] 2.1 Publish the map subareas' `nameTextId`s with the map's areas, read where `map/constants.ts` (~line 48) holds them. Verify: the map suites.
      Waiting: not started; the six subarea offsets in `map/constants.ts` are measured from the reference ink, and the six nameTextIds appear only in `WorldAreaConfigData.json`, so the offsets are in no dump table. Next: publish the nameTextIds with the areas and keep the offsets beside them.
- [x] 2.2 Publish the forging talent rows with `genshin:assets forging`, read where `AvatarIdForgeTalentMap` holds them. Verify: the forging suites.
- [x] 2.3 Publish the reputation function ids as a dataset member, read where the reputation screen's function-id map holds them. Verify: the reputation suites.
- [x] 2.4 Publish the level coefficient records (character and enemy level multipliers, rows 58 to 100, and the dump's `playerShieldLevelCo`), read where `CharacterLevelMultiplierMap`, `EnemyLevelMultiplierMap` and `CrystallizeShieldHealthMap` hold them. Verify: a test named after the scenario "A level coefficient is read from its published record", and the combat and shield suites.

## 3. A value the dump settles

- [x] 3.1 Settle Sucrose's absorbed-element field duration (talent 436's data against gcsim's 10 seconds) and Tartaglia's Hydrospout interval (gcsim's 3.9 seconds against the game's 4) from the dump, in each kit's design, as the roadmap's "Kit values a source contradicts" item does. Verify: the two kit suites.

## 4. The level coefficient records' boundary

- [x] 4.1 Decide where `levelCoefficientTables` is validated: in `readStatTables.ts`, as now, with `RawStatTables.levelCoefficientTables` kept as `unknown` like its siblings and `parseStatTables` validating it too, or with the typed field left as is and the type's comment saying the field is validated before the record is built. Verify: the decision is written into `openspec/specs/genshin/character-attributes/design.md` before the code moves.
- [ ] 4.2 Apply the decision, so the type and the parse agree and `RawStatTables` is uniform. Verify: the `genshin-world` tests for `readStatTables` pass, and a test feeding an invalid coefficient table through `parseStatTables` fails with the schema's error.
