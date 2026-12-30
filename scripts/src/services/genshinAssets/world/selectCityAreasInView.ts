import type { CityArea } from "#src/models/genshinAssets/world/CityArea";
import type { CityAreaExtent } from "#src/models/genshinAssets/world/CityAreaExtent";
import type { GroundPoint } from "genshin-engine";

import { computeExtentGap } from "#src/services/genshinAssets/world/computeExtentGap";
import { toPointExtent } from "#src/services/genshinAssets/world/toPointExtent";

// The city areas a capital's view covers, nearest first: every one whose extent comes within `reach` of its place. A
// Capital is laid out across several areas, each its own blob (Inazuma City's lower town, upper town and Keep among
// Them), so the view reads every one it reaches rather than the one the capital stands in, and every one that meets the
// Extent of an area its ground is fitted in
export const selectCityAreasInView = (
  areas: readonly CityArea[],
  point: GroundPoint,
  reach: number,
  outlineExtents: readonly CityAreaExtent[],
): CityArea[] =>
  areas
    .map((area) => ({ area, distance: computeExtentGap(area.extent, toPointExtent(point)) }))
    .filter(
      ({ area, distance }) =>
        distance <= reach || outlineExtents.some((outlineExtent) => computeExtentGap(area.extent, outlineExtent) === 0),
    )
    .toSorted((firstArea, secondArea) => firstArea.distance - secondArea.distance)
    .map(({ area }) => area);
