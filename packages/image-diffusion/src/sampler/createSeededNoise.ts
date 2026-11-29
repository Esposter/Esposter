import { createSeededRandom } from "#src/sampler/createSeededRandom";

// Standard normal noise of `length` values from a seed, drawn in pairs by the Box-Muller transform
export const createSeededNoise = (seed: number, length: number): Float32Array => {
  const random = createSeededRandom(seed);
  const noise = new Float32Array(length);
  for (let index = 0; index < length; index += 2) {
    // The uniform draw is in [0, 1), so one minus it is in (0, 1] and its logarithm is finite
    const radius = Math.sqrt(-2 * Math.log(1 - random()));
    const angle = 2 * Math.PI * random();
    noise[index] = radius * Math.cos(angle);
    if (index + 1 < length) noise[index + 1] = radius * Math.sin(angle);
  }
  return noise;
};
