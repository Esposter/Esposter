import { selectInviteInMessageSchema } from "@esposter/db-schema";

export const readInviteInputSchema = selectInviteInMessageSchema.shape.id;
