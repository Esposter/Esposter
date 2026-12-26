import type { LandmarkModel } from "#src/models/world/LandmarkModel";
import type { BufferGeometry } from "three";

import { toPlacedParts } from "#src/services/world/toPlacedParts";
import { createPlacedGeometry } from "genshin-engine";

// A landmark's model round the point it stands on: one geometry of all its parts, and one of those that glow beside it
// Where any does, since they alone hold the light they give off
export const createLandmarkModelGeometries = (
  model: LandmarkModel,
): { glowing?: BufferGeometry | undefined; plain: BufferGeometry } => {
  const { glowing, plain } = toPlacedParts(model);
  const geometries = {
    glowing: glowing.length > 0 ? createPlacedGeometry(glowing) : undefined,
    plain: createPlacedGeometry(plain),
  };
  for (const { geometry } of [...glowing, ...plain]) geometry.dispose();
  return geometries;
};
