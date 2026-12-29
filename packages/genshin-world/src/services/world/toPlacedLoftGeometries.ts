import type { LoftsRecord } from "#src/models/world/LoftsRecord";
import type { PlacedGeometry } from "genshin-engine";

import { toPlacedGeometries } from "#src/services/world/toPlacedGeometries";
import { toPlacedLofts } from "#src/services/world/toPlacedLofts";

// A lofts record as the geometry of each part and the places it stands, whatever light it gives off
export const toPlacedLoftGeometries = (record: LoftsRecord): PlacedGeometry[] =>
  Object.values(toPlacedGeometries(toPlacedLofts(record))).flat();
