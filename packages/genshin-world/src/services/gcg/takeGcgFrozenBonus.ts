import type { GcgCharacterState } from "#src/models/gcg/GcgCharacterState";

import { GcgDamageKind } from "#src/models/gcg/GcgDamageKind";
import { Element } from "#src/models/shared/Element";
import { GCG_FROZEN_BONUS } from "#src/services/gcg/constants";

// A Frozen character takes more from a Pyro or Physical hit, which removes its Frozen status. Nothing else breaks it
export const takeGcgFrozenBonus = (character: GcgCharacterState, damageType: Element | GcgDamageKind): number => {
  if (!character.isFrozen || (damageType !== Element.Pyro && damageType !== GcgDamageKind.Physical)) return 0;
  character.isFrozen = false;
  return GCG_FROZEN_BONUS;
};
