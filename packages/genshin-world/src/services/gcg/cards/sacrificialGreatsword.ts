import { GcgWeaponKind } from "#src/models/gcg/GcgWeaponKind";
import { SACRIFICIAL_GREATSWORD_ID } from "#src/services/gcg/cards/constants";
import { createGcgSacrificialWeapon } from "#src/services/gcg/effects/createGcgSacrificialWeapon";

// Sacrificial Greatsword: the equipped Claymore character deals +1 DMG, and after it uses an Elemental Skill a die of
// Its element is created, once per round
export const sacrificialGreatsword = createGcgSacrificialWeapon(SACRIFICIAL_GREATSWORD_ID, GcgWeaponKind.Claymore);
