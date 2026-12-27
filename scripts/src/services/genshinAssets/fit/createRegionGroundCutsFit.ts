import type { RunFitEntry } from "#src/models/genshinAssets/fit/RunFitEntry";
import type { LoftsRecord } from "genshin-world";

import { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import { computeFloorHeights } from "#src/services/genshinAssets/fit/computeFloorHeights";
import { readRunRecord } from "#src/services/genshinAssets/fit/readRunRecord";
import { toGroundCuts } from "#src/services/genshinAssets/fit/toGroundCuts";
import { readWorldGroundHeight } from "#src/services/genshinAssets/shared/readWorldGroundHeight";
import { readWorldOrigin } from "#src/services/genshinAssets/world/readWorldOrigin";
import { readWorldTerrainHeight } from "#src/services/genshinAssets/world/readWorldTerrainHeight";
import { GameDataset } from "genshin-world/definitions";
import { toPlacedLofts } from "genshin-world/worldHeight";

// Metres between the nodes the ground is lowered at, and how far beneath a floor it is left, which is how far the
// Game's own terrain lies beneath its plazas
const SPACING = 2;
const CLEARANCE = 0.3;
// A region's ground cuts fit, published as the region's own record, `regions/<region>/ground-cuts`: how far its ground
// Is lowered so the floors of its lofts show. The fitted ground runs smooth under a city, so it stands above the lower
// Steps of a stair or the edge of a terrace the game's own terrain passes beneath. The game's terrain says only which
// Floors lie over the land; how far each is cut is our ground less our floor
export const createRegionGroundCutsFit =
  (region: DerivedAssetComponent): RunFitEntry[1] =>
  async (_options, fittedObjects) => {
    const [lofts, [originX, originY, originZ], getGameHeight, getGroundHeight] = await Promise.all([
      readRunRecord<LoftsRecord>(`${GameDataset.Regions}/${region}/lofts`, fittedObjects),
      readWorldOrigin(DerivedAssetComponent.Windrise),
      readWorldTerrainHeight(region),
      readWorldGroundHeight({ isUncut: true }),
    ]);
    const rowFloorsMap = computeFloorHeights(
      // What the body walks through is no floor
      Object.values(toPlacedLofts(lofts))
        .flat()
        .filter(({ isPassable }) => !isPassable),
      (x, z) => getGameHeight(originX + x, originZ - z) - originY,
      { spacing: SPACING, tolerance: CLEARANCE },
    );
    const cuts = toGroundCuts(rowFloorsMap, getGroundHeight, { clearance: CLEARANCE, spacing: SPACING });
    const floorCount = rowFloorsMap.values().reduce((sum, floors) => sum + floors.size, 0);
    const cutCount = cuts.runs.reduce((sum, { depths }) => sum + depths.length, 0);
    return {
      notes: [
        `${region} ground cuts: ${cutCount} of the ${floorCount} nodes a floor covers, in ${cuts.runs.length} runs`,
      ],
      objects: { [`${GameDataset.Regions}/${region}/ground-cuts`]: cuts },
    };
  };
