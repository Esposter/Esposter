import type { DistanceFade, Halo, HaloGroup, HaloMaterial } from "genshin-engine";

import { transformTupleShape } from "#src/models/scene/transformTupleShape";
import { z } from "zod";

const distanceFadeSchema = z.object({
  length: z.number().positive(),
  start: z.number().nonnegative(),
}) satisfies z.ZodType<DistanceFade>;
// A region's halos record as the publish writes it: every soft disc of light the game hangs in it, in the world's own
// Coordinates, by the material it is drawn in
export const halosRecordSchema = z.object({
  haloGroups: z.array(
    z.object({
      halos: z.array(
        z.object({ color: z.int().nonnegative().optional(), ...transformTupleShape }) satisfies z.ZodType<Halo>,
      ),
      material: z.object({
        depthFade: z.number().positive(),
        farFade: distanceFadeSchema.optional(),
        isCovering: z.boolean().optional(),
        isFacing: z.boolean().optional(),
        nearFade: distanceFadeSchema,
        opacity: z.number().positive().optional(),
      }) satisfies z.ZodType<HaloMaterial>,
    }) satisfies z.ZodType<HaloGroup>,
  ),
});
export type HalosRecord = z.infer<typeof halosRecordSchema>;
