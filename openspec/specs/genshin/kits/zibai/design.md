# Zibai

Zibai's kit is its record and one behaviour module, `createZibaiKitBehaviour` (`packages/genshin-world/src/services/kit/characters/zibaiKit.ts`), avatar 10000126. gcsim has no folder for Zibai at v2.47.2 (`{cache-root}/gcsim-v2.47.2/internal/characters/` holds the other characters' folders, skirk, bennett and keqing among them), so Zibai's record follows [the kits index](../README.md).

## Decisions

- **Zibai is a one-hand sword user.** Her "weaponType" in the installed game's avatar table is "WEAPON_SWORD_ONE_HAND" (`{data-root}/genshin-dump-backup-6.6/ExcelBinOutput/AvatarExcelConfigData.json`, avatar 10000126).
- **Her Lunar Phase Shift stance's normal and charged attacks borrow their hitmarks and areas from Skirk's stance `sevenPhaseFlash` (its donor paths in `packages/genshin-world/src/data/kits/zibai.json`), a one-hand sword stance.** Its first four normal attacks have one, one, two and two hits, as Zibai's do (her 3-Hit A and B, and her 4-Hit with its Additional, `{cache-root}/genshin-wiki/Category_Zibai_Talents.json`, the Heaven and Earth Made Manifest page; "attackSkillHitmarks" at `{cache-root}/gcsim-v2.47.2/internal/characters/skirk/attack.go` line 27), and its charged attack has three hits ("chargeSkillHitmarks" at `{cache-root}/gcsim-v2.47.2/internal/characters/skirk/charge.go` line 19), of which Zibai's two take the first two ([Skirk's kit](../skirk/design.md) cites both files). Provisional.
- **Spirit Steed's Stride borrows its two hits from Bennett's sword hold, which has two hits.** No sword stance carries a skill, so the skill takes that hold (10000032, 98 frames from `{cache-root}/gcsim-v2.47.2/internal/characters/bennett/skill.go` line 37, and two hits in each of its two levels, lines 16 to 17; its 0.5-second minimum has no gcsim line, see Provisional constants). The hold is a shape match only, since Spirit Steed's Stride is a skill, not a hold. Provisional.
- **The Lunar Phase Shift hits are Geo, as the cached wiki text reads them** (`{cache-root}/genshin-wiki/Category_Zibai_Talents.json`, the Heaven and Earth Made Manifest page): normal and charged attacks convert to Geo DMG, and Spirit Steed's Stride deals two instances of Geo DMG, the second Lunar-Crystallize.
- **Zibai's base attacks and charged attack keep Keqing's hitmarks and areas, shape-checked.** Her normal attacks (up to four rapid strikes) and charged attack (two rapid sword strikes, as the Golden Blade's Petaled Touch text in `{cache-root}/genshin-wiki/Category_Zibai_Talents.json` gives them) carry Keqing's wording (up to five rapid strikes; two rapid sword strikes, Yunlai Swordsmanship's text in `{cache-root}/genshin-wiki/Category_Keqing_Talents.json`), so Keqing's donor holds, with five entries for the normal attacks (`{cache-root}/gcsim-v2.47.2/internal/characters/keqing/attack.go` line 16) and two hits for the charged attack (`{cache-root}/gcsim-v2.47.2/internal/characters/keqing/charge.go` line 16) ([Keqing's kit](../keqing/design.md) cites the files). Her burst is the Jadelight Canopy, two Geo instances, and Keqing's burst is an AoE of several instances (`{cache-root}/gcsim-v2.47.2/internal/characters/keqing/burst.go` lines 45 and 50), so the form matches; the wiki gives the canopy no geometry, so its burst's geometry stays provisional (see Provisional constants).
- **Her burst's second instance is Lunar-Crystallize, from the cached wiki's Jadelight Canopy text** (`{cache-root}/genshin-wiki/Category_Zibai_Talents.json`: two Geo instances, the second Lunar-Crystallize Reaction DMG).
- **Zibai's burst reads its "Skill 1-Hit DMG" and "Skill 2-Hit DMG" labels, one hit each** (`scripts/src/services/genshinAssets/kits/tables/CharacterIdSlotHitLabelsMap.ts`'s entry for `10_000_126`, its `burst` labels).
- **Zibai's plunges and collision borrow Bennett's hitmarks and areas, as `NoActionFile`** (`{cache-root}/gcsim-v2.47.2/internal/characters/bennett/plunge.go`: low plunge hitmark 36, high 38, collision 30). The plunges' timing is provisional (see Provisional constants).
- **Her shift's entry, Phase Shift Radiance and Spirit Steed's Stride are built.** Heaven and Earth Made Manifest enters the Lunar Phase Shift for her record's seconds, which the cached wiki text gives as at most 15s (`{cache-root}/genshin-wiki/Category_Zibai_Talents.json`). The shift gains 10 Radiance a second, 5 for a normal attack once every half second, and 35 for each nearby Lunar-Crystallize while Ascendant Gleam holds, once every four seconds (the same text). Spirit Steed's Stride spends 70 of it, resets that Moonsign cooldown, and the fourth Stride ends the shift. A Stride with less than 70 Radiance does not start, its action's start gate refusing it. Spirit Steed's Stride costs no cooldown in the shift: gcsim v2.47.2 has no Zibai to read one from, so Radiance alone gates it, and the cooldown Heaven and Earth Made Manifest left running on the party does not hold it back.
- **The fourth normal attack's extra instance is built, gated by Ascendant Gleam.** The stance's fourth strike keeps its second hit, the Additional DMG the record and the label map already carry, and that hit lands only while the team is at Ascendant Gleam, through its landing condition, which reads the same Moonsign check as her Radiance. The cached wiki text describes that hit as the extra Geo instance (`{cache-root}/genshin-wiki/Category_Zibai_Talents.json`: the fourth attack deals an additional instance of Geo DMG).
- **The second instance of Spirit Steed's Stride is Lunar-Crystallize.** Its hit's `lunarReactionType` is `LunarCrystallize`, from the cached wiki text, which says the second instance is Lunar-Crystallize Reaction DMG (`{cache-root}/genshin-wiki/Category_Zibai_Talents.json`, the Heaven and Earth Made Manifest page). The hit keeps its Geo element, and its scaling stat is not read yet.
- **Constellation 2 reads the shift, not the reaction's element.** From Constellation 2, a Lunar-Crystallize reaction any party member triggers while Zibai's Lunar Phase Shift stands raises that reaction's DMG by 30%, the 0.3 from the table's paramList, as `getPartyReactionBonus` in `packages/genshin-world/src/services/kit/characters/zibaiKit.ts` gives it. Outside the shift nothing is added.

```mermaid
flowchart TD
    A["Lunar Phase Shift"] -->|"10 a second, 5 per normal attack"| B["Radiance"]
    C["Nearby Lunar-Crystallize"] -->|"35 once every 4 seconds, while Ascendant Gleam holds"| B
    B --> D{"At least 70 Radiance?"}
    D -->|"yes, spends 70 and resets the Moonsign cooldown"| E["Spirit Steed's Stride"]
    D -->|"no"| F["Stride does not start"]
    E -->|"fourth Stride"| G["Shift ends"]
```

## Provisional constants

- **Bennett's 0.5-second minimum for the hold borrowed by Spirit Steed's Stride is open.** No gcsim line gives it (`{cache-root}/gcsim-v2.47.2/internal/characters/bennett/skill.go` has no hold seconds, and its line 18 gives 0.5 as an offset, not a minimum), and no cached source does.
- **The plunges' timing is open.** The design takes Bennett's plunge timing (`{cache-root}/gcsim-v2.47.2/internal/characters/bennett/plunge.go`, low hitmark 36), as the [kits index](../README.md#how-a-kit-is-read) gives a plunge with no gcsim file, and Keqing's (`{cache-root}/gcsim-v2.47.2/internal/characters/keqing/plunge.go`, low hitmark 46) is the other reading. Both gcsim files give the same reaches, 3 and 5 metres, so only the timing differs. The record the kit reads is in published game data, not the repo cache, so neither reading is confirmed.
- [ ] **The Jadelight Canopy's geometry and its four paths** — no source yet: the cached wiki text (`{cache-root}/genshin-wiki/Category_Zibai_Talents.json`, the Tri-Sphere Eminence page) gives the canopy no geometry and no path count, and `packages/genshin-world/src/data/kits/zibai.json` borrows the burst's areas from Keqing's donor (`burst.hits.0.area` and `burst.hits.1.area`); a source giving the canopy's shape would settle it. Searched: gcsim has no Zibai folder, and `zibai` appears only in its character-key enums (`{cache-root}/gcsim-v2.47.2/pkg/model/enums.pb.go`); the dump names the canopy ("Jadelight Canopy") and the burst's skill row 11265 in `{data-root}/genshin-dump-backup-6.6/ExcelBinOutput/AvatarSkillExcelConfigData.json`, whose description gives two Geo instances and no shape, and its "lockShape" field, "CircleLockEnemyR8H6HC", names an enemy-lock circle, not the canopy's area. Needs a recording: a capture of the Tri-Sphere Eminence cast seen from overhead, which `{data-root}/genshin-parity/captures/` does not hold for Zibai.

## Not built

- **Radiance on a hit on an enemy is not built.** A normal attack's Radiance is read at its first hit's hitmark, since no event tells the two apart.
- **Constellation 1 is not built.** It needs Heaven and Earth Made Manifest's effects, which the kit does not build.
- **Constellation 4 is not built.** It needs the Lunar Phase Shift's effects, which the kit does not build.
- **Constellation 6 is not built.** It needs the Lunar Phase Shift's effects, which the kit does not build.

## Key files

| File                                                             | Role                                                                                                                           |
| :--------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------- |
| `packages/genshin-world/src/services/kit/characters/zibaiKit.ts` | `createZibaiKitBehaviour`, her shift's entry, Radiance and Strides, and her Constellation 2 Lunar-Crystallize DMG in the shift |
| `packages/genshin-world/src/data/kits/zibai.json`                | Zibai's overlay                                                                                                                |

## Sources

- [Zibai](https://genshin-impact.fandom.com/wiki/Zibai) and [Category:Zibai Talents](https://genshin-impact.fandom.com/wiki/Category:Zibai_Talents), Genshin Impact Wiki: Zibai's multipliers, energy, cooldowns and costs, and the Lunar Phase Shift and Spirit Steed's Stride text read from the category page.
- Zibai's clips, "Ani_Avatar_Lady_Sword_Zibai_*", read per the [kits README](../README.md#sources).
- [gcsim](https://github.com/genshinsim/gcsim/tree/v2.47.2/internal/characters/keqing), MIT at v2.47.2: Keqing's hitmarks and areas, which Zibai's base burst, base charged attack and base normal attacks take.
- The built records of Skirk (10000114) and Bennett (10000032), for the stance and hold donors above.
- Local copies: `{data-root}/genshin-parity/text/ExcelBinOutput/AvatarExcelConfigData.json` (avatar 10000126's weapon type), `{cache-root}/genshin-wiki/Category_Zibai_Talents.json` (the Heaven and Earth Made Manifest, Tri-Sphere Eminence and Lunar Phase Shift texts), and `{cache-root}/gcsim-v2.47.2/internal/characters/` for the Skirk, Bennett and Keqing files the line numbers above name.
