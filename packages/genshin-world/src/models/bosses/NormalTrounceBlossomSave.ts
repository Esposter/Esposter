import type { BaseTrounceBlossomSave } from "#src/models/bosses/BaseTrounceBlossomSave";

import { baseTrounceBlossomSaveSchema } from "#src/models/bosses/BaseTrounceBlossomSave";
import { BlossomKind } from "#src/models/originalResin/BlossomKind";
import { z } from "zod";

export interface NormalTrounceBlossomSave extends BaseTrounceBlossomSave {
  kind: typeof BlossomKind.NormalBoss;
  uniqueDropId: number;
}

export const normalTrounceBlossomSaveSchema = z.object({
  ...baseTrounceBlossomSaveSchema.shape,
  kind: z.literal(BlossomKind.NormalBoss),
  uniqueDropId: z.int(),
}) satisfies z.ZodType<NormalTrounceBlossomSave>;
