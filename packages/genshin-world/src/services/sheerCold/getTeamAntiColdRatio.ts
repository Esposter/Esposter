import type { KitEffect } from "#src/models/kit/KitEffect";

import { KitEffectKind } from "#src/services/kit/KitEffectKind";

// The ratio the team's anti-colds hold the Sheer Cold fill down by, summed, and none while the team holds none
export const getTeamAntiColdRatio = (effects: readonly KitEffect[]): number => {
  let ratio = 0;
  for (const effect of effects) if (effect.kind === KitEffectKind.AntiCold) ratio += effect.ratio;

  return ratio;
};
