import { takeOne } from "@esposter/shared";

// What the step before left for the next one to correct with: its predicted image and its log signal-to-noise step
export interface SolverPrevious {
  denoised: Float32Array;
  logStep: number;
}

const getLogSignalToNoise = (sigma: number): number => {
  if (sigma === 0) return Number.POSITIVE_INFINITY;
  if (sigma === 1) return Number.NEGATIVE_INFINITY;
  return Math.log((1 - sigma) / sigma);
};
// One DPM-Solver++ (2M) step on the flow, from the velocity the denoiser predicts.
// Each step predicts the image from the latent and the velocity, then moves the latent to the next noise level.
// The move follows that prediction, and is corrected with the step before when there is one.
// The first step starts from pure noise, the second follows a step whose log step is infinite, and the last has an
// Infinite log signal-to-noise ratio. All three are first order, since none has a usable history to correct it with
export const stepDpmSolverPlusPlus2m = (
  latent: Float32Array,
  velocity: Float32Array,
  sigma: number,
  nextSigma: number,
  previous: SolverPrevious | undefined,
): { latent: Float32Array; previous: SolverPrevious } => {
  const logStep = getLogSignalToNoise(nextSigma) - getLogSignalToNoise(sigma);
  // A step from pure noise has an infinite log step, which leaves the previous latent with no weight
  const decay = Math.exp(-logStep);
  const history =
    nextSigma === 0 || previous === undefined || !Number.isFinite(previous.logStep) ? undefined : previous;
  const correction = history === undefined ? 0 : (0.5 * logStep) / history.logStep;
  const denoisedWeight = -(1 - nextSigma) * (decay - 1);
  const latentWeight = nextSigma / sigma;
  const denoised = new Float32Array(latent.length);
  const nextLatent = new Float32Array(latent.length);
  for (let index = 0; index < latent.length; index++) {
    const current = takeOne(latent, index) - sigma * takeOne(velocity, index);
    denoised[index] = current;
    const corrected =
      history === undefined ? current : current + correction * (current - takeOne(history.denoised, index));
    nextLatent[index] = latentWeight * takeOne(latent, index) + denoisedWeight * corrected;
  }
  return { latent: nextLatent, previous: { denoised, logStep } };
};
