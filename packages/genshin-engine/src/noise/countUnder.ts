import { takeOne } from "#src/services/shared/takeOne";

// How many of a band's values, sorted, stand under the value given, by halving
export const countUnder = (sorted: Float32Array, value: number): number => {
  let [low, high] = [0, sorted.length];
  while (low < high) {
    const middle = (low + high) >> 1;
    if (takeOne(sorted, middle) < value) low = middle + 1;
    else high = middle;
  }
  return low;
};
