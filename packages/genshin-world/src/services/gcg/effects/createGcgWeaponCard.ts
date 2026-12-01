import type { GcgCardModule } from "#src/models/gcg/GcgCardModule";
import type { GcgWeaponKind } from "#src/models/gcg/GcgWeaponKind";

import { takeOne } from "@esposter/shared";

// A weapon card that only a character of its weapon kind may equip, and that adds one DMG to the damage its character
// Deals
export const createGcgWeaponCard = (
  weapon: GcgWeaponKind,
): Pick<GcgCardModule, "checkIsPlayable" | "modifyDamageDealt"> => ({
  checkIsPlayable: ({ duel, sideIndex }, targetIndex) =>
    targetIndex !== undefined && takeOne(duel.sides, sideIndex).characters.at(targetIndex)?.character.weapon === weapon,
  modifyDamageDealt: (_context, damage) => ({ ...damage, value: damage.value + 1 }),
});
