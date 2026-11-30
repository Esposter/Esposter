import type { KitEffectState } from "#src/models/kit/KitEffectState";

import { SKYLADDER_STATE_FRAMES, XIANYUN_SKYLADDER_STATE_ID } from "#src/services/kit/characters/xianyun/constants";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";
import { toKitSeconds } from "#src/services/shared/toKitSeconds";
import { takeOne } from "@esposter/shared";

// A press of Skyladder sets the state for its own length, holding the presses made in it, one at a time
export const startSkyladderPress = (kitEffectState: KitEffectState, characterId: number, press: number): void => {
  addKitStatus(kitEffectState, characterId, {
    id: XIANYUN_SKYLADDER_STATE_ID,
    secondsRemaining: toKitSeconds(takeOne(SKYLADDER_STATE_FRAMES, press - 1)),
    stacks: press,
  });
};
