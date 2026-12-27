import type { RegionId } from "#src/models/shared/RegionId";
import type { KresnikTorchLandmark } from "#src/models/world/KresnikTorchLandmark";

import { LandmarkKind } from "#src/models/world/LandmarkKind";
import { LandmarkModelId } from "#src/models/world/LandmarkModelId";
import { mapPlaceSchema } from "#src/models/world/MapPlace";
import { checkIsGameDataKey } from "#src/services/data/checkIsGameDataKey";
import { readGameData } from "#src/services/data/readGameData";
import { z } from "zod";

// A region's Kresnik's Torches as the landmarks the world stands them as, at each place the `torches` publish of
// `genshin:assets` holds for the region. The map gives no height and no turn, so each stands on the ground as its model
// Does. A region the lock holds no places for has none
export const readRegionKresnikTorchLandmarks = async (
  gameDataBaseUrl: string,
  regionId: RegionId,
): Promise<KresnikTorchLandmark[]> => {
  const key = `kresnikTorchPlaces/${regionId}`;
  if (!checkIsGameDataKey(key)) return [];
  const places = await readGameData(gameDataBaseUrl, key, z.array(mapPlaceSchema));
  return places.map(({ id, position }) => ({
    heightOffset: 0,
    id,
    kind: LandmarkKind.KresnikTorch,
    modelId: LandmarkModelId.KresnikTorch,
    position,
    rotation: 0,
  }));
};
