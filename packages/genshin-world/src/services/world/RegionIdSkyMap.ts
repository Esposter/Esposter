import type { RegionSky } from "#src/models/world/RegionSky";

import { RegionId } from "#src/models/shared/RegionId";
import { SNEZHNAYA_SKY } from "#src/services/snezhnaya/snezhnayaSky";
import { WINDRISE_SKY } from "#src/services/windrise/windriseSky";

// Each region's sky. Provisional: every region but Mondstadt and Snezhnaya stands under Windrise's until its own is
// Fitted
export const RegionIdSkyMap: Readonly<Record<RegionId, RegionSky>> = {
  [RegionId.Fontaine]: WINDRISE_SKY,
  [RegionId.Inazuma]: WINDRISE_SKY,
  [RegionId.Liyue]: WINDRISE_SKY,
  [RegionId.Mondstadt]: WINDRISE_SKY,
  [RegionId.Natlan]: WINDRISE_SKY,
  [RegionId.NodKrai]: WINDRISE_SKY,
  [RegionId.Snezhnaya]: SNEZHNAYA_SKY,
  [RegionId.Sumeru]: WINDRISE_SKY,
};
