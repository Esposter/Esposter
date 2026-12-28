import type { LoftsRecord } from "#src/models/world/LoftsRecord";
import type { PartLight } from "#src/models/world/PartLight";
import type { PlacedGeometry } from "genshin-engine";

import { toPlacedParts } from "#src/services/world/toPlacedParts";

// A lofts record as the geometry of each part and the places it stands, by the light its lofts give off
// (`toPlacedParts`)
export const toPlacedLofts = ({ lofts, placements }: LoftsRecord): Record<PartLight, PlacedGeometry[]> => {
  const parts = Object.fromEntries(Object.entries(lofts).map(([mesh, partLofts]) => [mesh, { lofts: partLofts }]));
  return toPlacedParts({ parts, placements });
};
