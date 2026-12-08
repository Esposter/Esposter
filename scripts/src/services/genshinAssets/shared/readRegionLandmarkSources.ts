import type { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";

import { readWorldGroundHeight } from "#src/services/genshinAssets/shared/readWorldGroundHeight";
import { readWorldOptions } from "#src/services/genshinAssets/world/readWorldOptions";
import { readWorldOrigin } from "#src/services/genshinAssets/world/readWorldOrigin";
import { readWorldPlacements } from "#src/services/genshinAssets/world/readWorldPlacements";

// What a region's landmarks are placed and checked from, read together: the landmarks the world names, the component's
// Placements and origin, and the ground's height. The region's data file is read by each caller, since a rewrite and a
// Check hold it to different stamps
export const readRegionLandmarkSources = async (
  component: DerivedAssetComponent,
): Promise<{
  getWorldHeight: Awaited<ReturnType<typeof readWorldGroundHeight>>;
  origin: Awaited<ReturnType<typeof readWorldOrigin>>;
  placements: Awaited<ReturnType<typeof readWorldPlacements>>;
  regionLandmarks: NonNullable<NonNullable<Awaited<ReturnType<typeof readWorldOptions>>>["regionLandmarks"]>;
}> => {
  const regionLandmarks = (await readWorldOptions(component))?.regionLandmarks ?? [];
  const [placements, origin, getWorldHeight] = await Promise.all([
    readWorldPlacements(component),
    readWorldOrigin(component),
    readWorldGroundHeight(),
  ]);
  return { getWorldHeight, origin, placements, regionLandmarks };
};
