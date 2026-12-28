import type { RegionId } from "#src/models/shared/RegionId";
import type { LoadedRegion } from "#src/models/world/LoadedRegion";

import { halosRecordSchema } from "#src/models/world/HalosRecord";
import { loftsRecordSchema } from "#src/models/world/LoftsRecord";
import { readRegionOfferingLandmarks } from "#src/services/offering/readRegionOfferingLandmarks";
import { readRegionCloudBank } from "#src/services/world/readRegionCloudBank";
import { readRegionData } from "#src/services/world/readRegionData";
import { readRegionKresnikTorchLandmarks } from "#src/services/world/readRegionKresnikTorchLandmarks";
import { readRegionLandmarkModels } from "#src/services/world/readRegionLandmarkModels";
import { readRegionPalettes } from "#src/services/world/readRegionPalettes";
import { readRegionRecord } from "#src/services/world/readRegionRecord";
import { readRegionRockLandmarks } from "#src/services/world/readRegionRockLandmarks";

// A region as it loads in reach: its data as the host serves it with its Kresnik's Torches, then the models its
// Landmarks are drawn as, the palettes of the kits its buildings are built by, the hosted rocks and offerings its
// Landmarks take, its lofts and halos, and its sky's cloud banks, so each hosted record a region draws with is read
// Only once the region comes within reach. Its ground pieces are read by their own areas' reach, not here. Rejected
// When any of its reads fails
export const readLoadedRegion = async (
  regionDataBaseUrl: string,
  gameDataBaseUrl: string,
  id: RegionId,
): Promise<LoadedRegion> => {
  const [regionData, torchLandmarks] = await Promise.all([
    readRegionData(regionDataBaseUrl, id),
    readRegionKresnikTorchLandmarks(gameDataBaseUrl, id),
  ]);
  const [landmarkModelMap, regionPalettes, rockLandmarks, offeringLandmarks, lofts, halosRecord, cloudBank] =
    await Promise.all([
      readRegionLandmarkModels(gameDataBaseUrl, [...regionData.landmarks, ...torchLandmarks]),
      readRegionPalettes(gameDataBaseUrl, regionData.landmarks),
      readRegionRockLandmarks(gameDataBaseUrl, id),
      readRegionOfferingLandmarks(gameDataBaseUrl, id),
      readRegionRecord(gameDataBaseUrl, id, "lofts", loftsRecordSchema),
      readRegionRecord(gameDataBaseUrl, id, "halos", halosRecordSchema),
      readRegionCloudBank(gameDataBaseUrl, id),
    ]);
  return {
    ...regionData,
    ...(cloudBank && { cloudBank }),
    ...(lofts && { lofts }),
    haloGroups: halosRecord?.haloGroups ?? [],
    landmarkModelMap,
    landmarks: [...regionData.landmarks, ...torchLandmarks, ...rockLandmarks, ...offeringLandmarks],
    regionPalettes,
  };
};
