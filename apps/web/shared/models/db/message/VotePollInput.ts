import { messageIdentityInputSchema } from "#shared/models/db/message/MessageIdentityInput";
import { pollOptionSchema } from "@esposter/db-schema";
import { z } from "zod";

export const votePollInputSchema = z.object({
  // "" withdraws the caller's vote — the radio group emits no selection rather than an option id
  optionId: z.union([z.literal(""), pollOptionSchema.shape.id]),
  ...messageIdentityInputSchema.shape,
});
export type VotePollInput = z.infer<typeof votePollInputSchema>;
