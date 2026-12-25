import type { RegionId } from "#src/models/shared/RegionId";
import type { LoadedRegion } from "#src/models/world/LoadedRegion";

import { LoginCloudBand } from "#src/models/login/LoginCloudBand";
import { loginCloudsDataSchema } from "#src/models/login/LoginCloudsData";
import { readGameData } from "#src/services/data/readGameData";
import { RegionIdSkyMap } from "#src/services/world/RegionIdSkyMap";

// The painted clouds a region's banks along the horizon are drawn from, the login's own bank of cumulus, read as the
// Region comes within reach. A region whose sky draws no banks reads none
export const readRegionCloudBank = async (
  gameDataBaseUrl: string,
  regionId: RegionId,
): Promise<LoadedRegion["cloudBank"]> => {
  if (RegionIdSkyMap[regionId].settings.cloudBankCover === 0) return undefined;
  const clouds = await readGameData(gameDataBaseUrl, "login/clouds", loginCloudsDataSchema);
  return clouds[LoginCloudBand.Middle];
};
