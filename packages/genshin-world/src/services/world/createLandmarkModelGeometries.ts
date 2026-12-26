import type { LandmarkModel } from "#src/models/world/LandmarkModel";
import type { PlacedGeometry } from "genshin-engine";
import type { BufferGeometry } from "three";

import { InvalidOperationError, Operation } from "@esposter/shared";
import { createLoftsGeometry, createPlacedGeometry, createStacksGeometry } from "genshin-engine";
import { Matrix4, Quaternion, Vector3 } from "three";

// A landmark's model round the point it stands on: one geometry of all its parts, and one of those that glow beside it
// Where any does, since they alone hold the light they give off. A part the record does not hold is a broken record, so
// It is an error rather than a part left out
export const createLandmarkModelGeometries = ({
  parts,
  placements,
}: LandmarkModel): { glowing?: BufferGeometry | undefined; plain: BufferGeometry } => {
  const glowing: PlacedGeometry[] = [];
  const plain: PlacedGeometry[] = [];
  for (const { mesh, position, rotation, scale } of placements) {
    const part = parts[mesh];
    if (!part)
      throw new InvalidOperationError(Operation.Read, mesh, "is placed by a landmark's model that holds no such part");
    const matrices = [
      new Matrix4().compose(new Vector3(...position), new Quaternion(...rotation).normalize(), new Vector3(...scale)),
    ];
    if ("stacks" in part) {
      plain.push({ geometry: createStacksGeometry(part.stacks), matrices });
      continue;
    }
    const glowingLofts = part.lofts.filter(({ glow }) => glow);
    const plainLofts = part.lofts.filter(({ glow }) => !glow);
    if (glowingLofts.length > 0) glowing.push({ geometry: createLoftsGeometry(glowingLofts), matrices });
    if (plainLofts.length > 0) plain.push({ geometry: createLoftsGeometry(plainLofts), matrices });
  }
  const geometries = {
    glowing: glowing.length > 0 ? createPlacedGeometry(glowing) : undefined,
    plain: createPlacedGeometry(plain),
  };
  for (const { geometry } of [...glowing, ...plain]) geometry.dispose();
  return geometries;
};
