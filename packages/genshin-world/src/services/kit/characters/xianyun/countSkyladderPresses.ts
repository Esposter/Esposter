import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { XIANYUN_SKYLADDER_STATE_ID } from "#src/services/kit/characters/xianyun/constants";
import { countKitResource } from "#src/services/kit/effects/countKitResource";

export const countSkyladderPresses = (kitEffectState: KitEffectState, characterId: number): number =>
  countKitResource(kitEffectState.effects, characterId, XIANYUN_SKYLADDER_STATE_ID);
