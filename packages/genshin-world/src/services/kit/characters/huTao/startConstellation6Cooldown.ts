import type { KitEffectState } from "#src/models/kit/KitEffectState";

import {
  CONSTELLATION_6_COOLDOWN_SECONDS,
  CONSTELLATION_6_COOLDOWN_STATUS_ID,
} from "#src/services/kit/characters/huTao/constants";
import { startKitCooldown } from "#src/services/kit/effects/startKitCooldown";

// Constellation 6's once-a-minute cooldown, which a refused fall and a drain to a quarter of her HP or under both start
export const startConstellation6Cooldown = (kitEffectState: KitEffectState, characterId: number): boolean =>
  startKitCooldown(kitEffectState, characterId, CONSTELLATION_6_COOLDOWN_STATUS_ID, CONSTELLATION_6_COOLDOWN_SECONDS);
