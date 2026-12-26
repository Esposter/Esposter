import type { Loft, StatueStack } from "genshin-engine";

import { statueStackSchema } from "#src/models/statue/statueStackSchema";
import { loftSchema, loftsRecordSchema } from "#src/models/world/LoftsRecord";
import { z } from "zod";

// What a landmark's part is drawn from, in its mesh's own frame: a building's lofts, or a sculpted part's stacks
export type LandmarkPart = { lofts: Loft[] } | { stacks: StatueStack[] };

const landmarkPartSchema = z.union([
  z.object({ lofts: z.array(loftSchema).min(1) }),
  z.object({ stacks: z.array(statueStackSchema).min(1) }),
]) satisfies z.ZodType<LandmarkPart>;
// A landmark's model as the publish writes it: every part its prefab draws, by its name, and the places they stand
// Round the point the landmark stands on
export const landmarkModelSchema = z.object({
  parts: z.record(z.string().min(1), landmarkPartSchema),
  placements: loftsRecordSchema.shape.placements.min(1),
});

export type LandmarkModel = z.infer<typeof landmarkModelSchema>;
