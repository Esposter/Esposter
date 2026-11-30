import type { GcgCardModule } from "#src/models/gcg/GcgCardModule";

import { Element } from "#src/models/shared/Element";

// Elemental Lifeform: Electro, which Electro Slime's Elemental Sedimentation gives it at the battle's start.
// The character always has Electro applied, and takes no Electro DMG.
export const elementalLifeformElectro: GcgCardModule = {
  immuneElement: Element.Electro,
  permanentAura: Element.Electro,
};
