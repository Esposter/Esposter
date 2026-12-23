// The normal equations of a least-squares fit: each row's weighted outer product summed into the matrix on the left,
// And each row's target summed into the vector on the right. A row weighed at nothing and a row's zero entry add
// Nothing, so each is passed over. A sky's fit sums every pixel on every pass, so the entries are read by index: an
// Iterator over each row was most of a cloud solve's time
export const accumulateNormalEquations = (
  rows: readonly { row: readonly number[]; target: number; weight: number }[],
  unknownCount: number,
): { gram: number[][]; right: number[] } => {
  const gram = Array.from({ length: unknownCount }, () => Array.from({ length: unknownCount }, () => 0));
  const right = Array.from({ length: unknownCount }, () => 0);
  for (const { row, target, weight } of rows) {
    if (weight === 0) continue;
    for (let first = 0; first < row.length; first++) {
      const firstValue = row[first] ?? 0;
      if (firstValue === 0) continue;
      right[first] = (right[first] ?? 0) + weight * firstValue * target;
      const gramRow = gram[first] ?? [];
      for (let second = 0; second < row.length; second++)
        gramRow[second] = (gramRow[second] ?? 0) + weight * firstValue * (row[second] ?? 0);
    }
  }
  return { gram, right };
};
