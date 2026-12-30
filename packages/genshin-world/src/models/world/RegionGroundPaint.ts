import type { GroundLayerField } from "genshin-engine";

import { groundLayerFieldSchema } from "#src/models/windrise/groundLayerFieldSchema";
import { GroundLayer } from "genshin-engine/pure";
import { z } from "zod";

// How a region's ground is painted, as its fit reads the game's terrain tiles: where each layer lies, none where the
// Region has no tile, and the colour its base maps show each layer in, where a texel of that layer was seen
export interface RegionGroundPaint {
  colors: Partial<Record<GroundLayer, string>>;
  field: GroundLayerField;
}

export const regionGroundPaintSchema = z.object({
  colors: z.partialRecord(z.enum(GroundLayer), z.string()),
  field: groundLayerFieldSchema,
}) satisfies z.ZodType<RegionGroundPaint>;
