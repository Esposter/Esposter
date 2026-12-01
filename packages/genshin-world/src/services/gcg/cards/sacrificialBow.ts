import { GcgWeaponKind } from "#src/models/gcg/GcgWeaponKind";
import { SACRIFICIAL_BOW_ID } from "#src/services/gcg/cards/constants";
import { createGcgSacrificialWeapon } from "#src/services/gcg/effects/createGcgSacrificialWeapon";

// Sacrificial Bow: the equipped Bow character deals +1 DMG, and after it uses an Elemental Skill a die of its Element
// Is created, once per round
export const sacrificialBow = createGcgSacrificialWeapon(SACRIFICIAL_BOW_ID, GcgWeaponKind.Bow);
