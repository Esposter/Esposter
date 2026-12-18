import type { ScenePlacement } from "genshin-engine";

import { transformTupleShape } from "#src/models/scene/transformTupleShape";
import { z } from "zod";

export const scenePlacementSchema = z.object({
  materials: z.array(z.string().min(1)),
  mesh: z.string().min(1),
  ...transformTupleShape,
}) satisfies z.ZodType<ScenePlacement>;
