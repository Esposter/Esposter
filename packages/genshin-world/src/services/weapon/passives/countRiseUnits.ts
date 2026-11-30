import type { KitEffect } from "#src/models/kit/KitEffect";

import { findKitStatus } from "#src/services/kit/effects/findKitStatus";
import { AZURE_TEARDROP_RISE_ID } from "#src/services/weapon/passives/constants";

export const countRiseUnits = (effects: readonly KitEffect[], characterId: number): number =>
  findKitStatus(effects, characterId, AZURE_TEARDROP_RISE_ID)?.stacks ?? 0;
