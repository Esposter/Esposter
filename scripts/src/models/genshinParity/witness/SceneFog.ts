import type { SceneFog } from "genshin-world/parity/models/SceneFog";

import { vectorSchema } from "#src/models/shared/Vector";
import { z } from "zod";

// A scene's haze as the parity page's `getSceneFog` hands it on, read off its uniforms
export const sceneFogSchema = z.object({
  baseHeight: z.number(),
  color: vectorSchema,
  density: z.number().nonnegative(),
  heightFalloff: z.number(),
  maxOpacity: z.number().min(0).max(1),
  scatterColor: vectorSchema,
  scatterDirection: vectorSchema,
  scatterPower: z.number(),
  scatterStrength: z.number().nonnegative(),
  startDistance: z.number().nonnegative(),
}) satisfies z.ZodType<SceneFog>;
