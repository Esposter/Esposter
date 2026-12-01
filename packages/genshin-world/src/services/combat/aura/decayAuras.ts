import type { Aura } from "#src/models/combat/Aura";

import { AuraType } from "#src/models/combat/AuraType";
import {
  BURNING_DRAIN_PER_DECAY_RATE,
  BURNING_MINIMUM_DRAIN_RATE,
  FREEZE_DECAY_ACCELERATION,
} from "#src/services/combat/aura/constants";
import { extinguishBurning } from "#src/services/combat/aura/extinguishBurning";

// A target's auras decayed over some seconds, in place, each gone once it has no gauge left: a Freeze at its rate as
// It grows, the Dendro and Quicken under a Burning at Burning's drain, an immutable aura not at all, and every other
// Aura at its own rate, which for a Burning is none
export const decayAuras = (auraTypeAuraMap: Map<AuraType, Aura>, deltaSeconds: number): void => {
  const isBurning = auraTypeAuraMap.has(AuraType.Burning);
  for (const [auraType, aura] of auraTypeAuraMap) {
    if (aura.isImmutable) continue;
    if (auraType === AuraType.Freeze) {
      aura.gauge -= (aura.decayRate + (FREEZE_DECAY_ACCELERATION * deltaSeconds) / 2) * deltaSeconds;
      aura.decayRate += FREEZE_DECAY_ACCELERATION * deltaSeconds;
    } else if (isBurning && (auraType === AuraType.Dendro || auraType === AuraType.Quicken))
      aura.gauge -= Math.max(BURNING_MINIMUM_DRAIN_RATE, BURNING_DRAIN_PER_DECAY_RATE * aura.decayRate) * deltaSeconds;
    else aura.gauge -= aura.decayRate * deltaSeconds;

    if (aura.gauge <= 0) auraTypeAuraMap.delete(auraType);
  }

  extinguishBurning(auraTypeAuraMap);
};
