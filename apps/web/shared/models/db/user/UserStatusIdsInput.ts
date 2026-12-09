import { userIdsSchema } from "@esposter/db-schema";

export const userStatusIdsInputSchema = userIdsSchema.shape.userIds.min(1);
