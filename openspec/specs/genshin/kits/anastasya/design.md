# Anastasya

Anastasya's kit is its record and one behaviour module, `createAnastasyaKitBehaviour`, avatar 10000149. gcsim has no folder for Anastasya at v2.47.2, so the record follows [the kits index](../README.md). Its multipliers, cooldowns, durations and energy are the rows of proud skill groups 14931, 14932 and 14939.

## Decisions

- **The Palestar Crown is a summon that follows the body on the field, all its hits laid out as it is cast.** Tapping Polestar's Divine Judgment casts it for 20 seconds, two hits every 2 seconds. To the New World holds its timer for that burst's 20 seconds, so the crown gains as many seconds and attacks.
- **The Blessing of Honor is a stance, which holding the skill takes for 15 seconds.** It plays the Blessed Spear's five attacks and The Evernight Yields to Dawn in place of the bow's string and To the New World, refuses the charged attack, and is lengthened by its burst's 14 seconds as that burst holds its timer. A tap ends it, since only one Blessing is held.
- **A hit that turns Stellar is two hits, each landing only under its own reaction.** The record holds a talent row for Stellar-Conduct and one for Stellar Swirl, so each such hit is laid down as both beside the Cryo hit it replaces, and `landsWhen` lets one of the three land. Stellar-Conduct comes first where both Radiances stand, and is the default for the burst's and the Unsealing skills' hits, as the text says.
- **Radiance: Stellar Swirl is a status of 8 seconds**, set by a party member's Stellar Swirl. Radiance: Stellar-Conduct is the one the Polestar Field gives.
- **A seal is a status, and its end readies the Unsealing skill.** Leaving the field in To the New World starts Anastasya's own for what is left of that burst, and its end gives Palestar Edict: Triumph the next time they come on the field, while the crown stands. The Evernight Yields to Dawn seals the others for its 14 seconds, and its end makes Doom's three stages the stance's skill, one press each, off the skill's cooldown.
- **Accolades are buffs, and a sealed member's are shared by adding their share to the others.** The share lasts until 8 seconds past the seal. Constellation 1 gives them ATK for a Cryo member and Elemental Mastery for any other, and triples the share while Anastasya is the one sealed. Constellation 4 raises them all to 130%.
- **Constellation 2's 130% and Constellation 6's 200% and 250% multiply the hits' talent multipliers**, since the text gives each as a share of the original DMG.
- **The strikes borrow Chasca's arrows and Rosaria's thrusts, provisional.** Both share Anastasya's body type. The bow's fourth attack has three hits where Chasca's third has two, and the spear's fourth and fifth have three where Rosaria's have at most two, so each takes its further hits from the donor's neighbouring attack. The overlay names each borrowed value's donor.
- **The action totals are the clips' lengths**, as the kits index states. The clips hold no events, so no hitmark is read from them.

## Not built

- **A seal holds no swap.** The framework's swap lock keeps a character on the field and has no form that keeps one off it, so a sealed member can still be brought on.
- **A seal is not shortened.** Stellar Glimmer DMG shortens Anastasya's own and Normal Attacks shorten the others', and no source gives by how much.
- **Lament for the Lost (Ascension 4).** The Polestar Field's stronger buffs and the vortices' level are the reaction path's, which reads no passive.
- **The Falling Snow's Favor**, which answers being out of combat in Snezhnaya, and moving over water in the Blessing of Honor.

## Key files

| File                                                                 | Role                                                                                                 |
| :------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------- |
| `packages/genshin-world/src/services/kit/characters/anastasyaKit.ts` | `createAnastasyaKitBehaviour`: the crown, the spear's stance, both bursts, the seals and Accolades   |
| `packages/genshin-world/src/data/kits/anastasya.json`                | Anastasya's overlay: frames, hitmarks, areas, the spear's strikes, the named hits and Doom's actions |

## Sources

- The game's text and tables for Anastasya: skills `11491`, `11492` and `11495`, passives `14921` to `14925` and constellations `1491` to `1496` (`{data-root}/genshin-parity/text/ExcelBinOutput/AvatarSkillExcelConfigData.json`).
- [Anastasya](https://genshin-impact.fandom.com/wiki/Anastasya) and [Category:Anastasya Talents](https://genshin-impact.fandom.com/wiki/Category:Anastasya_Talents), Genshin Impact Wiki: the Blessings, the seals, Doom's stages, and each hit's poise, gauge and internal cooldown tag.
- Anastasya's clips, read with `genshin:assets timings` from the installed game.

## Open

- [ ] **The hitmarks and areas of every action are provisional** — no source yet: the clips hold no animation events and gcsim v2.47.2 has no Anastasya folder. A gcsim release under a licence the builder may read, or a published video measured frame by frame, would settle them.
- [ ] **How long Triumph and Doom stay ready** — no source yet: the text says only that it is a limited time, so Triumph waits as long as the crown stands and Doom as long as the stance does.
- [ ] **Whether a Stellar row lands as one hit or two** — no source yet: the wiki lists a first and a second hit for each, which may be its two reactions, and the kit lands one.
