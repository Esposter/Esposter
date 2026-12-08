# Kachina

Kachina's kit is its record and one behaviour module, `createKachinaKitBehaviour` (`packages/genshin-world/src/services/kit/characters/kachinaKit.ts`), avatar 10000100 (`{data-root}/genshin-dump-backup-6.6/ExcelBinOutput/AvatarExcelConfigData.json`): four normal attacks of one, two, one and one hits (`{cache-root}/genshin-wiki/Category_Kachina_Talents.json`), a charged attack, a collision and two plunges, and the burst's one Geo hit. Her strikes', charged attack's and plunges' multipliers are read from proud skill group 10031 (`{data-root}/genshin-dump-backup-6.6/ExcelBinOutput/ProudSkillExcelConfigData.json`), and match the wiki's talent pages to their own precision (`{cache-root}/genshin-wiki/Category_Kachina_Talents.json`). Her cooldowns and the costs of her burst and charged attack come from the same tables: 20 seconds, 18 seconds, 70 energy and 25 stamina (`{cache-root}/genshin-wiki/Category_Kachina_Talents.json`). The burst's multiplier is the wiki's, as a share of DEF (`{cache-root}/genshin-wiki/Category_Kachina_Talents.json`).

gcsim has no folder for Kachina at v2.47.2, so no value comes from gcsim. Her record is built from the tables, the wiki and her overlay, and most of its frames and areas are provisional.

## How it works

Her press enters a Nightsoul Blessing of 60 points once Turbo Twirly is built, and Turbo Twirly's actions spend those points until none are left.

```mermaid
flowchart TD
  Press["skill press"] --> Blessing["Nightsoul Blessing with 60 points, once Turbo Twirly is built"]
  Blessing --> Spend["Turbo Twirly's actions spend points"]
  Spend --> Gone{"points gone?"}
  Gone -->|no| Spend
  Gone -->|yes| Exit["blessing ends"]
```

## Decisions

- **Frames come from the clips' durations, as totals only.** The clips carry no events, so no event is read as a hit or a cancel. Each action's frames are its clip's length at 60 a second: the four normal attacks are `Attack_01` to `Attack_04` (160, 186, 198 and 206 frames, from `{data-root}/genshin-parity/extracted/timings/11290214/AnimationClip/`, each clip's `m_StopTime` at 60 a second), the low plunge "FallingAttack_Strike" (18); the charged attack and the high plunge read the clips "ExtraAttack_AS" and "FallingAttack_Strike_As", which the folder does not hold, so their 102 frames are open (see Open), the skill "ElementalArt_Throw" (48) and the burst `ElementalBurst` (50). Which clip is which action is read from its name, not from a recording.
- **Hitmarks are Xiangling's, provisional.** The hit frames are taken from Xiangling's gcsim hitmarks (`{cache-root}/gcsim-v2.47.2/internal/characters/xiangling/attack.go` line 16, the same polearm body type), not one strike to one strike: her first strike takes Xiangling's first (12), her second Xiangling's third, both hits (11 and 18), her third the first hit of Xiangling's fourth (5), and her fourth Xiangling's fifth (21). Her charged attack takes Xiangling's 24 (`{cache-root}/gcsim-v2.47.2/internal/characters/xiangling/charge.go` line 14) and her plunges 45 and 46 (`{cache-root}/gcsim-v2.47.2/internal/characters/xiangling/plunge.go` lines 21 and 22, 42 and 43 plus 3). Her record tags these `NoGcsimUnit` and they are not Kachina's, so a recording of her strikes settles them.
- **Areas are Xiangling's circles, provisional.** Each strike's area is one of Xiangling's measured reaches, and the burst's and plunges' radii are Xiangling's too.
- **The burst's hit is Geo, scaled by DEF.** The wiki's Time to Get Serious! page gives her burst's Skill DMG as a share of her DEF, 380.57% at level 1 (`skilldmg_1`, `{cache-root}/genshin-wiki/Category_Kachina_Talents.json`), and proud skill group 10039's index 0 is 3.805672 (`{data-root}/genshin-dump-backup-6.6/ExcelBinOutput/ProudSkillExcelConfigData.json`), which the kit reads with the scaling attribute set to Defense. Its poise is none as built: the wiki's Skill DMG poise row on the same page is 150 (`{cache-root}/genshin-wiki/Category_Kachina_Talents.json`), but the table reader does not take that label (see the labels it takes, below), so the burst deals no poise until the roadmap settles it. Its gauge is unset: no source gives one.
- **Constellation 1's Energy is 3 on a 5-second gate.** A Crystallize shard any member picks up, or a Lunar-Crystallize any member triggers, gives Kachina 3 Energy once every 5 seconds, both the energy and the gate read from the table's paramList for the talent (`packages/genshin-world/src/services/kit/characters/kachinaKit.ts`).
- **The burst's energy and cooldown are the table's (`{data-root}/genshin-dump-backup-6.6/ExcelBinOutput/ProudSkillExcelConfigData.json`, group 10039 indices 2 and 3).** Her burst is one hit at 18 frames of a 50-frame animation, and its field and its Turbo Twirly are not built.

