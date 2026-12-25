# Weapon screen

The [weapon enhancement](../../specs/genshin/weapon-enhancement/design.md) page builds three pure services that level, ascend and refine a weapon, and nothing calls them. This page is the screen that calls them, and it builds on that page's rules rather than restating them. It is its own screen beside the [character screen](../genshin-character-screen/design.md), since the weapon is its own record changed by its own three acts; the character screen's Weapons panel only shows the weapon a character wields.

## Decisions

- **The screen asks the service that owns the rule.** Enhance, Ascend and Refine each call `enhanceWeapon`, `ascendWeapon` or `refineWeapon` and apply the weapon the service returns. A refusal is the service's answer, so the screen holds no second copy of a gate, and a refused action leaves the weapon and the bag as they were.
- **The open weapon is its bag entry.** The screen opens on a bag entry by its id and reads the weapon from it, and each accepted action writes the weapon's new state back into that entry alone.
- **The bag's Details opens it, and closing it returns to the bag.** The screen is a kind of its own whose parent is the bag (`packages/genshin-world/src/services/screen/ScreenKindParentMap.ts`), so its close button and Escape go back to the bag on the same weapon. The weapon's shape is read as the page opens, and the page is drawn once it has been read (`packages/genshin-world/src/store/session/bag.ts`).
- **The bag gives what the actions spend.** The ores and the refinement material are picked from the bag's stacks and taken out through `takeInventoryItems`, which refuses a stack that holds too few. Fodder weapons and copies are bag entries, each picked by its entry id and taken out through `takeInventoryEntry`.
- **Ascend is offered at the cap.** The screen offers Ascend only while the weapon is at its phase's level cap. The Adventure Rank gate stays with `ascendWeapon`, so the screen and the rule cannot disagree about it.
- **Refine is not offered where it cannot apply.** One- and two-star weapons and a weapon at rank five show no Refine; the service keeps the same limits as its own refusal.
- **The passive waits on the kits.** A weapon's passive name and per-rank descriptions are the weapon enhancement's requirement, and the screen draws them on its Refine tab, the held rank and the next one. What a passive does acts through the [character kits](../../specs/genshin/kits/README.md), so its effect waits on them.
- **The passive's descriptions are the game's words per rank.** Each rank's description is published as its own literal text (a damage bonus against opponents affected by Hydro or Cryo, 12% at rank one and 15% at rank two), so the screen draws them filled with no formatter. The record's `passiveRankParams` give the same values, which no test checks yet.
- **The words are the game's.** Enhance, Ascend and Refine take their labels from the game text by their text ids, never written into the component.
- **The secondary row is the weapon's own attribute.** The row is the attribute the weapon grows beside its base ATK (`getSecondaryAttribute`), captioned by that attribute's game name (`AttributeLabelGameTextKeyMap`) and written by its kind (`formatAttributeValue`): Elemental Mastery whole, Critical Rate, ATK % and DEF % as percentages to one place. A Defense % is captioned DEF, as an artifact's Defense % affix is. The base ATK rows are the weapon's totals at its phase, summed as the Character screen's weapon panel sums them.
- **Measured frames.** The frames are measured from the reference clip under Reference, at the three frames it names. The sizes are read by eye off the frame, so the placement is provisional until the `weapon-screen` compare row reads it.
- **The EXP rules are the wiki's.** Ore EXP (400, 2,000 and 10,000), 10 EXP per Mora and the 80% returned from a fodder are read from the wiki's Weapon EXP page (`api.php?action=parse&page=Weapon_EXP&prop=wikitext`). Its fodder base EXP by star (600, 1,200, 1,800, 50,000 and 300,000) differs from the published `baseExp` the model reads; the model keeps the table's value, and the difference is open.
- **The Enhance strip scrolls past its seventh candidate.** The strip keeps the seven cells its measured frame sets, and the candidates past the seventh scroll into reach inside the strip, so each candidate in the bag is reachable with one gesture. Paging with arrows was rejected: a candidate past the seventh would take an arrow press per page to reach, where a scroll reaches it in one gesture. A second row under the seven was rejected: the measured layout is one row of seven, and a second row is a layout no frame measures. Which of the cell width, the gap or the strip's width the reference frames fix is settled in the strip's measured-widths decision below.
- **The strip keeps its measured widths.** The 714-unit strip, the 98.5-unit cells and the 13-unit gap stay as measured, so the seventh cell stays cut at the strip's edge, as the note in `Cells/Index.vue` says the game's strip cuts it. The `enhance-*` frames that would confirm which number the reference fixed are not on the machine that built this, so the `weapon-screen` compare confirms the cut.
- **The strip's scrollbar is hidden.** The candidates scroll by gesture alone, with no bar drawn in the strip; the `weapon-screen` compare row can reverse this, if the reference frames show a bar there.
- **Provisional: an ore the bag cannot take is dropped.** An Enhance returns the EXP past the cap as ores, and `addInventoryItem` reports what does not fit; the screen does not yet show that overflow.
- **A copy adds its own rank.** Refine with a copy picked adds the copy's refinement rank and takes the copy out of the bag. With none picked it adds one rank for the refinement material. A copy is a bag weapon of the same id, never a wielded one.
- **Provisional: refusals are logged.** A refused action goes to `console.error` and changes nothing. The Required line previews the Mora the open tab's action would take: an Enhance's or a Refine's, nothing where that action is refused, and an Ascend's next phase price.

