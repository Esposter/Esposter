import type { LoraMatrices } from "#src/models/LoraMatrices";

import { combineBasis } from "#src/lora/combineBasis";
import { dotProduct } from "#src/lora/dotProduct";
import { orthonormalizeColumns } from "#src/lora/orthonormalizeColumns";
import { singularValueDecomposition } from "#src/lora/singularValueDecomposition";
import { takeOne } from "@esposter/shared";

// A pair `rank` columns wide cut to the slot's rank, keeping the largest components of its product by a singular value
// Decomposition. The product is never formed: each side's columns are factored first, so the decomposition is over the
// Rank and not the layer's size
export const truncateLoraMatrices = ({ down, up }: LoraMatrices, rank: number, slotRank: number): LoraMatrices => {
  const inputDimension = down.length / rank;
  const outputDimension = up.length / rank;
  // The product is up basis times core times down basis transposed, where the core is the product of the two triangles
  const upFactors = orthonormalizeColumns(
    Array.from({ length: rank }, (_value, component) =>
      Float64Array.from({ length: outputDimension }, (_row, row) => up[row * rank + component] ?? 0),
    ),
  );
  const downFactors = orthonormalizeColumns(
    Array.from({ length: rank }, (_value, component) =>
      Float64Array.from(down.subarray(component * inputDimension, (component + 1) * inputDimension)),
    ),
  );
  const core = Array.from({ length: rank }, (_value, column) =>
    Float64Array.from({ length: rank }, (_row, row) =>
      dotProduct(
        upFactors.triangle.subarray(row * rank, (row + 1) * rank),
        downFactors.triangle.subarray(column * rank, (column + 1) * rank),
      ),
    ),
  );

  const { leftColumns, rightColumns } = singularValueDecomposition(core);
  const upMatrix = new Float32Array(outputDimension * slotRank);
  const downMatrix = new Float32Array(slotRank * inputDimension);
  for (let component = 0; component < slotRank; component++) {
    const upColumn = combineBasis(upFactors.basis, takeOne(leftColumns, component));
    for (let row = 0; row < outputDimension; row++) upMatrix[row * slotRank + component] = upColumn[row] ?? 0;

    downMatrix.set(combineBasis(downFactors.basis, takeOne(rightColumns, component)), component * inputDimension);
  }
  return { down: downMatrix, up: upMatrix };
};
