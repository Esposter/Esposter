import type { AuthoredCatalogueRegion } from "#src/models/world/AuthoredCatalogueRegion";

import { authoredCatalogueRegionSchema } from "#src/models/world/AuthoredCatalogueRegion";
import { createUniqueArraySchema } from "@esposter/shared";
import { z } from "zod";

// Every region, area and subarea the game ships, organised as the game organises its own map: the catalogue as people
// Write it, with no outline, since the outlines are the game's and come from a record of their own
export interface AuthoredCatalogue {
  regions: AuthoredCatalogueRegion[];
}

export const authoredCatalogueSchema = z.object({
  regions: createUniqueArraySchema(authoredCatalogueRegionSchema, "id"),
}) satisfies z.ZodType<AuthoredCatalogue>;
