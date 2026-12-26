import type { GlyphLayer } from "#src/models/hud/GlyphLayer";

import { glyphLayerSchema } from "#src/models/hud/GlyphLayer";
import { z } from "zod";

// The loading screens a jump passes through: what the screen of each catalogue area it can land in draws, the emblems
// Those draw, each traced as the tones it is drawn in on a 128 unit square, and the tips they choose from
export interface LoadingScreens {
  areaIdScreenMap: Readonly<Record<string, { emblem: string; tipIds: number[] }>>;
  emblemLayersMap: Readonly<Record<string, GlyphLayer[]>>;
  tipIdTipMap: Readonly<Record<string, LoadingTip>>;
}
// A tip of a loading screen by the text ids of its title and its words, and how often it is chosen beside the others
export interface LoadingTip {
  descriptionTextId: string;
  titleTextId: string;
  weight: number;
}

const loadingTipSchema = z.object({
  descriptionTextId: z.string(),
  titleTextId: z.string(),
  weight: z.int().positive(),
}) satisfies z.ZodType<LoadingTip>;
export const loadingScreensSchema = z.object({
  areaIdScreenMap: z.record(z.string(), z.object({ emblem: z.string(), tipIds: z.array(z.int()).min(1) })),
  emblemLayersMap: z.record(z.string(), z.array(glyphLayerSchema).min(1)),
  tipIdTipMap: z.record(z.string(), loadingTipSchema),
}) satisfies z.ZodType<LoadingScreens>;
