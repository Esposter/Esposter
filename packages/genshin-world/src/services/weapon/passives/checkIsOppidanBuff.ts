import type { KitBuff } from "#src/models/kit/KitBuff";
import type { KitEffect } from "#src/models/kit/KitEffect";

import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { OPPIDAN_AMBUSH_SOURCE } from "#src/services/weapon/passives/constants";

export const checkIsOppidanBuff = (effect: KitEffect, characterId: number): effect is KitBuff =>
  effect.kind === KitEffectKind.Buff && effect.characterId === characterId && effect.source === OPPIDAN_AMBUSH_SOURCE;
