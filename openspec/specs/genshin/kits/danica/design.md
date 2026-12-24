# Danica

Danica's kit is its record and one behaviour module, `createDanicaKitBehaviour`, avatar 10000147. gcsim has no folder for Danica at v2.47.2, so the record follows [the kits index](../README.md). Its multipliers, cooldowns, energy, stamina and shield are the rows of proud skill groups 14731, 14732 and 14739.

## Decisions

- **The Storm Anchor is a summon that follows the body on the field, and Danica's fighting with it is a stance.** Scouring Anchor casts the summon for its 25 seconds, and whenever Danica is on the field while it stands they hold a stance whose strikes are the anchor's Electro ones, for the seconds the anchor has left. The stance ends as they leave the field, and coming back takes it up again. Their charged attack and plunges refuse to start while the anchor stands, as the skill's text says.
- **A recast leaves a standing anchor's seconds alone.** The skill still lands its hit. Only Will to Protect resets the anchor.
- **Will to Cleanse is a resource of 100.** A hit of the active teammate's Electro or Cryo gives 50, once every 0.1 seconds, and each anchor attack that hits gives 25, once however many hits it has, as the game's text gives them (`{data-root}/genshin-parity/text/TextMap/TextMapEN.json`, 1275498089). The text says it is gained while the Storm Anchor stands and not what becomes of a part-filled one, so that it belongs to one anchor, the next starting from none, is provisional.
- **The two Attendant Forms are statuses that exclude each other for as long as the anchor stands.** Full Will to Cleanse gives Will to Protect as Danica comes on the field, unless Maid: Cleaner stands or its 16 seconds have not passed, and turns their skill into Will to Purge on the field, unless Maid: Royal Guard stands. Each Will to Purge starts the string one attack later, up to three, and the fifth destroys the anchor.
- **Will to Purge is a named action the stance plays in place of the skill.** It waives the skill's cooldown and adds none to it.
- **The Stellar-Conduct parts are direct Stellar hits.** Will to Protect and Will to Purge always deal theirs, and the burst's first and fifth attacks deal theirs only under Radiance: Stellar-Conduct, which the burst's enhancement of the forms needs too.
- **The burst's enhancement is spent once per burst**, by the form Danica is in or the next they enter within its 20 seconds: the team's ATK in Maid: Royal Guard, and a full Will to Cleanse in Maid: Cleaner. Will to Purge's increase is read as a share of its own multiplier, provisional, since the text says only that the DMG increases.
- **The strikes borrow Eula's reaches and hitmarks, and the charged attack Dehya's spin, provisional.** Danica's four strikes have one, one, two and one hits, which Eula's first four hold, and the spin drains stamina by the second as Dehya's does. The overlay names each borrowed value's donor. The plunges are [Bennett's](../README.md), as a borrowed plunge is.
- **The action totals are the clips' lengths**, as the kits index states. The clips hold no events, so no hitmark is read from them.

## Not built

- **Constellation 2.** Raise a Chorus is spent by each hit that deals Stellar-Conduct DMG, and no event names the reaction a direct hit is dealt as.
- **Constellation 4's Energy**, for the same reason. The shield it gives Maid: Cleaner is built.
- **Unbothered by Frost and Snow**, which answers Sheer Cold, a state no kit reads.

## Key files

| File                                                              | Role                                                                                         |
| :---------------------------------------------------------------- | :------------------------------------------------------------------------------------------- |
| `packages/genshin-world/src/services/kit/characters/danicaKit.ts` | `createDanicaKitBehaviour`: the anchor, Will to Cleanse, the two forms and the burst's gains |
| `packages/genshin-world/src/data/kits/danica.json`                | Danica's overlay: frames, hitmarks, areas, the anchor's strikes and the named hits           |

## Sources

- The game's text and tables for Danica: skills `11471`, `11472` and `11475`, passives `14721` to `14725` and constellations `1471` to `1476` (`{data-root}/genshin-parity/text/ExcelBinOutput/AvatarSkillExcelConfigData.json`).
- [Danica](https://genshin-impact.fandom.com/wiki/Danica) and [Scouring Anchor](https://genshin-impact.fandom.com/wiki/Scouring_Anchor), Genshin Impact Wiki: Will to Cleanse, the Attendant Forms, and each hit's poise, gauge and internal cooldown tag.
- Danica's clips, read with `genshin:assets timings` from the installed game.

## Open

- [ ] **The hitmarks and areas of every action are provisional** — no source yet: the clips hold no animation events and gcsim v2.47.2 has no Danica folder. A gcsim release under a licence the builder may read, or a published video measured frame by frame, would settle them.
- [ ] **The Storm Anchor's reach for Hymn of Ancient Waves is 6 metres** — no source yet: the text says only that opponents are near it.
