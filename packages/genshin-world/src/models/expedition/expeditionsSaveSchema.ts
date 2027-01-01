import { MAX_EXPEDITION_COUNT, MAX_EXPEDITION_HOURS, MAX_SAVE_INSTANT_LENGTH } from "#src/services/save/constants";
import { createUniqueArraySchema } from "@esposter/shared";
import { z } from "zod";

const expeditionSaveSchema = z.object({
  characterId: z.int().positive(),
  hours: z.int().positive().max(MAX_EXPEDITION_HOURS),
  leftAt: z.iso.datetime().max(MAX_SAVE_INSTANT_LENGTH),
  placeId: z.int().positive(),
});
// A character and a destination are each occupied until a claim or recall frees both.
export const expeditionsSaveSchema = createUniqueArraySchema(expeditionSaveSchema, "characterId")
  .max(MAX_EXPEDITION_COUNT)
  .refine((trips) => new Set(trips.map(({ placeId }) => placeId)).size === trips.length, {
    error: "Each destination can hold only one expedition",
  });
