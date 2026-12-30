import type { ComposedRegion } from "#src/models/genshinAssets/fit/ComposedRegion";
import type { GroundPieceFit } from "#src/models/genshinAssets/fit/GroundPieceFit";
import type { RegionGround } from "genshin-world";

import { toLaidGround } from "genshin-world/definitions";
import { createWorldHeight } from "genshin-world/worldHeight";

// The height the world draws a region's fitted pieces at, laid over Windrise's base by the function the world lays them
// With
export const createComposedGroundHeight = (
  base: [RegionGround, ...RegionGround[]],
  region: ComposedRegion,
  fits: readonly GroundPieceFit[],
): ((x: number, z: number) => number) =>
  createWorldHeight(base, [
    { grounds: fits.flatMap(({ key, measure }) => (measure ? [toLaidGround(key, measure.ground, [region])] : [])) },
  ]);
