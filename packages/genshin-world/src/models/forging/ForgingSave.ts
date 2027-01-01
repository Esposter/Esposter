import {
  MAX_FORGE_ORDER_UNITS,
  MAX_FORGE_QUEUE_COUNT,
  MAX_FORGE_RECIPE_COUNT,
  MAX_SAVE_INSTANT_LENGTH,
} from "#src/services/save/constants";
import { createUniqueArraySchema, createUniquePrimitiveArraySchema } from "@esposter/shared";
import { z } from "zod";

// Each paid order stays in its original slot, including a partially collected order.
const forgeOrderSaveSchema = z.object({
  count: z.int().positive().max(MAX_FORGE_ORDER_UNITS),
  queueId: z.int().positive().max(MAX_FORGE_QUEUE_COUNT),
  recipeId: z.int().positive(),
  startedAt: z.iso.datetime().max(MAX_SAVE_INSTANT_LENGTH),
  unitSeconds: z.int().positive(),
});

export const forgingSaveSchema = z.object({
  dailyPoints: z.object({ day: z.iso.date(), points: z.int().positive() }).optional(),
  learnedRecipeIds: createUniquePrimitiveArraySchema(z.int().positive()).max(MAX_FORGE_RECIPE_COUNT),
  orders: createUniqueArraySchema(forgeOrderSaveSchema, ["queueId"]).max(MAX_FORGE_QUEUE_COUNT).optional(),
});

export type ForgingSave = z.infer<typeof forgingSaveSchema>;
