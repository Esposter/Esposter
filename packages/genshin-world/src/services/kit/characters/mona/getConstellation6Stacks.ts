import type { KitEffect } from "#src/models/kit/KitEffect";

import { CONSTELLATION_6_BUFF_STATUS_ID } from "#src/services/kit/characters/mona/constants";
import { checkIsKitStatusActive } from "#src/services/kit/effects/checkIsKitStatusActive";
import { findKitStatus } from "#src/services/kit/effects/findKitStatus";

// Constellation 6's stacks, which the buff holds while it runs
export const getConstellation6Stacks = (effects: readonly KitEffect[], characterId: number): number =>
  checkIsKitStatusActive(effects, characterId, CONSTELLATION_6_BUFF_STATUS_ID)
    ? (findKitStatus(effects, characterId, CONSTELLATION_6_BUFF_STATUS_ID)?.stacks ?? 0)
    : 0;
