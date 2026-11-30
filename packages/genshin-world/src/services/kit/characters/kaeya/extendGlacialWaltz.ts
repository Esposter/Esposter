import type { KitEffectState } from "#src/models/kit/KitEffectState";

import {
  CONSTELLATION_2_EXTENSION_SECONDS,
  CONSTELLATION_2_MAX_SECONDS,
  GLACIAL_WALTZ_ID,
} from "#src/services/kit/characters/kaeya/constants";
import { findStandingKitSummon } from "#src/services/kit/effects/findStandingKitSummon";

export const extendGlacialWaltz = (kitEffectState: KitEffectState, characterId: number): void => {
  const summon = findStandingKitSummon(kitEffectState.effects, GLACIAL_WALTZ_ID, characterId);
  if (!summon) return;
  const lifetimeLeftSeconds = CONSTELLATION_2_MAX_SECONDS - (summon.elapsedSeconds + summon.secondsRemaining);
  summon.secondsRemaining += Math.min(CONSTELLATION_2_EXTENSION_SECONDS, Math.max(0, lifetimeLeftSeconds));
};
