## 1. Screen and labels

- [x] 1.1 Open the weapon screen on a weapon the player holds, showing its name, rarity, level, EXP towards the next level, phase and refinement rank. Verify: a test named after the scenario 'the weapon screen opens on a held weapon', seen failing first.
- [x] 1.2 Name the three actions in the game's own words for the reader's game language. Verify: a test named after the scenario 'the action labels read in the reader's game language', seen failing first.
- [x] 1.3 Open the screen from the bag. The bag's Details opens it on the weapon its panel shows, with the weapon's fitted shape hung behind it, and closing it returns to the bag. Verify: tests named after the scenarios 'a weapon's Details opens its page' and 'a weapon's page opens over the bag with its shape and closes back to it', seen failing first.

## 2. Actions

- [x] 2.1 Enhance the weapon with the ores and fodder weapons the player picks. Verify: tests named after the scenarios 'Enhance applies the chosen ores and fodder' and 'Enhance is refused when the wallet is short of Mora', seen failing first.
- [x] 2.2 Offer Ascend only at the level cap, and refuse it while the player's rank sits below the phase's gate. Verify: tests named after the scenarios 'Ascend is offered only at the level cap', 'Ascend spends the phase's Mora and items' and 'Ascend is refused below the Adventure Rank', seen failing first.
- [x] 2.3 Refine with a copy or a refinement material, up to rank five. Verify: tests named after the scenarios 'Refine adds a rank for a copy and the rank's Mora', 'Refine is not offered at rank five' and 'Refine is not offered for a two-star weapon', seen failing first.

## 3. Look

- [ ] 3.1 Place the frame by its measured rects, and compare its look with the weapon-levelling reference clip. Verify: the comparison is run by the `genshin-parity` loop. Waits on the parity run of `weapon-screen`, which this round does not run.

## 4. Passive

- [ ] 4.1 [phase 6] Show each passive on the screen with the layout beneath the fodder grid measured against the game reference, and a weapon that has none showing nothing. The list is drawn on the Refine tab now (the design's Decisions). Verify: the passive display tests that change owns pass when mounted on this screen. Waits on the parity run of `weapon-screen` for that layout; the passive's effect waits on the character kits. The Refine tab mounts `getWeaponPassive` (`packages/genshin-world/src/components/Weapon/Screen/Refine/Index.vue`), which the screen mounts, so the service has a production caller; no screen test mounts the passive yet, so this task stays open.

## 5. The Enhance strip

- [x] 5.1 Fit the Enhance strip to its seven slots, and scroll the candidates past the seventh into reach inside the strip, its `.cells` overflow giving way to a horizontal scroll. The strip's `.enhance-cells` is 714 units wide with a 13 unit gap, and its seven `.cell`s at 98.5 units total 767.5 units, so the seventh slot is clipped by 53.5 units (only 45 of its 98.5 show) and any fodder past it is hidden and unclickable (`packages/genshin-world/src/components/Weapon/Screen/Cells/Index.vue`). The arithmetic does not say which of the three numbers the reference measured, so the `enhance-*` frames under `{data-root}/genshin-parity/references/weapon-screen/` decide the cell width, the gap or the strip's width. Verify: a test named after the scenario 'the Enhance strip scrolls to a candidate past the seventh', seen failing first, with eight candidates in the bag, every one reachable.
