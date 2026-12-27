import type { Halo } from "genshin-engine";

import { transformTupleShape } from "#src/models/scene/transformTupleShape";
import { z } from "zod";

// A region's halos record as the publish writes it: every soft disc of light the game hangs in it, in the world's own
// Coordinates
export const halosRecordSchema = z.object({
  halos: z.array(
    z.object({
      color: z.int().nonnegative().optional(),
      isFacing: z.boolean().optional(),
      ...transformTupleShape,
    }) satisfies z.ZodType<Halo>,
  ),
});
export type HalosRecord = z.infer<typeof halosRecordSchema>;
