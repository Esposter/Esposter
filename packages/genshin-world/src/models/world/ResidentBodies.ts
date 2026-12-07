import type { ResidentBodyType } from "#src/models/world/ResidentBodyType";

import { residentBodyTypeSchema } from "#src/models/world/ResidentBodyType";
import { z } from "zod";

// Each resident's body, keyed by its game id. A resident whose NPC row names no body holds "", the one absent string
export type ResidentBodies = Record<string, ResidentBodyType | "">;

export const residentBodiesSchema = z.record(
  z.string().min(1),
  z.union([residentBodyTypeSchema, z.literal("")]),
) satisfies z.ZodType<ResidentBodies>;
