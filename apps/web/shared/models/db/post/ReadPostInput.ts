import { selectPostInPostSchema } from "@esposter/db-schema";

export const readPostInputSchema = selectPostInPostSchema.shape.id;
