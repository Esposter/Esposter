import type { RegionId } from "#src/models/shared/RegionId";
import type { LoadedRegion } from "#src/models/world/LoadedRegion";

import { readRegionOfferingLandmarks } from "#src/services/offering/readRegionOfferingLandmarks";
import { readRegionCloudBank } from "#src/services/world/readRegionCloudBank";
import { readRegionData } from "#src/services/world/readRegionData";
import { readRegionHalos } from "#src/services/world/readRegionHalos";
import { readRegionKresnikTorchLandmarks } from "#src/services/world/readRegionKresnikTorchLandmarks";
import { readRegionLandmarkModels } from "#src/services/world/readRegionLandmarkModels";
import { readRegionLofts } from "#src/services/world/readRegionLofts";
import { readRegionPalettes } from "#src/services/world/readRegionPalettes";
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
  const [landmarkModelMap, regionPalettes, rockLandmarks, offeringLandmarks, lofts, halos, cloudBank] =
    await Promise.all([
      readRegionLandmarkModels(gameDataBaseUrl, [...regionData.landmarks, ...torchLandmarks]),
      readRegionPalettes(gameDataBaseUrl, regionData.landmarks),
      readRegionRockLandmarks(gameDataBaseUrl, id),
      readRegionOfferingLandmarks(gameDataBaseUrl, id),
      readRegionLofts(gameDataBaseUrl, id),
      readRegionHalos(gameDataBaseUrl, id),
      readRegionCloudBank(gameDataBaseUrl, id),
    ]);
  return {
    ...regionData,
    ...(cloudBank && { cloudBank }),
    ...(lofts && { lofts }),
    halos,
    landmarkModelMap,
    landmarks: [...regionData.landmarks, ...torchLandmarks, ...rockLandmarks, ...offeringLandmarks],
    regionPalettes,
  };
};
