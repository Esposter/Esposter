import type { WaterSurface } from "genshin-engine";

import { computeOutlineArea } from "#src/services/genshinAssets/fit/computeOutlineArea";
import { WATER_MAX_GROUND_DISTANCE } from "#src/services/genshinAssets/shared/constants";
import { computeMedian } from "#src/services/recreation/statistics/computeMedian";
import { takeOne } from "@esposter/shared";

// The waters that lie on the ground, with the region's sea whatever its depth, the level the most of its water lies
// At. What is left out is a basin in a building or a ledge of a fall, standing over open ground that a body under it
// Would swim up from, and a cave's pool, under ground that hides it
export const selectGroundedWaters = (
  waters: readonly WaterSurface[],
  getGroundHeight: (x: number, z: number) => number,
): WaterSurface[] => {
  const levelAreaMap = new Map<number, number>();
  for (const { level, outline } of waters)
    levelAreaMap.set(level, (levelAreaMap.get(level) ?? 0) + computeOutlineArea(outline));
  const [seaLevel] = takeOne([...levelAreaMap].toSorted(([, firstArea], [, secondArea]) => secondArea - firstArea));
  return waters.filter(({ level, outline }) => {
    if (level === seaLevel) return true;
    const groundHeight = computeMedian(outline.map(({ x, z }) => getGroundHeight(x, z)));
    return Math.abs(groundHeight - level) <= WATER_MAX_GROUND_DISTANCE;
  });
};
