import type { KitEffect } from "#src/models/kit/KitEffect";

import { checkIsGrimheartStack } from "#src/services/kit/characters/eula/checkIsGrimheartStack";

export const countGrimheartStacks = (effects: readonly KitEffect[], characterId: number): number =>
  effects.filter((effect) => checkIsGrimheartStack(effect, characterId)).length;
