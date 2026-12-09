import { callSessionIdSchema } from "@esposter/db-schema";
import { z } from "zod";

export const setCameraEnabledInputSchema = z.object({ ...callSessionIdSchema.shape, isCameraEnabled: z.boolean() });
