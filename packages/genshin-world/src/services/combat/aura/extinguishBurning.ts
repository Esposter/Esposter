import type { Aura } from "#src/models/combat/Aura";

import { AuraType } from "#src/models/combat/AuraType";

// A Burning goes out, in place, once neither Dendro nor Quicken is left under it to burn
export const extinguishBurning = (auraTypeAuraMap: Map<AuraType, Aura>): void => {
  if (!auraTypeAuraMap.has(AuraType.Dendro) && !auraTypeAuraMap.has(AuraType.Quicken))
    auraTypeAuraMap.delete(AuraType.Burning);
};
