import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { checkIsSealStatus } from "#src/services/kit/characters/yanfei/checkIsSealStatus";

export const countSeals = (kitEffectState: KitEffectState, characterId: number): number =>
  kitEffectState.effects.filter((effect) => checkIsSealStatus(effect, characterId)).length;
