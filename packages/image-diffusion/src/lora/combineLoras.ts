import type { LoraChange } from "#src/models/LoraChange";
import type { LoraMatrices } from "#src/models/LoraMatrices";

import { combineBasis } from "#src/lora/combineBasis";
import { dotProduct } from "#src/lora/dotProduct";
import { orthonormalizeColumns } from "#src/lora/orthonormalizeColumns";
import { singularValueDecomposition } from "#src/lora/singularValueDecomposition";
import { takeOne } from "@esposter/shared";

// Several LoRAs' changes to one layer, summed at their scales and truncated to the slot's rank by a singular value
// Decomposition. The sum is never formed: each change's columns are factored first, so the decomposition is over the
// Total rank and not the layer's size
export const combineLoras = (changes: readonly LoraChange[], slotRank: number): LoraMatrices => {
  const { inputDimension, outputDimension } = takeOne(changes, 0);
  // Each component of each change is one column of the up side and one column of the down side
  const upColumns: Float64Array[] = [];
  const downColumns: Float64Array[] = [];
  for (const change of changes)
    for (let component = 0; component < change.rank; component++) {
      upColumns.push(
        Float64Array.from(
          { length: outputDimension },
          (_value, row) => change.scale * (change.up[row * change.rank + component] ?? 0),
        ),
      );
      downColumns.push(
        Float64Array.from(
          { length: inputDimension },
          (_value, column) => change.down[component * inputDimension + column] ?? 0,
        ),
      );
    }

  // The change is up basis times core times down basis transposed, where the core is the product of the two triangles
  const up = orthonormalizeColumns(upColumns);
  const down = orthonormalizeColumns(downColumns);
  const count = upColumns.length;
  const core = Array.from({ length: count }, (_value, column) =>
    Float64Array.from({ length: count }, (_row, row) =>
      dotProduct(
        up.triangle.subarray(row * count, (row + 1) * count),
        down.triangle.subarray(column * count, (column + 1) * count),
      ),
    ),
  );

  const { leftColumns, rightColumns } = singularValueDecomposition(core);
  const kept = Math.min(slotRank, count);
  const upMatrix = new Float32Array(outputDimension * slotRank);
  const downMatrix = new Float32Array(slotRank * inputDimension);
  for (let component = 0; component < kept; component++) {
    const upColumn = combineBasis(up.basis, takeOne(leftColumns, component));
    for (let row = 0; row < outputDimension; row++) upMatrix[row * slotRank + component] = upColumn[row] ?? 0;

    const downRow = combineBasis(down.basis, takeOne(rightColumns, component));
    for (let column = 0; column < inputDimension; column++)
      downMatrix[component * inputDimension + column] = downRow[column] ?? 0;
  }
  return { down: downMatrix, up: upMatrix };
};
