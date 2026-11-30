import type { KitEffect } from "#src/models/kit/KitEffect";

import { USURAHI_BUTOU_RECHARGE_SECONDS, USURAHI_BUTOU_STATUS_ID } from "#src/services/kit/characters/ayaka/constants";
import { findKitStatus } from "#src/services/kit/effects/findKitStatus";

// Usurahi Butou stays on until a Charged Attack's first hit starts its status, and through the 0.5 seconds the status's
// Clear takes, so the status's time left above the recharge is when the bonus still applies
export const checkIsUsurahiButouOn = (effects: readonly KitEffect[], characterId: number): boolean => {
  const status = findKitStatus(effects, characterId, USURAHI_BUTOU_STATUS_ID);
  return !status || status.secondsRemaining > USURAHI_BUTOU_RECHARGE_SECONDS;
};
