import type { GlyphLayer } from "#src/models/hud/GlyphLayer";
import type { LoadingTip } from "#src/models/loading/LoadingTip";

import { glyphLayerSchema } from "#src/models/hud/GlyphLayer";
import { loadingTipSchema } from "#src/models/loading/LoadingTip";
import { createUniquePrimitiveArraySchema } from "@esposter/shared";
import { z } from "zod";

// The loading screens a jump passes through: what the screen of each catalogue area it can land in draws, the emblems
// Those draw, each traced as the tones it is drawn in on a 128 unit square, and the tips they choose from
export interface LoadingScreens {
  areaIdScreenMap: Readonly<Record<string, { emblem: string; tipIds: number[] }>>;
  emblemLayersMap: Readonly<Record<string, GlyphLayer[]>>;
  tipIdTipMap: Readonly<Record<string, LoadingTip>>;
}

export const loadingScreensSchema = z.object({
  areaIdScreenMap: z.record(
    z.string(),
    z.object({ emblem: z.string(), tipIds: createUniquePrimitiveArraySchema(z.int()).min(1) }),
  ),
  emblemLayersMap: z.record(z.string(), z.array(glyphLayerSchema).min(1)),
  tipIdTipMap: z.record(z.string(), loadingTipSchema),
}) satisfies z.ZodType<LoadingScreens>;
