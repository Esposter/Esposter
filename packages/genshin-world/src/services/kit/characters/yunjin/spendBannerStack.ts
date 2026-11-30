import type { KitEffect } from "#src/models/kit/KitEffect";

import { BANNER_STATUS_ID } from "#src/services/kit/characters/yunjin/constants";
import { countKitResource } from "#src/services/kit/effects/countKitResource";
import { findKitStatus } from "#src/services/kit/effects/findKitStatus";

// Spends one of the banner's stacks, as each enemy a normal attack of any member's damages does while it stands
export const spendBannerStack = (effects: readonly KitEffect[], characterId: number): void => {
  const banner = findKitStatus(effects, characterId, BANNER_STATUS_ID);
  if (banner) banner.stacks = countKitResource(effects, characterId, BANNER_STATUS_ID) - 1;
};
