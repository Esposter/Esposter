import type { LoftsRecord } from "#src/models/world/LoftsRecord";

import { MATRIX_SIZE } from "#src/services/constants";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { Matrix4, Quaternion, Vector3 } from "three";

// Each place a part stands as a matrix, sixteen numbers a place by its columns, by the part's name. A place whose part
// The record does not hold is a broken record, so it is an error rather than a part left out
export const computePartMatrices = (
  parts: Readonly<Record<string, unknown>>,
  placements: LoftsRecord["placements"],
): ReadonlyMap<string, Float32Array> => {
  const matrix = new Matrix4();
  const [origin, turn, size] = [new Vector3(), new Quaternion(), new Vector3()];
  return new Map(
    Array.from(
      Map.groupBy(placements, ({ mesh }) => mesh),
      ([mesh, partPlacements]) => {
        if (!parts[mesh])
          throw new InvalidOperationError(Operation.Read, mesh, "is placed by a record that holds no such part");
        const matrices = new Float32Array(partPlacements.length * MATRIX_SIZE);
        for (const [index, { position, rotation, scale }] of partPlacements.entries())
          matrix
            .compose(origin.set(...position), turn.set(...rotation).normalize(), size.set(...scale))
            .toArray(matrices, index * MATRIX_SIZE);
        return [mesh, matrices];
      },
    ),
  );
};
