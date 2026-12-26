import type { GroundPoint } from "genshin-engine";

import { MapPinKind } from "#src/models/map/MapPinKind";
import { MAX_MAP_PIN_COORDINATE, MAX_MAP_PIN_COUNT, MAX_MAP_PIN_NAME_LENGTH } from "#src/services/save/constants";
import { createUniqueArraySchema } from "@esposter/shared";
import { z } from "zod";

// A pin the player placed on the map: its icon, the name they gave it, empty while they gave none, and its place to the
// Metre, which is what tells one pin from another
export interface MapPin extends GroundPoint {
  kind: MapPinKind;
  name: string;
}

const mapPinCoordinateSchema = z.int().min(-MAX_MAP_PIN_COORDINATE).max(MAX_MAP_PIN_COORDINATE);
export const mapPinSchema = z.object({
  kind: z.enum(MapPinKind),
  name: z.string().max(MAX_MAP_PIN_NAME_LENGTH),
  x: mapPinCoordinateSchema,
  z: mapPinCoordinateSchema,
}) satisfies z.ZodType<MapPin>;
export const mapPinsSaveSchema = createUniqueArraySchema(mapPinSchema, ["x", "z"]).max(MAX_MAP_PIN_COUNT);
