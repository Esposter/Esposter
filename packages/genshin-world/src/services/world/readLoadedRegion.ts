import type { RegionId } from "#src/models/shared/RegionId";
import type { LoadedRegion } from "#src/models/world/LoadedRegion";

import { readRegionOfferingLandmarks } from "#src/services/offering/readRegionOfferingLandmarks";
import { readRegionCloudBank } from "#src/services/world/readRegionCloudBank";
import { readRegionData } from "#src/services/world/readRegionData";
import { readRegionLofts } from "#src/services/world/readRegionLofts";
import { readRegionPalettes } from "#src/services/world/readRegionPalettes";
import { readRegionRockLandmarks } from "#src/services/world/readRegionRockLandmarks";

// A region as it loads in reach: its data as the host serves it, then the palettes of the kits its buildings are built
// By, the hosted rocks and offerings its landmarks take, its lofts, and its sky's cloud banks, so each hosted record a
// Region draws with is read only once the region comes within reach. Its ground pieces are read by their own areas'
// Reach, not here. Rejected when any of its reads fails
export const readLoadedRegion = async (
  regionDataBaseUrl: string,
  gameDataBaseUrl: string,
  id: RegionId,
): Promise<LoadedRegion> => {
  const regionData = await readRegionData(regionDataBaseUrl, id);
  const [regionPalettes, rockLandmarks, offeringLandmarks, lofts, cloudBank] = await Promise.all([
    readRegionPalettes(gameDataBaseUrl, regionData.landmarks),
    readRegionRockLandmarks(gameDataBaseUrl, id),
    readRegionOfferingLandmarks(gameDataBaseUrl, id),
    readRegionLofts(gameDataBaseUrl, id),
    readRegionCloudBank(gameDataBaseUrl, id),
  ]);
  return {
    ...regionData,
    ...(cloudBank && { cloudBank }),
    ...(lofts && { lofts }),
    landmarks: [...regionData.landmarks, ...rockLandmarks, ...offeringLandmarks],
    regionPalettes,
  };
};
