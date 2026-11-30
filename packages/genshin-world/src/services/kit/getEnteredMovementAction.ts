import type { Kit } from "#src/models/kit/Kit";
import type { KitAction } from "#src/models/kit/KitAction";

import { LocomotionState } from "genshin-engine";

// The kit's action for the dash or the jump the body enters on this step, if it enters one
export const getEnteredMovementAction = (
  kit: Kit,
  previousState: LocomotionState,
  state: LocomotionState,
): KitAction | undefined => {
  if (state === previousState) return undefined;
  if (state === LocomotionState.Dash) return kit.dash;
  if (state === LocomotionState.Jump) return kit.jump;
  return undefined;
};
