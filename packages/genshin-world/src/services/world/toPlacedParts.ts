import type { LandmarkModel } from "#src/models/world/LandmarkModel";
import type { PlacedGeometry } from "genshin-engine";

import { InvalidOperationError, Operation } from "@esposter/shared";
import { createLoftsGeometry, createStacksGeometry } from "genshin-engine";
import { Matrix4, Quaternion, Vector3 } from "three";

// The geometry of each part a record holds and the places it stands, built once however many those are, a part no place
// Stands left out. The lofts that glow, a part's windows and lamps, are a geometry of their own beside the rest of it,
// Since they alone hold the light they give off. A place whose part the record does not hold is a broken record, so it
// Is an error rather than a part left out
export const toPlacedParts = ({ parts, placements }: LandmarkModel): Record<"glowing" | "plain", PlacedGeometry[]> => {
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
  const glowing: PlacedGeometry[] = [];
  const plain: PlacedGeometry[] = [];
  for (const [mesh, matrices] of meshMatricesMap) {
    const part = parts[mesh];
    if (!part) continue;
    if ("stacks" in part) {
      plain.push({ geometry: createStacksGeometry(part.stacks), matrices });
      continue;
    }
    const glowingLofts = part.lofts.filter(({ glow }) => glow);
    const plainLofts = part.lofts.filter(({ glow }) => !glow);
    if (glowingLofts.length > 0) glowing.push({ geometry: createLoftsGeometry(glowingLofts), matrices });
    if (plainLofts.length > 0) plain.push({ geometry: createLoftsGeometry(plainLofts), matrices });
  }
  return { glowing, plain };
};
