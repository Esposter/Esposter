import { sessionIdSchema } from "@esposter/db-schema";

export const deleteSessionInputSchema = sessionIdSchema.shape.sessionId;
