import type { LoftsRecord } from "#src/models/world/LoftsRecord";
import type { PlacedGeometry } from "genshin-engine";

import { InvalidOperationError, Operation } from "@esposter/shared";
import { createLoftsGeometry } from "genshin-engine";
import { Matrix4, Quaternion, Vector3 } from "three";

// A lofts record as the geometry of each part and the places it stands, a part no place stands left out. A place
// Whose part the record does not hold is a broken record, so it is an error rather than a part left out
export const toPlacedLofts = ({ lofts, placements }: LoftsRecord): PlacedGeometry[] => {
  const meshMatricesMap = new Map<string, Matrix4[]>();
  for (const { mesh, position, rotation, scale } of placements) {
    if (!lofts[mesh])
      throw new InvalidOperationError(Operation.Read, mesh, "has no lofts in its region's lofts record");
    const matrix = new Matrix4().compose(
      new Vector3(...position),
      new Quaternion(...rotation).normalize(),
      new Vector3(...scale),
    );
    const matrices = meshMatricesMap.get(mesh) ?? [];
    matrices.push(matrix);
    meshMatricesMap.set(mesh, matrices);
  }
  return Array.from(meshMatricesMap, ([mesh, matrices]) => ({
    geometry: createLoftsGeometry(lofts[mesh] ?? []),
    matrices,
  }));
};
