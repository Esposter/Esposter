import type { AuthoredCatalogueSubarea } from "#src/models/world/AuthoredCatalogueSubarea";

import { authoredCatalogueSubareaSchema } from "#src/models/world/AuthoredCatalogueSubarea";
import { WorldLayer } from "#src/models/world/WorldLayer";
import { createUniqueArraySchema, createUniquePrimitiveArraySchema } from "@esposter/shared";
import { WeatherKind } from "genshin-engine/pure";
import { z } from "zod";

// An area of a region as people write it in the catalogue, the part of the map its Statue of The Seven lights: which
// Map it is on, its subareas, the subregion it belongs to, "" for none, and the weathers it can have, as the game ties
// Weather to an area, the first its own: the weather a visit finds it in
export interface AuthoredCatalogueArea {
  id: string;
  layer: WorldLayer;
  name: string;
  subareas: AuthoredCatalogueSubarea[];
  subregion: string;
  weathers: WeatherKind[];
}

export const authoredCatalogueAreaSchema = z.object({
  id: z.string().min(1),
  layer: z.enum(WorldLayer) satisfies z.ZodType<WorldLayer>,
  name: z.string().min(1),
  subareas: createUniqueArraySchema(authoredCatalogueSubareaSchema, "id"),
  subregion: z.string(),
  weathers: createUniquePrimitiveArraySchema(z.enum(WeatherKind)).min(1),
}) satisfies z.ZodType<AuthoredCatalogueArea>;
