import { LINEAR_QUADRATIC_THRESHOLD_NOISE } from "#src/constants";

// The noise levels a flow-matching sampler steps through, from one (pure noise) to zero (the image).
// ComfyUI's linear_quadratic schedule spaces them: a ramp for the first half of the steps, then a quadratic
// The quadratic meets the ramp at the threshold, so the noise falls slowly where the detail forms
export const getLinearQuadraticSigmas = (steps: number): number[] => {
  if (steps === 1) return [1, 0];
  const linearSteps = Math.floor(steps / 2);
  const quadraticSteps = steps - linearSteps;
  const difference = linearSteps - LINEAR_QUADRATIC_THRESHOLD_NOISE * steps;
  const quadraticCoefficient = difference / (linearSteps * quadraticSteps ** 2);
  const linearCoefficient = LINEAR_QUADRATIC_THRESHOLD_NOISE / linearSteps - (2 * difference) / quadraticSteps ** 2;
  const constant = quadraticCoefficient * linearSteps ** 2;
  const linear = Array.from(
    { length: linearSteps },
    (_value, index) => (index * LINEAR_QUADRATIC_THRESHOLD_NOISE) / linearSteps,
  );
  const quadratic = Array.from({ length: quadraticSteps }, (_value, offset) => {
    const index = linearSteps + offset;
    return quadraticCoefficient * index ** 2 + linearCoefficient * index + constant;
  });
  return [...linear, ...quadratic, 1].map((value) => 1 - value);
};
