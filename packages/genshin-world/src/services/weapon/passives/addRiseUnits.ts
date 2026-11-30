import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { findKitStatus } from "#src/services/kit/effects/findKitStatus";
import { AZURE_TEARDROP_RISE_ID } from "#src/services/weapon/passives/constants";

// Adds units to the rise while it stands, up to the rank's maximum
export const addRiseUnits = (
  kitEffectState: KitEffectState,
  characterId: number,
  units: number,
  maximumUnits: number,
): void => {
  const rise = findKitStatus(kitEffectState.effects, characterId, AZURE_TEARDROP_RISE_ID);
  if (rise) rise.stacks = Math.min(maximumUnits, (rise.stacks ?? 0) + units);
};
