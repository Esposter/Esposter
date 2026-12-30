import type { LoftsRecord } from "#src/models/world/LoftsRecord";
import type { PlacedGeometry } from "genshin-engine";

import { PartLight } from "#src/models/world/PartLight";
import { toPlacedGeometries } from "#src/services/world/toPlacedGeometries";
import { toPlacedLofts } from "#src/services/world/toPlacedLofts";

// The parts of a lofts record that stand in a lamp's way, as the geometry of each and the places it stands: all but
// Those that glow, which are the glass of the lanterns and windows the lamps shine out of
export const toCastingLoftGeometries = (record: LoftsRecord): PlacedGeometry[] => {
  const { [PartLight.Plain]: plain, [PartLight.Shining]: shining } = toPlacedGeometries(toPlacedLofts(record));
  return [...plain, ...shining];
};
