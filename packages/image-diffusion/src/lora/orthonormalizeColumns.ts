import { SVD_TOLERANCE } from "#src/constants";
import { dotProduct } from "#src/lora/dotProduct";
import { takeOne } from "@esposter/shared";

// Modified Gram-Schmidt: an orthonormal basis of the columns' span, and an upper triangle whose row i holds the
// Coefficients each later column takes on basis vector i. A column already in the span of the ones before it gets a
// Zero basis vector, which contributes nothing to any product built from the basis
export const orthonormalizeColumns = (columns: Float64Array[]): { basis: Float64Array[]; triangle: Float64Array } => {
  const count = columns.length;
  const basis: Float64Array[] = [];
  const triangle = new Float64Array(count * count);
  for (let column = 0; column < count; column++) {
    const vector = Float64Array.from(takeOne(columns, column));
    for (let previous = 0; previous < column; previous++) {
      const direction = takeOne(basis, previous);
      const coefficient = dotProduct(direction, vector);
      triangle[previous * count + column] = coefficient;
      for (let index = 0; index < vector.length; index++)
        vector[index] = (vector[index] ?? 0) - coefficient * (direction[index] ?? 0);
    }

    const norm = Math.sqrt(dotProduct(vector, vector));
    triangle[column * count + column] = norm;
    basis.push(norm > SVD_TOLERANCE ? vector.map((value) => value / norm) : new Float64Array(vector.length));
  }
  return { basis, triangle };
};
