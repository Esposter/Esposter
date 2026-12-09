import { userIdsSchema } from "@esposter/db-schema";

export const createDirectMessageInputSchema = userIdsSchema.shape.userIds.min(1);
