import type { BaseTrounceBlossomSave } from "#src/models/bosses/BaseTrounceBlossomSave";

import { baseTrounceBlossomSaveSchema } from "#src/models/bosses/BaseTrounceBlossomSave";
import { BlossomKind } from "#src/models/originalResin/BlossomKind";
import { z } from "zod";

export interface WeeklyTrounceBlossomSave extends BaseTrounceBlossomSave {
  kind: typeof BlossomKind.WeeklyBoss;
}

export const weeklyTrounceBlossomSaveSchema = z.object({
  ...baseTrounceBlossomSaveSchema.shape,
  kind: z.literal(BlossomKind.WeeklyBoss),
}) satisfies z.ZodType<WeeklyTrounceBlossomSave>;
