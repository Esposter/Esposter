import type { PlacedGeometry } from "genshin-engine";
import type { BufferGeometry } from "three";

import { PartLight } from "#src/models/world/PartLight";
import { createPlacedGeometry } from "genshin-engine";

// A landmark's model round the point it stands on, from the geometry of each of its parts (`toPlacedParts`), which it
// Frees: one geometry of them all for each light any of them gives off
export const createLandmarkModelGeometries = (
  placedParts: Readonly<Record<PartLight, readonly PlacedGeometry[]>>,
): ReadonlyMap<PartLight, BufferGeometry> => {
  const lights = Object.values(PartLight).filter((light) => placedParts[light].length > 0);
  const lightGeometryMap = new Map(lights.map((light) => [light, createPlacedGeometry(placedParts[light])]));
  for (const { geometry } of Object.values(placedParts).flat()) geometry.dispose();
  return lightGeometryMap;
};
