// Rotates two columns in place by one Jacobi angle, given as its cosine and sine
export const rotateColumnPair = (first: Float64Array, second: Float64Array, cosine: number, sine: number): void => {
  for (let index = 0; index < first.length; index++) {
    const firstValue = first[index] ?? 0;
    const secondValue = second[index] ?? 0;
    first[index] = cosine * firstValue - sine * secondValue;
    second[index] = sine * firstValue + cosine * secondValue;
  }
};
