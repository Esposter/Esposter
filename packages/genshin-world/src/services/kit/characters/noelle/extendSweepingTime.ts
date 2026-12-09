import type { KitBuff } from "#src/models/kit/KitBuff";
import type { KitEffectState } from "#src/models/kit/KitEffectState";
import type { KitInfusion } from "#src/models/kit/KitInfusion";

import { Element } from "#src/models/shared/Element";
import {
  MUST_BE_SPOTLESS_MAX_SECONDS,
  MUST_BE_SPOTLESS_SECONDS_PER_DEFEAT,
  MUST_BE_SPOTLESS_STATUS_ID,
  SWEEPING_TIME_SOURCE,
} from "#src/services/kit/characters/noelle/constants";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";
import { findKitStatus } from "#src/services/kit/effects/findKitStatus";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";

// Must Be Spotless: an enemy Noelle defeats during Sweeping Time adds a second to its buff and its Geo infusion, and
// The seconds added so far are counted on her status, which the burst's start clears, so the extension stops at 10
// Seconds
export const extendSweepingTime = (kitEffectState: KitEffectState, characterId: number): void => {
  const buff = kitEffectState.effects.find(
    (effect): effect is KitBuff =>
      effect.kind === KitEffectKind.Buff &&
      effect.characterId === characterId &&
      effect.source === SWEEPING_TIME_SOURCE,
  );
  const infusion = kitEffectState.effects.find(
    (effect): effect is KitInfusion =>
      effect.kind === KitEffectKind.Infusion &&
      effect.characterId === characterId &&
      effect.isConverted === true &&
      effect.element === Element.Geo,
  );
  const extendedSeconds = findKitStatus(kitEffectState.effects, characterId, MUST_BE_SPOTLESS_STATUS_ID)?.stacks ?? 0;
  if (!buff || !infusion || extendedSeconds >= MUST_BE_SPOTLESS_MAX_SECONDS) return;
  buff.secondsRemaining += MUST_BE_SPOTLESS_SECONDS_PER_DEFEAT;
  infusion.secondsRemaining += MUST_BE_SPOTLESS_SECONDS_PER_DEFEAT;
  addKitStatus(kitEffectState, characterId, {
    id: MUST_BE_SPOTLESS_STATUS_ID,
    secondsRemaining: Number.POSITIVE_INFINITY,
    stacks: extendedSeconds + MUST_BE_SPOTLESS_SECONDS_PER_DEFEAT,
  });
};
