import { GcgWeaponKind } from "#src/models/gcg/GcgWeaponKind";
import { SACRIFICIAL_SWORD_ID } from "#src/services/gcg/cards/constants";
import { createGcgSacrificialWeapon } from "#src/services/gcg/effects/createGcgSacrificialWeapon";

// Sacrificial Sword: the equipped Sword character deals +1 DMG, and after it uses an Elemental Skill a die of its
// Element is created, once per round
export const sacrificialSword = createGcgSacrificialWeapon(SACRIFICIAL_SWORD_ID, GcgWeaponKind.Sword);
