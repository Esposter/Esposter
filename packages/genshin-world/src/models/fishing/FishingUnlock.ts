import { z } from "zod";

// The Serenitea Pot's item and the main quest that unlock fishing: the Pot is held in the bag, and the quest is
// Finished once it is carried. Both are the dump's ids
export interface FishingUnlock {
  potItemId: number;
  questId: number;
}

export const fishingUnlockSchema = z.object({
  potItemId: z.int().positive(),
  questId: z.int().positive(),
}) satisfies z.ZodType<FishingUnlock>;
