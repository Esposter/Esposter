import { z } from "zod";

// A character's namecard as the world reads it: the character it belongs to, the item the namecard is, the Friendship
// Level it unlocks at, and the text id of that item's name
export interface FriendshipNamecard {
  characterId: number;
  itemId: number;
  level: number;
  nameTextId: number;
}

export const friendshipNamecardSchema = z.object({
  characterId: z.int().positive(),
  itemId: z.int().positive(),
  level: z.int().positive(),
  nameTextId: z.int().positive(),
}) satisfies z.ZodType<FriendshipNamecard>;
