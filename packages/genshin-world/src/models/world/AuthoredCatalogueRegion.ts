import type { AuthoredCatalogueArea } from "#src/models/world/AuthoredCatalogueArea";

import { authoredCatalogueAreaSchema } from "#src/models/world/AuthoredCatalogueArea";
import { createUniqueArraySchema } from "@esposter/shared";
import { z } from "zod";

// A nation or borderland as people write it in the catalogue, and its areas. Its id names its data file, `<id>.json`
export interface AuthoredCatalogueRegion {
  areas: AuthoredCatalogueArea[];
  id: string;
  name: string;
}

export const authoredCatalogueRegionSchema = z.object({
  areas: createUniqueArraySchema(authoredCatalogueAreaSchema, "id"),
  id: z.string().min(1),
  name: z.string().min(1),
}) satisfies z.ZodType<AuthoredCatalogueRegion>;
