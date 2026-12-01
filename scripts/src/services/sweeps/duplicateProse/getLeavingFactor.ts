import { STEM_SIZE } from "#src/services/sweeps/duplicateProse/constants";

// The base raised to the power of the word that leaves the window, as the lane reads it
export const getLeavingFactor = (base: number): number => {
  let factor = 1;
  for (let index = 0; index < STEM_SIZE; index++) factor = Math.imul(factor, base);
  return factor;
};
