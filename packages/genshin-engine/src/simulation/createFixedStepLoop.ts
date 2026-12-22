import type { FixedStepLoop } from "#src/models/simulation/FixedStepLoop";

import { MAX_STEPS_PER_FRAME } from "#src/simulation/constants";

// Runs `step` in fixed steps of `stepSeconds` from an accumulator, so a motion is the same at any frame rate. A frame
// Owed more than the most steps drops what it cannot run, rather than spiralling further behind the frames
export const createFixedStepLoop = (stepSeconds: number, step: () => void): FixedStepLoop => {
  let accumulator = 0;
  return {
    advance: (deltaSeconds) => {
      accumulator += deltaSeconds;
      // A sum of frame times can fall just short of a whole step. Allow for rounding at the boundary
      // Without adding time to the remainder, and discard only whole steps above the catch-up limit.
      const wholeSteps = Math.floor((accumulator + Number.EPSILON) / stepSeconds);
      const stepCount = Math.min(wholeSteps, MAX_STEPS_PER_FRAME);
      for (let index = 0; index < stepCount; index++) step();
      accumulator = Math.max(0, accumulator - wholeSteps * stepSeconds);
    },
    getStepShare: () => accumulator / stepSeconds,
  };
};
