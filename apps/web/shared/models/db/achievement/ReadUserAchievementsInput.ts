import { selectUserInAuthSchema } from "@esposter/db-schema";

export const readUserAchievementsInputSchema = selectUserInAuthSchema.shape.id.optional();
