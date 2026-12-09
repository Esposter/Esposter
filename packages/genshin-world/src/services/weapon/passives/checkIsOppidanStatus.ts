import type { KitEffect } from "#src/models/kit/KitEffect";

import { KitEffectKind } from "#src/services/kit/KitEffectKind";
import { OPPIDAN_AMBUSH_DECAY_ID, OPPIDAN_AMBUSH_HOLD_ID } from "#src/services/weapon/passives/constants";

export const checkIsOppidanStatus = (effect: KitEffect, characterId: number): boolean =>
  effect.kind === KitEffectKind.Status &&
  effect.characterId === characterId &&
  (effect.id === OPPIDAN_AMBUSH_HOLD_ID || effect.id === OPPIDAN_AMBUSH_DECAY_ID);
