import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { SHRAPNEL_STATUS_ID } from "#src/services/kit/characters/navia/constants";
import { findKitStatus } from "#src/services/kit/effects/findKitStatus";

export const countShrapnel = (kitEffectState: KitEffectState, characterId: number): number =>
  findKitStatus(kitEffectState.effects, characterId, SHRAPNEL_STATUS_ID)?.stacks ?? 0;
