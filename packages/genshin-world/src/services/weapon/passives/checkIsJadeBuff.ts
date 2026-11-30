import type { KitEffect } from "#src/models/kit/KitEffect";

import { JADE_SOURCE } from "#src/services/weapon/passives/constants";

// Whether an effect is a buff of a character that Jade Circulation raised
export const checkIsJadeBuff = (effect: KitEffect, characterId: number): boolean =>
  effect.kind === "buff" && effect.characterId === characterId && effect.source === JADE_SOURCE;
