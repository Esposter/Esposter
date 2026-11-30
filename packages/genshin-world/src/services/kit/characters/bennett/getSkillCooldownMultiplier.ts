import type { KitContext } from "#src/models/kit/KitContext";

import { checkIsFearnaughtActive } from "#src/services/kit/characters/bennett/checkIsFearnaughtActive";

// Fantastic Voyage's field lowers Passion Overload's cooldown by half at Ascension 4 for Bennett standing in it, and
// Ascension 1 lowers every Passion Overload's cooldown by 20%
// Measured: gcsim v2.47.2 (MIT) bennett/asc.go, the A1 factor of 0.8 and the A4 factor of 0.5 within the field
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/bennett/asc.go
export const getSkillCooldownMultiplier = (context: KitContext): number => {
  let multiplier = 1;
  if (context.activeCombatant.ascension >= 1) multiplier *= 0.8;
  if (checkIsFearnaughtActive(context)) multiplier *= 0.5;
  return multiplier;
};
