import type { LandmarkModel } from "#src/models/world/LandmarkModel";
import type { Loft, PlacedGeometry } from "genshin-engine";

import { PartLight } from "#src/models/world/PartLight";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { createLoftsGeometry, createStacksGeometry } from "genshin-engine";
import { Matrix4, Quaternion, Vector3 } from "three";

const getLoftLight = ({ glow, headPaint, shine }: Loft): PartLight => {
  if (shine) return PartLight.Shining;
  return (glow ?? headPaint?.glow) ? PartLight.Glowing : PartLight.Plain;
};
// The geometry of each part a record holds and the places it stands, built once however many those are, a part no place
// Stands left out. The lofts of each light are a geometry of their own, since only those that give any off hold it, and
// So are the lofts the body walks through. A place whose part the record does not hold is a broken record, so it is an
// Error rather than a part left out
export const toPlacedParts = ({ parts, placements }: LandmarkModel): Record<PartLight, PlacedGeometry[]> => {
  const meshMatricesMap = new Map<string, Matrix4[]>();
  for (const { mesh, position, rotation, scale } of placements) {
    if (!parts[mesh])
      throw new InvalidOperationError(Operation.Read, mesh, "is placed by a record that holds no such part");
    const matrix = new Matrix4().compose(
      new Vector3(...position),
      new Quaternion(...rotation).normalize(),
      new Vector3(...scale),
    );
    const matrices = meshMatricesMap.get(mesh) ?? [];
    matrices.push(matrix);
    meshMatricesMap.set(mesh, matrices);
  }
  const placedParts: Record<PartLight, PlacedGeometry[]> = {
    [PartLight.Glowing]: [],
    [PartLight.Plain]: [],
    [PartLight.Shining]: [],
  };
  for (const [mesh, matrices] of meshMatricesMap) {
    const part = parts[mesh];
    if (!part) continue;
    if ("stacks" in part) {
      placedParts[PartLight.Plain].push({ geometry: createStacksGeometry(part.stacks), matrices });
      continue;
    }
    for (const [light, lightLofts] of Map.groupBy(part.lofts, getLoftLight))
      for (const [isPassable, lofts] of Map.groupBy(lightLofts, (loft) => Boolean(loft.isPassable)))
        placedParts[light].push({ geometry: createLoftsGeometry(lofts), ...(isPassable && { isPassable }), matrices });
  }
  return placedParts;
};
