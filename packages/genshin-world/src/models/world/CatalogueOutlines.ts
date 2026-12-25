import type { CatalogueSubarea } from "#src/models/world/CatalogueSubarea";
import type { GroundPoint } from "genshin-engine";

import { AreaTerrainType } from "#src/models/world/AreaTerrainType";
import { groundPointSchema } from "#src/models/world/groundPointSchema";
import { z } from "zod";

// The outlines the game draws round the catalogue's areas and subareas, each by its id in the catalogue, which is its
// Own across every region. An id the game draws nothing for is left out
export interface CatalogueOutlines {
  areas: Partial<Record<string, GroundPoint[]>>;
  subareas: Partial<Record<string, Pick<CatalogueSubarea, "areaTerrainType" | "outlines">>>;
}
// A closed polygon may revisit a point, so its points need not be unique
const outlineSchema = z.array(groundPointSchema).min(1);

export const catalogueOutlinesSchema = z.object({
  areas: z.record(z.string(), outlineSchema),
  subareas: z.record(
    z.string(),
    z.object({
      areaTerrainType: z.enum(AreaTerrainType) satisfies z.ZodType<AreaTerrainType>,
      outlines: z.array(outlineSchema),
    }),
  ),
}) satisfies z.ZodType<CatalogueOutlines>;
