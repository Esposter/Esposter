import type { GroundCutsGrid } from "genshin-engine";

import { readGameDataLock } from "#src/services/gameData/readGameDataLock";
import { readPublishedGameData } from "#src/services/gameData/readPublishedGameData";
import { readCatalogueRegions } from "#src/services/genshinAssets/shared/readCatalogueRegions";
import { readPublishedRegionGround } from "#src/services/genshinAssets/shared/readPublishedRegionGround";
import { readWorldBaseGrounds } from "#src/services/genshinAssets/shared/readWorldBaseGrounds";
import { createGroundCutsGrid } from "genshin-engine";
import {
  GameDataset,
  groundCutsSchema,
  parseGroundPieceKey,
  selectLaidGroundKeys,
  toLaidGround,
} from "genshin-world/definitions";
import { createWorldHeight } from "genshin-world/worldHeight";

// The world's one ground as the scene draws it, in the world's axes round the oak's foot: Windrise's ground, its record
// Or its quarters, with every region's laid over it through the selection the runtime lays by, each as the game data
// Holds it, and each piece as the surface of its own outline, cut beneath its region's floors. The fit that makes the
// Cuts reads it uncut, so a second run never cuts from a ground its first already lowered
export const readWorldGroundHeight = async ({ isUncut = false }: { isUncut?: boolean } = {}): Promise<
  (x: number, z: number) => number
> => {
  const { objects } = await readGameDataLock();
  const lockKeys = Object.keys(objects);
  const [baseGrounds, regions] = await Promise.all([readWorldBaseGrounds(lockKeys), readCatalogueRegions()]);
  const readCuts = async (region: string): Promise<GroundCutsGrid | undefined> => {
    const cutsKey = `${GameDataset.Regions}/${region}/ground-cuts`;
    if (isUncut || !Object.hasOwn(objects, cutsKey)) return undefined;
    return createGroundCutsGrid(groundCutsSchema.parse(await readPublishedGameData(cutsKey)));
  };
  const regionGroundKeysMap = Map.groupBy(selectLaidGroundKeys(lockKeys), (key) => parseGroundPieceKey(key).region);
  const laidRegions = await Promise.all(
    Array.from(regionGroundKeysMap, async ([region, keys]) => {
      const [cuts, grounds] = await Promise.all([
        readCuts(region),
        Promise.all(keys.map(async (key) => toLaidGround(key, await readPublishedRegionGround(key), regions))),
      ]);
      return { cuts, grounds };
    }),
  );
  return createWorldHeight(baseGrounds, laidRegions);
};
