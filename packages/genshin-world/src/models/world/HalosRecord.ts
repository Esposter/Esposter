import type { DistanceFade, Halo, HaloGroup, HaloMaterial } from "genshin-engine";

import { transformTupleShape } from "#src/models/scene/transformTupleShape";
import { vector3TupleSchema } from "#src/models/scene/vector3TupleSchema";
import { z } from "zod";

const distanceFadeSchema = z.object({
  length: z.number().nonnegative(),
  start: z.number().nonnegative(),
}) satisfies z.ZodType<DistanceFade>;
// A region's halos record as the publish writes it: every soft disc of light the game hangs in it, in the world's own
// Coordinates, by the material it is drawn in
export const halosRecordSchema = z.object({
  haloGroups: z.array(
    z.object({
      halos: z.array(
        z.object({
          color: vector3TupleSchema,
          depthFade: z.number().nonnegative(),
          edgeFade: z.number().nonnegative(),
          hazeShare: z.number().nonnegative(),
          nearFade: distanceFadeSchema,
          opacity: z.number().nonnegative(),
          sizeFade: distanceFadeSchema,
          ...transformTupleShape,
        }) satisfies z.ZodType<Halo>,
      ),
      material: z.object({
        farFade: distanceFadeSchema.optional(),
        isCovering: z.boolean().optional(),
        isFacing: z.boolean().optional(),
      }) satisfies z.ZodType<HaloMaterial>,
    }) satisfies z.ZodType<HaloGroup>,
  ),
});
export type HalosRecord = z.infer<typeof halosRecordSchema>;
