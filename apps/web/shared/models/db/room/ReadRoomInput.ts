import { selectRoomInMessageSchema } from "@esposter/db-schema";

export const readRoomInputSchema = selectRoomInMessageSchema.shape.id.optional();
