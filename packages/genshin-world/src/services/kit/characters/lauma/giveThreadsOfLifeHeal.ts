import type { Combatant } from "#src/models/kit/Combatant";
import type { KitContext } from "#src/models/kit/KitContext";

import { CONSTELLATION_1_STATUS_ID } from "#src/services/kit/characters/lauma/constants";
import { changeKitMemberHealth } from "#src/services/kit/effects/changeKitMemberHealth";
import { checkIsKitStatusActive } from "#src/services/kit/effects/checkIsKitStatusActive";
import { scheduleKitTask } from "#src/services/kit/effects/scheduleKitTask";
import { startKitCooldown } from "#src/services/kit/effects/startKitCooldown";
import { elementalMasteryMultiplier } from "#src/services/kit/elementalMasteryMultiplier";
import { toKitSeconds } from "#src/services/shared/toKitSeconds";

const CONSTELLATION_1_COOLDOWN_ID = "lauma-constellation-1-cooldown";
const CONSTELLATION_1_COOLDOWN_SECONDS = 1.9;
const CONSTELLATION_1_HEAL_DELAY_SECONDS = toKitSeconds(5);
const CONSTELLATION_1_HEAL_ELEMENTAL_MASTERY_SHARE = 5;

// A Lunar-Bloom reaction's heal, given the cooldown has run out and the status her burst gave holds
export const giveThreadsOfLifeHeal = (context: KitContext, combatant: Combatant): void => {
  const { kitEffectState } = context;
  const { characterId } = combatant;
  if (
    !checkIsKitStatusActive(kitEffectState.effects, characterId, CONSTELLATION_1_STATUS_ID) ||
    !startKitCooldown(kitEffectState, characterId, CONSTELLATION_1_COOLDOWN_ID, CONSTELLATION_1_COOLDOWN_SECONDS)
  )
    return;
  const health = elementalMasteryMultiplier(combatant, CONSTELLATION_1_HEAL_ELEMENTAL_MASTERY_SHARE);
  scheduleKitTask(kitEffectState, characterId, CONSTELLATION_1_HEAL_DELAY_SECONDS, (tick) => {
    changeKitMemberHealth(tick, combatant, tick.activeCombatant.characterId, health);
  });
};
