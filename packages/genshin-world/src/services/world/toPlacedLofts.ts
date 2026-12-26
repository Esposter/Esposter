import type { LoftsRecord } from "#src/models/world/LoftsRecord";
import type { PlacedGeometry } from "genshin-engine";

import { toPlacedParts } from "#src/services/world/toPlacedParts";

// A lofts record as the geometry of each part and the places it stands, its glowing lofts apart (`toPlacedParts`)
export const toPlacedLofts = ({
  lofts,
  placements,
}: LoftsRecord): Record<"glowingLofts" | "placedLofts", PlacedGeometry[]> => {
  const parts = Object.fromEntries(Object.entries(lofts).map(([mesh, partLofts]) => [mesh, { lofts: partLofts }]));
  const { glowing, plain } = toPlacedParts({ parts, placements });
  return { glowingLofts: glowing, placedLofts: plain };
};
