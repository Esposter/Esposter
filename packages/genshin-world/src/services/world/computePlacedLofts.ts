import type { PlacedLofts } from "#src/models/world/PlacedLofts";
import type { Loft } from "genshin-engine";

import { PartLight } from "#src/models/world/PartLight";
import { computeLoftSurface } from "genshin-engine/worker";

const getLoftLight = ({ glow, headPaint, shine }: Loft): PartLight => {
  if (shine) return PartLight.Shining;
  return (glow ?? headPaint?.glow) ? PartLight.Glowing : PartLight.Plain;
};
// The surface of each part's lofts and the places it stands, built once however many those are, a part no place stands
// Left out. The lofts of each light are a surface of their own, since only those that give any off hold it, and so are
// The lofts the body walks through. Each holds its places as an array of its own, since a worker hands an array over
// Only once
export const computePlacedLofts = (
  partLofts: Readonly<Record<string, readonly Loft[]>>,
  partMatricesMap: ReadonlyMap<string, Float32Array>,
): PlacedLofts[] => {
  const placedLofts: PlacedLofts[] = [];
  for (const [mesh, matrices] of partMatricesMap)
    for (const [light, lightLofts] of Map.groupBy(partLofts[mesh] ?? [], getLoftLight))
      for (const [isPassable, lofts] of Map.groupBy(lightLofts, (loft) => Boolean(loft.isPassable)))
        placedLofts.push({
          isPassable,
          light,
          matrices: new Float32Array(matrices),
          surface: computeLoftSurface(lofts),
        });
  return placedLofts;
};
