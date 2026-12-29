import type { LoftsRecord } from "#src/models/world/LoftsRecord";
import type { PlacedLofts } from "#src/models/world/PlacedLofts";

import { computePartMatrices } from "#src/services/world/computePartMatrices";
import { computePlacedLofts } from "#src/services/world/computePlacedLofts";

// A lofts record as the surface of each part and the places it stands
export const toPlacedLofts = ({ lofts, placements }: LoftsRecord): PlacedLofts[] =>
  computePlacedLofts(lofts, computePartMatrices(lofts, placements));
