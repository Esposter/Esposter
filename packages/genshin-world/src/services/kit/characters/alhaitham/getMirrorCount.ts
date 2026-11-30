import type { KitEffect } from "#src/models/kit/KitEffect";

import { MIRROR_STATUS_ID } from "#src/services/kit/characters/alhaitham/constants";
import { findKitStatus } from "#src/services/kit/effects/findKitStatus";

export const getMirrorCount = (effects: readonly KitEffect[], characterId: number): number =>
  findKitStatus(effects, characterId, MIRROR_STATUS_ID)?.stacks ?? 0;
