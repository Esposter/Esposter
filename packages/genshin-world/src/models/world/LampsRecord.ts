import type { Lamp, LampCone, LampEdge, LampKey } from "genshin-engine";

import { vector3TupleSchema } from "#src/models/scene/vector3TupleSchema";
import { z } from "zod";

const lampKeySchema = z.object({ at: z.number(), strength: z.number().nonnegative() }) satisfies z.ZodType<LampKey>;
// A region's lamps record as the publish writes it: every light the game stands in it, in the world's own coordinates
export const lampsRecordSchema = z.object({
  lamps: z.array(
    z.object({
      color: vector3TupleSchema,
      cone: z
        .object({ direction: vector3TupleSchema, innerCosine: z.number(), outerCosine: z.number() })
        .optional() satisfies z.ZodType<LampCone | undefined>,
      distances: z.array(lampKeySchema).optional(),
      edges: z
        .array(
          z.object({ offset: z.number(), x: z.number(), y: z.number(), z: z.number() }) satisfies z.ZodType<LampEdge>,
        )
        .optional(),
      falloff: z.array(lampKeySchema).optional(),
      hours: z.array(lampKeySchema).optional(),
      position: vector3TupleSchema,
      reach: z.number().positive(),
      shine: z.number().nonnegative(),
      softness: z.number(),
      wrap: z.number().nonnegative(),
    }) satisfies z.ZodType<Lamp>,
  ),
});
export type LampsRecord = z.infer<typeof lampsRecordSchema>;
