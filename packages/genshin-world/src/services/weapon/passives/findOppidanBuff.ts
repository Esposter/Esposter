import type { KitBuff } from "#src/models/kit/KitBuff";
import type { KitEffect } from "#src/models/kit/KitEffect";

import { checkIsOppidanBuff } from "#src/services/weapon/passives/checkIsOppidanBuff";

export const findOppidanBuff = (effects: readonly KitEffect[], characterId: number): KitBuff | undefined =>
  effects.find((effect): effect is KitBuff => checkIsOppidanBuff(effect, characterId));
