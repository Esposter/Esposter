## 1. Activation

- [x] 1.1 Refuse Activate when all six constellations are active or no Stella Fortuna is held. Verify: tests named after the scenarios 'Activate is disabled with no Stella Fortuna held' and 'Activate is disabled when all of the set's constellations are active', seen failing first.
- [x] 1.2 Activate the next constellation and spend one Stella Fortuna when Activate is pressed. Verify: a test named after the scenario 'Activate makes the next constellation active and spends one Stella Fortuna', seen failing first.
- [x] 1.3 Add each wish's Stella Fortuna to its characters as the draw lands. Verify: a test named after the scenario 'a duplicate draw adds its Stella Fortuna to the character at once', seen failing first.

## 2. Constellation effects

- [ ] 2.1 Write each constellation's switch in its character's kit module, applying only when active. Verify: tests named after the scenarios 'an active constellation's switch changes its character's kit' and 'an inactive constellation changes nothing', seen failing first. Built: Zhongli's Constellation 6 (Chrysos), in `zhongliKit.ts`. Left: under a hundred switches across the kit modules, which each module's comments name as not built; those waiting on a primitive the engine lacks are listed in design.md under "Switches waiting on a primitive". A kit module that names a constellation's unbuilt mechanic does so in a comment beside the function it concerns.

## 3. Traveler's sets

- [x] 3.1 Choose the Traveler's element set from the resonated statue and unlock each set by its source. Verify: tests named after the scenarios 'the Traveler's set follows the resonated statue's element' and 'a Traveler set stays locked until its source is done', seen failing first.

## 4. Wish showing

- [x] 4.1 Show the Stella Fortuna each draw brings on its result card. Verify: a test named after the scenario 'a duplicate's result card shows its Stella Fortuna', seen failing first.
- [x] 4.2 Show the Masterless Stella Fortuna a five-star past six copies brings on its result card. Verify: a test named after the scenario 'a five-star past six copies' result card shows its Masterless Stella Fortuna', proven failing with its fix reverted (the `testing` skill's regression proof).

## 5. Gate constants through the shared kit constants

- [x] 5.1 The six gate names (`ASCENSION_1`, `ASCENSION_4`, `CONSTELLATION_1`, `CONSTELLATION_2`, `CONSTELLATION_4`, `CONSTELLATION_6`) are defined only in `packages/genshin-world/src/services/kit/constants.ts`, and the character kit modules import them from there. Verify: `grep -rnE "const (ASCENSION_1|ASCENSION_4|CONSTELLATION_1|CONSTELLATION_2|CONSTELLATION_4|CONSTELLATION_6)\s*[:=]" packages/genshin-world/src` finds only `services/kit/constants.ts`.

## 6. Values the records lack (Part 2, not published)

Nothing below is published yet, so the hosted lock is unchanged. Each item is one overlay entry set, a `genshin:assets kits --only <avatar id> --dry-run` that confirms only its keys change, then a publish (`pnpm -C scripts genshin:assets kits --only <avatar id>`, its R2 keys read from the infrastructure's ESC environment into that one command, as the `security` skill says), then the whole `packages/genshin-world` suite and `pnpm -C scripts genshin:data verify`, committed with the lock. Run `git pull --rebase` immediately before each publish.

- [ ] 6.1 Freminet (avatar 10000085): Pressurized Floe's Pers Time stance. Its frost and pressure multipliers are proud skill group 8532 indices 2 to 10, the stance's entries in `packages/genshin-world/src/data/kits/freminet.json`, with the stance key chosen against `KitStanceRecord` (`packages/genshin-world/src/models/kit/record/KitStanceRecord.ts`) since no key exists yet. Then Constellations 1 and 2, which act on the stance's pressure attacks and the Energy each unleashed Shattering Pressure restores (`openspec/specs/genshin/kits/freminet/design.md`, Not built). Verify the record's keys against gcsim `internal/characters/freminet/skill.go` and the 8532 rows in the game dump before the dry run.
- [ ] 6.2 Clorinde (avatar 10000098): Last Lightfall's Bond of Life gain. The game dump's proud skill group 9839 index 1 is 0.66 at level 1, matching gcsim `burstBOL` (`internal/characters/clorinde/zz_clorinde.dm.go` line 388) and gcsim's ModifyHPDebtByRatio at `burst.go` line 56. Add `"parameters.lastLightfallBondOfLifeGain"` to her entry in `CharacterIdSlotHitLabelsMap` (`scripts/src/services/genshinAssets/kits/tables/CharacterIdSlotHitLabelsMap.ts`) with `combatTalent` ElementalBurst and the burst label, which must be confirmed against the published TalentLabels text before the dry run, then the overlay `parameters.lastLightfallBondOfLifeGain: { "source": "Tables" }` in `packages/genshin-world/src/data/kits/clorinde.json`. The kit then reads it; the design's Not built entry for the gain (`openspec/specs/genshin/kits/clorinde/design.md`) moves to Decisions when it lands.
- [ ] 6.3 Arlecchino (avatar 10000096, `packages/genshin-world/src/data/kits/arlecchino.json`, design in `openspec/specs/genshin/kits/arlecchino/design.md`): the directive debt and the Masque table, then Constellation 1. Her overlay holds only `skill.hits` today. Start from `openspec/specs/genshin/kits/arlecchino/design.md` Not built and gcsim `internal/characters/arlecchino/`, the same way as 6.2.

## 7. Other unbuilt constellation blockers (not yet scoped)

- [ ] 7.1 Kinich's Constellation 2 Dendro RES cut reaches no enemy because the record gives his Elemental Skill no hits (`packages/genshin-world/src/data/kits/kinich.json`). Its skill hits are a value the record lacks; once published, the cut in `kinichKit.ts` reaches enemies with no code change.
- [ ] 7.2 Each `not built` mechanic named in the kit design files whose blocker is a value rather than a hook is listed under its own kit's design; this task is to sweep them into sections 6 and 7 when a builder picks up the next value.
- [ ] 7.3 Build the whole mechanisms the remaining switches wait on, one character at a time, Linnea's empty kit first, then Mizuki, Zibai, Lohen, Mavuika, Odette and Sigewinne. Each starts from its kit's design page under Not built.
- [x] 7.4 Settle whether Constellation 6 of Xiao counts across separate plunges. The game words it as two opponents hit by his Plunge Attack, while the kit counts any two plunge hits while Bane of All Evil stands. Read gcsim `xiao/cons.go` at the pinned version first. Verify: `design.md` records the answer in its Decisions, with the gcsim reading it rests on, and then a test named after the scenario that answer gives, written first and seen failing in Xiao's kit test. Tests: 'Hits from separate plunges do not add up' and 'A collision during a fall does not count', and 'The second plunge hit resets the skill's cooldown' and 'Plunge hits in the 1.2 seconds after a reset count for nothing'. Settled: one Plunge Attack's hits count, never two plunges' together, as gcsim queues its count per plunge.
