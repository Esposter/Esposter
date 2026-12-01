import type { ElementalState } from "#src/models/combat/ElementalState";

import { createInternalCooldown } from "#src/services/combat/internalCooldown/createInternalCooldown";

// A target with no element on it, its clock at zero, and immune to Frozen only where its kind is
export const createElementalState = (isFrozenImmune = false): ElementalState => ({
  auraTypeAuraMap: new Map(),
  auraSourceDeficitMap: new Map(),
  burningInternalCooldown: createInternalCooldown(),
  burningSeconds: 0,
  crystallizeSeconds: -Infinity,
  electroChargedSeconds: 0,
  isFrozenImmune,
  isLunarCharged: false,
  lunarChargedSeconds: -Infinity,
  seconds: 0,
});
