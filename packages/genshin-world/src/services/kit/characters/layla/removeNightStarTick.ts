import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { LAYLA_NIGHT_STAR_TICK_ID } from "#src/services/kit/characters/layla/constants";
import { removeKitEffects } from "#src/services/kit/effects/removeKitEffects";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";

// Drops the field that ticks Night Stars, so a restart or the shield's end leaves none standing
export const removeNightStarTick = (kitEffectState: KitEffectState): void => {
  removeKitEffects(
    kitEffectState,
    (effect) => effect.kind === KitEffectKind.Field && effect.id === LAYLA_NIGHT_STAR_TICK_ID,
  );
};
