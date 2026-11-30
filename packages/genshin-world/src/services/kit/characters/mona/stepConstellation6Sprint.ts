import type { KitContext } from "#src/models/kit/KitContext";

import {
  CONSTELLATION_6_BUFF_SECONDS,
  CONSTELLATION_6_BUFF_STATUS_ID,
  CONSTELLATION_6_CLOCK_SECONDS,
  CONSTELLATION_6_CLOCK_STATUS_ID,
  CONSTELLATION_6_MAX_STACKS,
  CONSTELLATION_6_SPRINT_GRACE_SECONDS,
  CONSTELLATION_6_SPRINT_STATUS_ID,
} from "#src/services/kit/characters/mona/constants";
import { getConstellation6Stacks } from "#src/services/kit/characters/mona/getConstellation6Stacks";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";
import { checkIsKitStatusActive } from "#src/services/kit/effects/checkIsKitStatusActive";
import { findKitStatus } from "#src/services/kit/effects/findKitStatus";

// Constellation 6, run each step she sprints on the field: a sprint's first step starts the clock, and each second the
// Clock Runs out while she still sprints adds a stack, which refreshes the buff's eight seconds
export const stepConstellation6Sprint = ({ activeCombatant: combatant, kitEffectState }: KitContext): void => {
  const { characterId } = combatant;
  const { effects } = kitEffectState;
  const isSprinting = checkIsKitStatusActive(effects, characterId, CONSTELLATION_6_SPRINT_STATUS_ID);
  const sprintStatus = findKitStatus(effects, characterId, CONSTELLATION_6_SPRINT_STATUS_ID);
  if (sprintStatus) sprintStatus.secondsRemaining = CONSTELLATION_6_SPRINT_GRACE_SECONDS;
  else
    addKitStatus(kitEffectState, characterId, {
      id: CONSTELLATION_6_SPRINT_STATUS_ID,
      secondsRemaining: CONSTELLATION_6_SPRINT_GRACE_SECONDS,
    });
  if (!isSprinting) {
    addKitStatus(kitEffectState, characterId, {
      id: CONSTELLATION_6_CLOCK_STATUS_ID,
      secondsRemaining: CONSTELLATION_6_CLOCK_SECONDS,
    });
    return;
  }
  if (checkIsKitStatusActive(effects, characterId, CONSTELLATION_6_CLOCK_STATUS_ID)) return;
  addKitStatus(kitEffectState, characterId, {
    id: CONSTELLATION_6_BUFF_STATUS_ID,
    secondsRemaining: CONSTELLATION_6_BUFF_SECONDS,
    stacks: Math.min(CONSTELLATION_6_MAX_STACKS, getConstellation6Stacks(effects, characterId) + 1),
  });
  addKitStatus(kitEffectState, characterId, {
    id: CONSTELLATION_6_CLOCK_STATUS_ID,
    secondsRemaining: CONSTELLATION_6_CLOCK_SECONDS,
  });
};
