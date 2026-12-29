import type { RegionId } from "#src/models/shared/RegionId";
import type { LoadedRegion } from "#src/models/world/LoadedRegion";

import { halosRecordSchema } from "#src/models/world/HalosRecord";
import { lampsRecordSchema } from "#src/models/world/LampsRecord";
import { readRegionOfferingLandmarks } from "#src/services/offering/readRegionOfferingLandmarks";
import { readRegionCloudBank } from "#src/services/world/readRegionCloudBank";
import { readRegionData } from "#src/services/world/readRegionData";
import { readRegionGrades } from "#src/services/world/readRegionGrades";
import { readRegionKresnikTorchLandmarks } from "#src/services/world/readRegionKresnikTorchLandmarks";
import { readRegionLandmarkModels } from "#src/services/world/readRegionLandmarkModels";
import { readRegionLofts } from "#src/services/world/readRegionLofts";
import { readRegionPalettes } from "#src/services/world/readRegionPalettes";
import { readRegionRecord } from "#src/services/world/readRegionRecord";
import { readRegionRockLandmarks } from "#src/services/world/readRegionRockLandmarks";

// A region as it loads in reach: its data as the host serves it with its Kresnik's Torches, then the models its
// Landmarks are drawn as, the palettes of the kits its buildings are built by, the hosted rocks and offerings its
// Landmarks take, its lofts, halos and lamps, and its skies' cloud banks and grades, so each hosted record a region
// Draws with is read only once the region comes within reach. Its ground pieces are read by their own areas' reach, not
// Here. Rejected when any of its reads fails
export const readLoadedRegion = async (
  regionDataBaseUrl: string,
  gameDataBaseUrl: string,
  id: RegionId,
  createLoftsWorker: () => Worker,
): Promise<LoadedRegion> => {
  const [regionData, torchLandmarks] = await Promise.all([
    readRegionData(regionDataBaseUrl, id),
    readRegionKresnikTorchLandmarks(gameDataBaseUrl, id),
  ]);
  const [
    landmarkModelMap,
    regionPalettes,
    rockLandmarks,
    offeringLandmarks,
    lofts,
    halosRecord,
    lampsRecord,
    cloudBank,
    gradeLutMap,
  ] = await Promise.all([
    readRegionLandmarkModels(gameDataBaseUrl, [...regionData.landmarks, ...torchLandmarks]),
    readRegionPalettes(gameDataBaseUrl, regionData.landmarks),
    readRegionRockLandmarks(gameDataBaseUrl, id),
    readRegionOfferingLandmarks(gameDataBaseUrl, id),
    readRegionLofts(createLoftsWorker, gameDataBaseUrl, id),
    readRegionRecord(gameDataBaseUrl, id, "halos", halosRecordSchema),
    readRegionRecord(gameDataBaseUrl, id, "lamps", lampsRecordSchema),
    readRegionCloudBank(gameDataBaseUrl, id),
    readRegionGrades(gameDataBaseUrl, id),
  ]);
  return {
    ...regionData,
    ...(cloudBank && { cloudBank }),
    ...(lofts && { lofts }),
    gradeLutMap,
    haloGroups: halosRecord?.haloGroups ?? [],
    lamps: lampsRecord?.lamps ?? [],
    landmarkModelMap,
    landmarks: [...regionData.landmarks, ...torchLandmarks, ...rockLandmarks, ...offeringLandmarks],
    regionPalettes,
  };
};
