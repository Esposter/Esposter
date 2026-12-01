import type { KitEffect } from "#src/models/kit/KitEffect";

import { OPPIDAN_AMBUSH_DECAY_ID, OPPIDAN_AMBUSH_HOLD_ID } from "#src/services/weapon/passives/constants";

export const checkIsOppidanStatus = (effect: KitEffect, characterId: number): boolean =>
  effect.kind === "status" &&
  effect.characterId === characterId &&
  (effect.id === OPPIDAN_AMBUSH_HOLD_ID || effect.id === OPPIDAN_AMBUSH_DECAY_ID);
