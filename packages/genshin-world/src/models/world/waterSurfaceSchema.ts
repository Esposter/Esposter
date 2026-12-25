import type { WaterSurface } from "genshin-engine";

import { groundPointSchema } from "#src/models/world/groundPointSchema";
import { z } from "zod";

// An outline holds an area, so it has three corners at least
export const waterSurfaceSchema = z.object({
  level: z.number(),
  outline: z.array(groundPointSchema).min(3),
}) satisfies z.ZodType<WaterSurface>;
