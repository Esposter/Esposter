// The noise levels a flow-matching sampler steps through, from one (pure noise) to zero (the image)
// A linear ramp from one to the reciprocal of the step count, each shifted toward the noise end, then the zero
export const getFlowMatchingSigmas = (steps: number, shift: number): number[] => {
  const sigmas = Array.from({ length: steps }, (_value, index) => {
    const linear = steps === 1 ? 1 : 1 + ((1 / steps - 1) * index) / (steps - 1);
    return (shift * linear) / (1 + (shift - 1) * linear);
  });
  return [...sigmas, 0];
};
