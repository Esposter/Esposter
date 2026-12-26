import type { Landmark } from "#src/models/world/Landmark";
import type { LandmarkModel } from "#src/models/world/LandmarkModel";
import type { LandmarkModelId } from "#src/models/world/LandmarkModelId";

import { landmarkModelSchema } from "#src/models/world/LandmarkModel";
import { readGameData } from "#src/services/data/readGameData";
import { checkIsModelledLandmark } from "#src/services/world/checkIsModelledLandmark";

// The models a region's landmarks are drawn as, read with the region's data as it comes within reach. Every model id
// Has its own record, which the key's type holds the publish to
export const readRegionLandmarkModels = async (
  gameDataBaseUrl: string,
  landmarks: readonly Landmark[],
): Promise<ReadonlyMap<LandmarkModelId, LandmarkModel>> => {
  const modelIds = new Set(
    landmarks.filter((landmark) => checkIsModelledLandmark(landmark)).map(({ modelId }) => modelId),
  );
  return new Map(
    await Promise.all(
      Array.from(
        modelIds,
        async (modelId) =>
          [modelId, await readGameData(gameDataBaseUrl, `landmarkModels/${modelId}`, landmarkModelSchema)] as const,
      ),
    ),
  );
};
