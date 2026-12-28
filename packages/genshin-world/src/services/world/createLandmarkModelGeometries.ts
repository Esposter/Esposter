import type { LandmarkModel } from "#src/models/world/LandmarkModel";
import type { BufferGeometry } from "three";

import { PartLight } from "#src/models/world/PartLight";
import { toPlacedParts } from "#src/services/world/toPlacedParts";
import { createPlacedGeometry } from "genshin-engine";

// A landmark's model round the point it stands on: one geometry of all its parts for each light any of them gives off
export const createLandmarkModelGeometries = (model: LandmarkModel): ReadonlyMap<PartLight, BufferGeometry> => {
  const placedParts = toPlacedParts(model);
  const lights = Object.values(PartLight).filter((light) => placedParts[light].length > 0);
  const lightGeometryMap = new Map(lights.map((light) => [light, createPlacedGeometry(placedParts[light])]));
  for (const { geometry } of Object.values(placedParts).flat()) geometry.dispose();
  return lightGeometryMap;
};
