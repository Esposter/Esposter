import type { StatueSection, StatueStack } from "genshin-engine";

import { z } from "zod";

// One section of a stack: its ring's centre in the stack's own x and z, its height, and its radius about the centre and
// Its surface's colour, a packed sRGB hex, at each of the stack's angles, one colour a radius
const statueSectionSchema = z
  .object({
    centre: z.array(z.number()).length(2),
    colors: z.array(z.int().min(0).max(0xffffff)),
    height: z.number().positive(),
    radii: z.array(z.number().nonnegative()),
  })
  .refine(({ colors, radii }) => colors.length === radii.length, {
    error: "a section holds one colour at each angle it holds a radius at",
  }) satisfies z.ZodType<StatueSection>;

export const statueStackSchema = z.object({
  position: z.array(z.number()).length(3),
  rotation: z.array(z.number()).length(4),
  sections: z.array(statueSectionSchema).min(1),
}) satisfies z.ZodType<StatueStack>;
