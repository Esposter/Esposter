import type { LandmarkModel } from "#src/models/world/LandmarkModel";
import type { Loft, PlacedGeometry } from "genshin-engine";

import { PartLight } from "#src/models/world/PartLight";
import { computePartMatrices } from "#src/services/world/computePartMatrices";
import { computePlacedLofts } from "#src/services/world/computePlacedLofts";
import { toMatrices } from "#src/services/world/toMatrices";
import { toPlacedGeometries } from "#src/services/world/toPlacedGeometries";
import { createStacksGeometry } from "genshin-engine";

// The geometry of each part a landmark's model holds and the places it stands, its lofts by the light they give off
// (`computePlacedLofts`) and its stacks among those that give off none
export const toPlacedParts = ({ parts, placements }: LandmarkModel): Record<PartLight, PlacedGeometry[]> => {
  const partMatricesMap = computePartMatrices(parts, placements);
  const partLofts: Record<string, Loft[]> = {};
  const placedStacks: PlacedGeometry[] = [];
  for (const [mesh, matrices] of partMatricesMap) {
    const part = parts[mesh];
    if (!part) continue;
    if ("lofts" in part) partLofts[mesh] = part.lofts;
    else placedStacks.push({ geometry: createStacksGeometry(part.stacks), matrices: toMatrices(matrices) });
  }
  const placedGeometries = toPlacedGeometries(computePlacedLofts(partLofts, partMatricesMap));
  return { ...placedGeometries, [PartLight.Plain]: [...placedGeometries[PartLight.Plain], ...placedStacks] };
};
