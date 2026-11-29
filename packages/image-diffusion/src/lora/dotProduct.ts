// The sum of the products of two vectors' components, which are as long as each other
export const dotProduct = (first: Float64Array, second: Float64Array): number => {
  let sum = 0;
  for (let index = 0; index < first.length; index++) sum += (first[index] ?? 0) * (second[index] ?? 0);
  return sum;
};
