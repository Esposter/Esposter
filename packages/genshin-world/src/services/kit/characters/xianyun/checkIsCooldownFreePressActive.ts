import type { KitContext } from "#src/models/kit/KitContext";

import { XIANYUN_CONSTELLATION_6_ID } from "#src/services/kit/characters/xianyun/constants";
import { countKitResource } from "#src/services/kit/effects/countKitResource";

// Constellation 6: whether the presses that cost no cooldown last, so a press starts whatever the cooldown is
export const checkIsCooldownFreePressActive = (context: KitContext): boolean =>
  countKitResource(context.kitEffectState.effects, context.activeCombatant.characterId, XIANYUN_CONSTELLATION_6_ID) > 0;
