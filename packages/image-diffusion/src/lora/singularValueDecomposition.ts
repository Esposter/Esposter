import { SVD_MAX_SWEEPS, SVD_TOLERANCE } from "#src/constants";
import { dotProduct } from "#src/lora/dotProduct";
import { rotateColumnPair } from "#src/lora/rotateColumnPair";
import { takeOne } from "@esposter/shared";

// One-sided Jacobi: column pairs are rotated until each pair is orthogonal. The rotated columns are then the left
// Singular vectors scaled by their singular values, and the accumulated rotations are the right singular vectors.
// Columns come back largest singular value first
export const singularValueDecomposition = (
  columns: Float64Array[],
): { leftColumns: Float64Array[]; rightColumns: Float64Array[] } => {
  const count = columns.length;
  const leftColumns = columns.map((column) => Float64Array.from(column));
  const rightColumns = Array.from({ length: count }, (_value, index) => {
    const column = new Float64Array(count);
    column[index] = 1;
    return column;
  });

  for (let sweep = 0; sweep < SVD_MAX_SWEEPS; sweep++) {
    let rotated = false;
    for (let first = 0; first < count; first++)
      for (let second = first + 1; second < count; second++) {
        const firstColumn = takeOne(leftColumns, first);
        const secondColumn = takeOne(leftColumns, second);
        const alpha = dotProduct(firstColumn, firstColumn);
        const beta = dotProduct(secondColumn, secondColumn);
        const gamma = dotProduct(firstColumn, secondColumn);
        if (Math.abs(gamma) <= SVD_TOLERANCE * Math.sqrt(alpha * beta)) continue;

        rotated = true;
        const ratio = (beta - alpha) / (2 * gamma);
        const sign = ratio < 0 ? -1 : 1;
        const tangent = sign / (Math.abs(ratio) + Math.sqrt(1 + ratio * ratio));
        const cosine = 1 / Math.sqrt(1 + tangent * tangent);
        rotateColumnPair(firstColumn, secondColumn, cosine, cosine * tangent);
        rotateColumnPair(takeOne(rightColumns, first), takeOne(rightColumns, second), cosine, cosine * tangent);
      }
    if (!rotated) break;
  }

  const norms = leftColumns.map((column) => Math.sqrt(dotProduct(column, column)));
  const order = Array.from({ length: count }, (_value, index) => index).toSorted(
    (firstIndex, secondIndex) => takeOne(norms, secondIndex) - takeOne(norms, firstIndex),
  );
  return {
    leftColumns: order.map((index) => takeOne(leftColumns, index)),
    rightColumns: order.map((index) => takeOne(rightColumns, index)),
  };
};
