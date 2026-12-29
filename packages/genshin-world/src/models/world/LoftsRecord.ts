import type { Loft, LoftPaint, LoftRing, LoftShine } from "genshin-engine";

import { transformTupleShape } from "#src/models/scene/transformTupleShape";
import { z } from "zod";

const loftRingSchema = z.tuple([
  z.number(),
  z.number(),
  z.number(),
  z.number(),
  z.number(),
]) satisfies z.ZodType<LoftRing>;

const loftShineSchema = z.object({
  color: transformTupleShape.position,
  rimColor: transformTupleShape.position,
  rimPower: z.number().positive(),
}) satisfies z.ZodType<LoftShine>;

const loftPaintSchema = z.object({
  color: z.int().nonnegative(),
  glow: transformTupleShape.position.optional(),
  shine: loftShineSchema.optional(),
  upColor: z.int().nonnegative().optional(),
}) satisfies z.ZodType<LoftPaint>;

export const loftSchema = z.object({
  ...loftPaintSchema.shape,
  faces: z.array(z.int().nonnegative()).optional(),
  headPaint: loftPaintSchema.optional(),
  isPassable: z.boolean().optional(),
  outline: z.array(z.tuple([z.number(), z.number()])).min(3),
  rings: z.array(loftRingSchema).min(1),
  rotation: transformTupleShape.rotation,
}) satisfies z.ZodType<Loft>;
// A region's lofts record as the publish writes it: each part as the lofts it is drawn from, keyed by the
// Name of the game's mesh it stands for, and every place that part stands, in the world's own coordinates
export const loftsRecordSchema = z.object({
  lofts: z.record(z.string().min(1), z.array(loftSchema).min(1)),
  placements: z.array(z.object({ mesh: z.string().min(1), ...transformTupleShape })),
});

export type LoftsRecord = z.infer<typeof loftsRecordSchema>;
