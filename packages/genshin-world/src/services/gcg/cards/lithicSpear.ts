import type { GcgCardModule } from "#src/models/gcg/GcgCardModule";

import { GcgWeaponKind } from "#src/models/gcg/GcgWeaponKind";
import { addGcgShield } from "#src/services/gcg/effects/addGcgShield";
import { createGcgWeaponCard } from "#src/services/gcg/effects/createGcgWeaponCard";
import { GcgNation } from "#src/services/gcg/GcgNation";
import { takeOne } from "@esposter/shared";

const LITHIC_SPEAR_MAX_SHIELD_POINTS = 3;
// Lithic Spear, a pole: the character deals 1 more DMG, and when it is played, she gains a Shield point for each party
// Member from Liyue, up to 3 points (the wiki's Lithic Spear (Equipment Card)), held within the shield limit
export const lithicSpear: GcgCardModule = {
  ...createGcgWeaponCard(GcgWeaponKind.Polearm),
  play: ({ duel, sideIndex }, targetIndex) => {
    if (targetIndex === undefined) return;
    const side = takeOne(duel.sides, sideIndex);
    const liyueCount = side.characters.filter(({ character }) => character.nation === GcgNation.Liyue).length;
    const character = takeOne(side.characters, targetIndex);
    const granted = Math.min(liyueCount, LITHIC_SPEAR_MAX_SHIELD_POINTS);
    addGcgShield(character, granted);
  },
};
