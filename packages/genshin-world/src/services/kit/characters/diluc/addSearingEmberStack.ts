import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { Attribute } from "#src/models/character/Attribute";
import {
  CONSTELLATION_2_ATTACK_BONUS_PER_STACK,
  CONSTELLATION_2_ATTACK_SPEED_BONUS_PER_STACK,
  CONSTELLATION_2_SECONDS,
  CONSTELLATION_2_SOURCE,
  CONSTELLATION_2_STACK_CAP,
  CONSTELLATION_2_STACK_STATUS_ID,
} from "#src/services/kit/characters/diluc/constants";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";
import { buffKitMember } from "#src/services/kit/effects/buffKitMember";
import { checkIsKitStatusActive } from "#src/services/kit/effects/checkIsKitStatusActive";
import { findKitStatus } from "#src/services/kit/effects/findKitStatus";

// Adds a stack of Searing Ember to Diluc: the count goes on from the last stack while it runs, and restarts at one
// Once it has run out, and the stacks' ATK and ATK SPD restart with their 10 seconds
export const addSearingEmberStack = (kitEffectState: KitEffectState, characterId: number): void => {
  const previousStacks = checkIsKitStatusActive(kitEffectState.effects, characterId, CONSTELLATION_2_STACK_STATUS_ID)
    ? (findKitStatus(kitEffectState.effects, characterId, CONSTELLATION_2_STACK_STATUS_ID)?.stacks ?? 0)
    : 0;
  const stacks = Math.min(CONSTELLATION_2_STACK_CAP, previousStacks + 1);
  addKitStatus(kitEffectState, characterId, {
    id: CONSTELLATION_2_STACK_STATUS_ID,
    secondsRemaining: CONSTELLATION_2_SECONDS,
    stacks,
  });
  buffKitMember(kitEffectState, characterId, {
    amount: stacks * CONSTELLATION_2_ATTACK_BONUS_PER_STACK,
    attribute: Attribute.AttackPercent,
    secondsRemaining: CONSTELLATION_2_SECONDS,
    source: CONSTELLATION_2_SOURCE,
  });
  buffKitMember(kitEffectState, characterId, {
    amount: stacks * CONSTELLATION_2_ATTACK_SPEED_BONUS_PER_STACK,
    attribute: Attribute.NormalAttackSpeed,
    secondsRemaining: CONSTELLATION_2_SECONDS,
    source: CONSTELLATION_2_SOURCE,
  });
};
