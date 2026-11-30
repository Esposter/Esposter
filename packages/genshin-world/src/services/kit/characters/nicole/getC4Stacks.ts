import type { AttackTag } from "#src/models/combat/AttackTag";
import type { KitEffect } from "#src/models/kit/KitEffect";

import { CONSTELLATION_4_ATTACK_TAGS, CONSTELLATION_4_ID } from "#src/services/kit/characters/nicole/constants";
import { findKitStatus } from "#src/services/kit/effects/findKitStatus";

// The stacks of her fourth constellation a striker holds for a hit of the attack tag given, which the next hit it lands
// Takes
export const getC4Stacks = (
  effects: readonly KitEffect[],
  striker: number,
  attackTag: AttackTag | undefined,
): number => {
  if (attackTag === undefined || !CONSTELLATION_4_ATTACK_TAGS.has(attackTag)) return 0;
  const status = findKitStatus(effects, striker, CONSTELLATION_4_ID);
  return status && status.secondsRemaining > 0 ? (status.stacks ?? 0) : 0;
};
