import type { MotionMeasure } from "#src/models/genshinAssets/motion/MotionMeasure";
import type { MotionSample } from "#src/models/genshinAssets/motion/MotionSample";

// The sample with the largest value of a measure, and the value
export const computeWorst = (samples: MotionSample[], measure: MotionMeasure): MotionSample =>
  samples.reduce((worst, sample) => (sample[measure] > worst[measure] ? sample : worst));
