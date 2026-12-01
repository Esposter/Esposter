import type { KitEffect } from "#src/models/kit/KitEffect";
import type { KitSummon } from "#src/models/kit/KitSummon";

import { KitEffectKind } from "#src/models/kit/KitEffectKind";
import { STELLAR_VORTEX_ID } from "#src/services/kit/characters/odette/constants";

export const checkIsStellarVortex = (effect: KitEffect): effect is KitSummon =>
  effect.kind === KitEffectKind.Summon && effect.id === STELLAR_VORTEX_ID;
