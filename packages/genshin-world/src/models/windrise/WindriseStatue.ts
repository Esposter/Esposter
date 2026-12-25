import type { StatuePart } from "genshin-engine";

import { statueStackSchema } from "#src/models/statue/statueStackSchema";
import { z } from "zod";

// The statue as the Windrise fit traced it: each of its parts, the mesh it is drawn with and where it stands, and the
// Sections of its shaft
export interface WindriseStatue {
  parts: StatuePart[];
}

const statuePartSchema = statueStackSchema.extend({ part: z.string().min(1) }) satisfies z.ZodType<StatuePart>;

export const windriseStatueSchema = z.object({ parts: z.array(statuePartSchema) }) satisfies z.ZodType<WindriseStatue>;
