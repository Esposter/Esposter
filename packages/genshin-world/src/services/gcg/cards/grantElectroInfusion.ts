import type { GcgEffectContext } from "#src/models/gcg/GcgEffectContext";

import { ELECTRO_INFUSION_ID } from "#src/services/gcg/cards/constants";
import { electroInfusion } from "#src/services/gcg/cards/electroInfusion";
import { addGcgZoneCardToCharacter } from "#src/services/gcg/effects/addGcgZoneCardToCharacter";
import { takeOne } from "@esposter/shared";

// The character using the skill gains Electro Infusion
export const grantElectroInfusion = (context: GcgEffectContext): void => {
  const { duel, sideIndex } = context;
  addGcgZoneCardToCharacter(context, takeOne(duel.sides, sideIndex).activeIndex, ELECTRO_INFUSION_ID, electroInfusion);
};
