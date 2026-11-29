import { takeOne } from "@esposter/shared";

// The vector a basis combines to with the given coefficients, one per direction
export const combineBasis = (basis: Float64Array[], coefficients: Float64Array): Float64Array => {
  const combined = new Float64Array(takeOne(basis, 0).length);
  for (let index = 0; index < basis.length; index++) {
    const direction = takeOne(basis, index);
    const coefficient = coefficients[index] ?? 0;
    for (let row = 0; row < combined.length; row++)
      combined[row] = (combined[row] ?? 0) + coefficient * (direction[row] ?? 0);
  }
  return combined;
};
