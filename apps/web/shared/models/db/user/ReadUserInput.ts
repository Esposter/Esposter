import { selectUserInAuthSchema } from "@esposter/db-schema";

export const readUserInputSchema = selectUserInAuthSchema.shape.id;
