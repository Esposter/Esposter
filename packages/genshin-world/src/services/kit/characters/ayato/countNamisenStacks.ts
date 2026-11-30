import type { KitEffect } from "#src/models/kit/KitEffect";

import { NAMISEN_STATUS_ID } from "#src/services/kit/characters/ayato/constants";
import { findKitStatus } from "#src/services/kit/effects/findKitStatus";

// The Namisen stacks a character carries
export const countNamisenStacks = (effects: readonly KitEffect[], characterId: number): number =>
  findKitStatus(effects, characterId, NAMISEN_STATUS_ID)?.stacks ?? 0;
