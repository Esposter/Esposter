import type { Aura } from "#src/models/combat/Aura";

import { AuraType } from "#src/models/combat/AuraType";

// Electro-Charged holds while Electro and Hydro lie on a target together
export const checkIsElectroCharged = (auraTypeAuraMap: Map<AuraType, Aura>): boolean =>
  auraTypeAuraMap.has(AuraType.Electro) && auraTypeAuraMap.has(AuraType.Hydro);
