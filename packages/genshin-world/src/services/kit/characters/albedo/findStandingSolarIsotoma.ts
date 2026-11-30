import type { KitEffect } from "#src/models/kit/KitEffect";
import type { KitSummon } from "#src/models/kit/KitSummon";

import { SOLAR_ISOTOMA_ID } from "#src/services/kit/characters/albedo/constants";
import { findStandingKitSummon } from "#src/services/kit/effects/findStandingKitSummon";

// The Solar Isotoma a character has standing, unless its seconds have run out though the step has not dropped it yet
export const findStandingSolarIsotoma = (effects: readonly KitEffect[], characterId: number): KitSummon | undefined => {
  const solarIsotoma = findStandingKitSummon(effects, SOLAR_ISOTOMA_ID, characterId);
  return solarIsotoma && solarIsotoma.secondsRemaining > 0 ? solarIsotoma : undefined;
};
