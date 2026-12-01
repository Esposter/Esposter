import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { KitEffectKind } from "#src/models/kit/KitEffectKind";
import { DONE_DEAL_STATUS_ID } from "#src/services/kit/characters/yanfei/constants";

export const checkIsDoneDealActive = (kitEffectState: KitEffectState, characterId: number): boolean =>
  kitEffectState.effects.some(
    (effect) =>
      effect.kind === KitEffectKind.Status && effect.characterId === characterId && effect.id === DONE_DEAL_STATUS_ID,
  );
