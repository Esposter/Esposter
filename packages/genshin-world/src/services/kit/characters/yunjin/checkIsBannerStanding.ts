import type { KitEffect } from "#src/models/kit/KitEffect";

import { BANNER_STATUS_ID } from "#src/services/kit/characters/yunjin/constants";
import { checkIsKitStatusActive } from "#src/services/kit/effects/checkIsKitStatusActive";
import { countKitResource } from "#src/services/kit/effects/countKitResource";

// Whether the banner stands on a character: its status running, with a stack left for the increase to spend
export const checkIsBannerStanding = (effects: readonly KitEffect[], characterId: number): boolean =>
  checkIsKitStatusActive(effects, characterId, BANNER_STATUS_ID) &&
  countKitResource(effects, characterId, BANNER_STATUS_ID) > 0;
