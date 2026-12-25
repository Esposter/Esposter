import type { LoftsRecord } from "#src/models/world/LoftsRecord";
import type { PlacedGeometry } from "genshin-engine";

import { InvalidOperationError, Operation } from "@esposter/shared";
import { createLoftsGeometry } from "genshin-engine";
import { Matrix4, Quaternion, Vector3 } from "three";

// A lofts record as the geometry of each part and the places it stands, a part no place stands left out. The lofts that
// Glow, a part's windows and lamps, are a geometry of their own beside the rest of it, since they alone hold the light
// They give off. A place whose part the record does not hold is a broken record, so it is an error rather than a part
// Left out
export const toPlacedLofts = ({
  lofts,
  placements,
}: LoftsRecord): Record<"glowingLofts" | "placedLofts", PlacedGeometry[]> => {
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
  const toPlacedGeometries = (isGlowing: boolean): PlacedGeometry[] =>
    [...meshMatricesMap].flatMap(([mesh, matrices]) => {
      const partLofts = (lofts[mesh] ?? []).filter(({ glow }) => Boolean(glow) === isGlowing);
      return partLofts.length > 0 ? [{ geometry: createLoftsGeometry(partLofts), matrices }] : [];
    });
  return { glowingLofts: toPlacedGeometries(true), placedLofts: toPlacedGeometries(false) };
};
