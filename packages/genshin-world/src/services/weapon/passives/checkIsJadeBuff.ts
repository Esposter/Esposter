import type { KitEffect } from "#src/models/kit/KitEffect";

import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { JADE_SOURCE } from "#src/services/weapon/passives/constants";

// Whether an effect is a buff of a character that Jade Circulation raised
export const checkIsJadeBuff = (effect: KitEffect, characterId: number): boolean =>
  effect.kind === KitEffectKind.Buff && effect.characterId === characterId && effect.source === JADE_SOURCE;
