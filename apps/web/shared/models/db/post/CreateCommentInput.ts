import { selectCommentInPostSchema } from "@esposter/db-schema";
import { z } from "zod";

export const createCommentInputSchema = z.object({
  ...selectCommentInPostSchema.pick({ description: true, id: true }).shape,
  parentId: selectCommentInPostSchema.shape.parentId.unwrap(),
});
export type CreateCommentInput = z.infer<typeof createCommentInputSchema>;