## How it works

```mermaid
flowchart TD
  PRESS["Enhance, Ascend or Refine pressed"] --> SERVICE["enhanceWeapon, ascendWeapon or refineWeapon"]
  SERVICE -->|"refused"| KEEP["Weapon and bag unchanged"]
  SERVICE -->|"accepted"| APPLY["Weapon's bag entry replaced, items taken from the bag"]
  APPLY --> SHOW["Level, phase and rank redrawn"]
```

## Scope

**Today:** the three services are built and tested, and the bag's weapon entries hold each weapon's level, EXP, ascension and refinement. The screen calls the services on a bag weapon by its entry, and the bag's Details opens it.

**Out of scope:** a wielded weapon, which sits on a character outside the bag. Its Enhance, Ascend and Refine wait on the Weapons tab of the [character screen](../genshin-character-screen/design.md).

**This adds, in order:**

```text
packages/genshin-world/src/components/Weapon/Screen/Index.vue
packages/genshin-interface/src/components/WeaponMenu/Index.vue
```

1. **The screen, opened on a held weapon.** The screen shows the weapon's name, rarity, level, EXP towards the next level, phase and rank, with the three action labels.
2. **Enhance, Ascend and Refine**, each calling its service, in the order the spec's requirements state.
3. **The frame's look**, placed by its measured rects and compared with the reference clip.
4. **Each passive, shown** on the Refine tab, its name and the held rank's and the next rank's descriptions with the held rank marked, beneath the refinement level line. Its effect follows the kits.

## Key files

| File                                                                   | Role                                                                |
| :--------------------------------------------------------------------- | :------------------------------------------------------------------ |
| `packages/genshin-world/src/models/weapon/Weapon.ts`                   | The weapon the screen shows and the state its three actions change  |
| `packages/genshin-world/src/services/weapon/enhanceWeapon.ts`          | The levelling the screen's Enhance calls                            |
| `packages/genshin-world/src/services/weapon/ascendWeapon.ts`           | The ascension the screen's Ascend calls, and its phase gate         |
| `packages/genshin-world/src/services/weapon/refineWeapon.ts`           | The refinement the screen's Refine calls                            |
| `packages/genshin-world/src/services/weapon/getWeaponActions.ts`       | Which of Ascend and Refine the screen offers for a weapon           |
| `packages/genshin-world/src/services/inventory/takeInventoryItems.ts`  | The ores and the material the actions spend, taken out of stacks    |
| `packages/genshin-world/src/services/inventory/takeInventoryEntry.ts`  | The fodder weapon or copy picked, taken out of the bag by its entry |
| `packages/genshin-world/src/components/Weapon/Screen/Cells/Index.vue`  | The Enhance strip's row of seven cells, scrolled past the seventh   |
| `packages/genshin-world/src/services/weapon/getBagWeapon.ts`           | The weapon a bag entry holds, read with its state                   |
| `packages/genshin-world/src/services/weapon/setBagWeapon.ts`           | The weapon's new state written into its own bag entry               |
| `packages/genshin-text/src/models/GameTextKey.ts`                      | Gains the three action labels                                       |
| `packages/genshin-world/src/store/session/bag.ts`                      | The bag weapon whose page is open, and its shape                    |
| `packages/genshin-world/src/components/World/Session/Weapon/Index.vue` | The page over the world, handed the session's bag and wallet        |

## Reference

The screen's reference is the English PC client's weapon-levelling clip `jXrYcFHiVnI` ("Ver7.1 Event Weapon Silver Light Upgrading Lv1 - 90", 115 seconds, 1920 by 864 pixels). The clip and its frames live outside the repository in `{data-root}/genshin-parity/captures/` and `{data-root}/genshin-parity/references/weapon-screen/`, and none is committed. The frames the parity map scores are `weapon-screen` (the Enhance tab at level one), `weapon-screen-ascend` (the Ascend tab) and `weapon-screen-refine` (the Refine tab), each from `yt-jXrYcFHiVnI-weapon-levelling.mkv` at the moment its map entry names (`scripts/src/services/genshinParity/shared/ParityReferenceMap.ts`). The level cap has no whole-screen frame, since the recording zooms over that state (`weapon-screen-at-cap`, pending).
