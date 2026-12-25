import type { LoadedRegion } from "#src/models/world/LoadedRegion";

import { LoginCloudBand } from "#src/models/login/LoginCloudBand";
import { loginCloudsDataSchema } from "#src/models/login/LoginCloudsData";
import { readGameData } from "#src/services/data/readGameData";
import { getRegionSky } from "#src/services/world/getRegionSky";

// The painted clouds a region's banks along the horizon are drawn from, the login's own bank of cumulus, read as the
// Region comes within reach. A region whose sky draws no banks reads none
export const readRegionCloudBank = async (
  gameDataBaseUrl: string,
  regionId: string,
): Promise<LoadedRegion["cloudBank"]> => {
  if (getRegionSky(regionId).settings.cloudBankCover === 0) return undefined;
  const clouds = await readGameData(gameDataBaseUrl, "login/clouds", loginCloudsDataSchema);
  return clouds[LoginCloudBand.Middle];
};
