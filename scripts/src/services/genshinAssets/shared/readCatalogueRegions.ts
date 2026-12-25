import type { CatalogueOutlines, CatalogueRegion } from "genshin-world";

import { CATALOGUE_OUTLINES_KEY } from "#src/services/gameData/constants";
import { readPublishedGameData } from "#src/services/gameData/readPublishedGameData";
import { readAuthoredCatalogue } from "#src/services/genshinAssets/shared/readAuthoredCatalogue";
import { joinCatalogueOutlines } from "genshin-world/definitions";

// Every region of the catalogue people write, with each area's outline as the outline fit published it
export const readCatalogueRegions = async (): Promise<CatalogueRegion[]> => {
  const [authoredCatalogue, outlines] = await Promise.all([
    readAuthoredCatalogue(),
    readPublishedGameData<CatalogueOutlines>(CATALOGUE_OUTLINES_KEY),
  ]);
  return joinCatalogueOutlines(authoredCatalogue, outlines).regions;
};
