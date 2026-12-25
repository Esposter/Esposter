import type { RegionSky } from "#src/models/world/RegionSky";

import { SNEZHNAYA_SKY } from "#src/services/snezhnaya/snezhnayaSky";

// Each region's own sky. A region not listed draws Windrise's
export const RegionIdSkyMap: Readonly<Partial<Record<string, RegionSky>>> = { snezhnaya: SNEZHNAYA_SKY };
