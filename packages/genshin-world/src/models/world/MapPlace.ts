import type { GroundPoint } from "genshin-engine";

import { groundPointSchema } from "#src/models/world/groundPointSchema";
import { z } from "zod";

// A place the official map marks in a region, as the fit writes it into the region's slice: an id the map's point gives
// It, and the ground point it stands at
export interface MapPlace {
  id: string;
  position: GroundPoint;
}

export const mapPlaceSchema = z.object({
  id: z.string().min(1),
  position: groundPointSchema,
}) satisfies z.ZodType<MapPlace>;