- **Her frames, areas, hit counts and scaling attribute take `NoGcsimUnit`.** That is the [framework decisions](../README.md#framework-decisions)' cause for a value no source gives on a character gcsim has no folder for. Her burst's multiplier is the dump's proud skill group 10039 at index 0, 3.805672 (`{data-root}/genshin-dump-backup-6.6/ExcelBinOutput/ProudSkillExcelConfigData.json`), held in her overlay: the table reader takes only the normal attack, charged attack, plunge and cooldown labels, and a generic `Skill DMG` label reads for every burst and skill would move the wiki's poise and gauge values of other kits, through the label map the wiki reads by. Her burst's Geo element is no overlay value: the energy element rule takes the energy skill's `costElemType` through the element map, where no source gives one.

## Not built

- **The skill's Turbo Twirly is waiting on its record.** Its press summons Turbo Twirly, and its mounted and independent hits scale with DEF. The tables do not name those rows, and the wiki gives their levels without a table, so the kit's skill plays its 48-frame animation and deals no hit, and her skill's hits are not built.
- **Her Nightsoul's Blessing waits on Turbo Twirly's riding states, so it is not entered yet.** Her press enters the blessing with 60 points, which Turbo Twirly's actions spend, and it ends when they are gone. The wiki gives the spend as 0.923 a second mounted and not climbing, 1.2 climbing, 3.6 a climb jump, 10 a Perform Attack and 2 a dismount (`{cache-root}/genshin-wiki/Category_Kachina_Talents.json` line 1, the 'Go, Go Turbo Twirly!' page's Point Consumption template). Those states need the mounted Twirly, which the kit does not build, so entering the blessing now would hold points that never drain. gcsim v2.47.2 has no Kachina folder, so these figures are the wiki's, and the Nightsoul primitive takes them once the Twirly is built.
- **Her passives wait on their hooks.** Mountain Echoes and Heart of Unity each read the Nightsoul state, the party's Nightsoul Bursts or DEF, which no kit reads yet. The Weight of Stone, from Ascension 4, adds 20% of her DEF to Turbo Twirly's hits, as `packages/genshin-world/src/services/kit/characters/kachinaKit.ts` gives them, and the kit plays those hits only once Turbo Twirly is built.
- **Constellation 1's absorb of nearby shards waits on the mount hook.** Its Energy from a shard pickup or a Lunar-Crystallize is built, but its absorb of nearby shards on mounting or dismounting Turbo Twirly is not, as the kit hears no mount or dismount (`packages/genshin-world/src/services/kit/characters/kachinaKit.ts`).
- **Constellation 2 waits on the Nightsoul hook.** It needs Nightsoul points and Turbo Twirly's return, which wait on the Nightsoul's Blessing above.
- **Constellation 4 waits on Turbo Drill Field's count.** It needs the count of opponents in Turbo Drill Field and the buff it gives the active character.
- **Constellation 6 waits on the shield's replacement and a radius.** It needs the active character's shield replaced or destroyed, which the kit reads, and its AoE Geo hit, whose radius no source gives: gcsim v2.47.2 has no Kachina package.

## Open

- [ ] **The burst's hit lands at 18 frames** — no source yet: her record tags the hitmark `NoGcsimUnit`, and neither the clip (which carries no events) nor a source gives the frame; gcsim has no Kachina folder, no wiki page or dump table gives a hitmark frame, and only a recording of the burst would settle it, and `{data-root}/genshin-parity/captures/` holds none.
- [ ] **Her charged attack's clip "ExtraAttack_AS" and her high plunge's clip "FallingAttack_Strike_As" are each 102 frames** — no source yet: neither clip is in `{data-root}/genshin-parity/extracted/timings/11290214/AnimationClip/`, whose "ExtraAttack" clip is 32 frames; no gcsim, wiki or dump file names either clip, and only a clip file or a recording would settle it; `genshin:assets timings` would extract the clips from the installed game, and none of the 1,860 clips extracted under `{data-root}/genshin-parity/extracted/timings/` is a Kachina "_AS" clip.

## Key files

| File                                                               | Role                                                                                                                                                       |
| :----------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `packages/genshin-world/src/services/kit/characters/kachinaKit.ts` | `createKachinaKitBehaviour`, Kachina's module, with her Weight of Stone on the skill's hits and Constellation 1's Energy from shards and Lunar-Crystallize |
| `packages/genshin-world/src/data/kits/kachina.json`                | Kachina's overlay: the frames, areas and hit counts her sources do not give                                                                                |

## Sources

- [Cragbiter](https://genshin-impact.fandom.com/wiki/Kachina) and the other talent pages in [Category:Kachina Talents](https://genshin-impact.fandom.com/wiki/Category:Kachina_Talents), Genshin Impact Wiki, read through the wiki's [MediaWiki API](https://genshin-impact.fandom.com/api.php): her normal attacks' Skill DMG, charged attack and plunges, the burst's Skill DMG (%DEF) and cooldowns, and each hit's poise and internal cooldown tag.
- The animation clips, read with `genshin:assets timings` from the installed game: the durations of her `Ani_Avatar_Loli_Pole_Kachina_*` clips, and the timings of Xiangling's `Ani_Avatar_Girl_Pole_Xiangling_Attack_0*` clips, which carry no events.
- [gcsim](https://github.com/genshinsim/gcsim/tree/v2.47.2/internal/characters/xiangling), MIT at v2.47.2: Xiangling's normal attack, charged attack and plunge hitmarks and areas, which Kachina's hits take provisionally.
