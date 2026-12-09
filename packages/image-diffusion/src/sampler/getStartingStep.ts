import { getLinearQuadraticSigmas } from "#src/sampler/getLinearQuadraticSigmas";

// The first step a picture's generation runs. The picture is noised to the strength, so the steps start at the first
// whose noise level from the schedule is at or under it, and at least one step runs
export const getStartingStep = (steps: number, strength: number): number => {
  const step = getLinearQuadraticSigmas(steps).findIndex((sigma) => sigma <= strength);
  return Math.min(step, steps - 1);
};
