import type { WorldArea } from "#src/models/genshinAssets/world/WorldArea";
import type { RegionId } from "genshin-world";

import { WORLD_AREAS_TABLE_NAME } from "#src/services/genshinAssets/shared/constants";
import { readCatalogueRegions } from "#src/services/genshinAssets/shared/readCatalogueRegions";
import { toCatalogueAreaPlaceMap } from "#src/services/genshinAssets/shared/toCatalogueAreaPlaceMap";
import { readExcelTable } from "#src/services/genshinText/readExcelTable";
import { readTextMap } from "#src/services/genshinText/readTextMap";
import { GameLanguage } from "genshin-text";

// Each of the open world's level-one areas by its id in the game's area table, with the catalogue area of its English
// Name and the region holding it, which a scene point's own area and a city are filed under
export const readCatalogueAreaPlaceMap = async (): Promise<Map<number, { areaId: string; region: RegionId }>> =>
  toCatalogueAreaPlaceMap({
    areas: readExcelTable<WorldArea>(WORLD_AREAS_TABLE_NAME),
    regions: await readCatalogueRegions(),
    textMap: readTextMap(GameLanguage.English),
  });
