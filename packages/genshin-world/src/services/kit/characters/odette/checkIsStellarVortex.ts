import type { KitEffect } from "#src/models/kit/KitEffect";
import type { KitSummon } from "#src/models/kit/KitSummon";

import { STELLAR_VORTEX_ID } from "#src/services/kit/characters/odette/constants";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";

export const checkIsStellarVortex = (effect: KitEffect): effect is KitSummon =>
  effect.kind === KitEffectKind.Summon && effect.id === STELLAR_VORTEX_ID;
