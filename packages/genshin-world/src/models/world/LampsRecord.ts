import type { Lamp, LampCone, LampEdge, LampKey, LampShadow } from "genshin-engine";

import { vector3TupleSchema } from "#src/models/scene/vector3TupleSchema";
import { LAMP_SHADOW_SIZE } from "genshin-engine/pure";
import { z } from "zod";

const lampKeySchema = z.object({ at: z.number(), strength: z.number().nonnegative() }) satisfies z.ZodType<LampKey>;
// A lamp's shadow, the bytes of its whole square held as text
const lampShadowSchema = z.object({
  depths: z.codec(z.base64(), z.instanceof(Uint8Array).check(z.length(LAMP_SHADOW_SIZE ** 2)), {
    decode: (text) => Uint8Array.fromBase64(text),
    encode: (depths) => depths.toBase64(),
  }),
  strength: z.number().positive().max(1),
}) satisfies z.ZodType<LampShadow>;
// A region's lamps record as the publish writes it: every light the game stands in it, in the world's own coordinates
export const lampsRecordSchema = z.object({
  lamps: z.array(
    z.object({
      color: vector3TupleSchema,
      cone: z
        .object({
          direction: vector3TupleSchema,
          innerCosine: z.number(),
          outerCosine: z.number(),
          shadow: lampShadowSchema.optional(),
        })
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
