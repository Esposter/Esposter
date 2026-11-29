import type { UserInAuth } from "@esposter/db-schema";

import { getDb } from "#src/services/shared/getDb";
import { usersInAuth } from "@esposter/db-schema";
import { eq } from "drizzle-orm";

// The user row's delete cascades to the person's posts and likes, and sets the target of each moderation record that
// Names them to null, so the record stays. Each removed row moves the counts it contributes to through its own trigger,
// And the ranking is stored from its count, so the counts and rankings left behind are the recomputed ones without a
// Recount of their own. The delete is one statement, so it commits whole or not at all
export const eraseAccountUserRow = async (userId: UserInAuth["id"]): Promise<void> => {
  await getDb().delete(usersInAuth).where(eq(usersInAuth.id, userId));
};
