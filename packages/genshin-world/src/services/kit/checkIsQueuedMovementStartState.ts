import type { LocomotionState } from "genshin-engine";

import { MOVEMENT_LOCOMOTION_STATES, ON_FOOT_LOCOMOTION_STATES } from "#src/services/kit/constants";

// Whether a queued dash or jump may start in the state the body is in as its action ends: on foot, or in a state
// A movement continues in, which a glide is not
export const checkIsQueuedMovementStartState = (state: LocomotionState): boolean =>
  ON_FOOT_LOCOMOTION_STATES.includes(state) || MOVEMENT_LOCOMOTION_STATES.includes(state);
