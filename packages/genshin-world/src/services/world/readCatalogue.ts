import type { Catalogue } from "#src/models/world/Catalogue";

import { authoredCatalogueSchema } from "#src/models/world/AuthoredCatalogue";
import { catalogueOutlinesSchema } from "#src/models/world/CatalogueOutlines";
import { readGameData } from "#src/services/data/readGameData";
import { joinCatalogueOutlines } from "#src/services/world/joinCatalogueOutlines";

// The catalogue as `genshin:data authored` publishes it, with the outlines the game's own data gives it
export const readCatalogue = async (gameDataBaseUrl: string): Promise<Catalogue> => {
  const [authoredCatalogue, outlines] = await Promise.all([
    readGameData(gameDataBaseUrl, "catalogue/catalogue", authoredCatalogueSchema),
    readGameData(gameDataBaseUrl, "catalogue/outlines", catalogueOutlinesSchema),
  ]);
  return joinCatalogueOutlines(authoredCatalogue, outlines);
};
