import type { KitContext } from "#src/models/kit/KitContext";

import {
  FATAL_RECKONING_DEFENSE_SHARE,
  FATAL_RECKONING_STATUS_ID,
} from "#src/services/kit/characters/albedo/constants";
import { checkIsKitStatusActive } from "#src/services/kit/effects/checkIsKitStatusActive";
import { findKitStatus } from "#src/services/kit/effects/findKitStatus";
import { getBuffedCombatant } from "#src/services/kit/effects/getBuffedCombatant";

// Tectonic Tide consumes every stack of Fatal Reckoning.
// It returns the flat damage they add to each Fatal Blossom, priced by Albedo's DEF with the buffs on her.
export const consumeFatalReckoningBonus = (context: KitContext): number => {
  const { activeCombatant: combatant, characterIdCombatantMap, kitEffectState, party } = context;
  const { characterId } = combatant;
  if (!checkIsKitStatusActive(kitEffectState.effects, characterId, FATAL_RECKONING_STATUS_ID)) return 0;
  const status = findKitStatus(kitEffectState.effects, characterId, FATAL_RECKONING_STATUS_ID);
  const stacks = status?.stacks ?? 0;
  if (status) status.stacks = 0;
  const { defense } = getBuffedCombatant(combatant, kitEffectState.effects, party, characterIdCombatantMap).attributes;
  return stacks * FATAL_RECKONING_DEFENSE_SHARE * defense;
};
