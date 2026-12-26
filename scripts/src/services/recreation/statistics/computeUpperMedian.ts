// The middle of a list of numbers, the upper of the middle two when they are even, or 0 for none: always a value the
// List holds, which a fit keeps where an average of two would invent a colour or a tilt no texel has
export const computeUpperMedian = (values: Float32Array | readonly number[]): number =>
  values.toSorted((firstValue, secondValue) => firstValue - secondValue)[Math.floor(values.length / 2)] ?? 0;
