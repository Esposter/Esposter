import { LANE_SHIFT } from "#src/services/sweeps/duplicateProse/constants";

// A window's two lanes as one number below 2^53, which a Map keys as exactly as it would a string of the words
export const getKey = (firstLane: number, secondLane: number): number =>
  (firstLane >>> 0) * LANE_SHIFT + (secondLane >>> 11);
