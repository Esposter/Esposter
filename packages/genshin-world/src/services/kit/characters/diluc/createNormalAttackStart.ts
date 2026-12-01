import type { KitContext } from "#src/models/kit/KitContext";

import {
  CONSTELLATION_6_ARMED_STATUS_ID,
  CONSTELLATION_6_ATTACK_STATUS_ID,
} from "#src/services/kit/characters/diluc/constants";
import { CONSTELLATION_6 } from "#src/services/kit/constants";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";
import { checkIsKitStatusActive } from "#src/services/kit/effects/checkIsKitStatusActive";
import { findKitStatus } from "#src/services/kit/effects/findKitStatus";

// Constellation 6: each normal attack of the combo takes one of the armed attacks while any remain, and its own status
// Runs for the attack's seconds, which the damage hook and the speed bonus read. An attack the armed ones do not reach
// Clears it
export const createNormalAttackStart =
  (seconds: number) =>
  ({ activeCombatant: combatant, kitEffectState }: KitContext) => {
    if (combatant.constellationCount < CONSTELLATION_6) return;
    const { characterId } = combatant;
    const armed = findKitStatus(kitEffectState.effects, characterId, CONSTELLATION_6_ARMED_STATUS_ID);
    const armedStacks = armed?.stacks ?? 0;
    const isBuffed =
      checkIsKitStatusActive(kitEffectState.effects, characterId, CONSTELLATION_6_ARMED_STATUS_ID) && armedStacks > 0;
    if (isBuffed && armed)
      addKitStatus(kitEffectState, characterId, {
        id: CONSTELLATION_6_ARMED_STATUS_ID,
        secondsRemaining: armed.secondsRemaining,
        stacks: armedStacks - 1,
      });
    addKitStatus(kitEffectState, characterId, {
      id: CONSTELLATION_6_ATTACK_STATUS_ID,
      secondsRemaining: isBuffed ? seconds : 0,
    });
  };
