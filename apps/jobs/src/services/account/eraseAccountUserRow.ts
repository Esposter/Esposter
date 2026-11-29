import type { UserInAuth } from "@esposter/db-schema";

import { getDb } from "#src/services/shared/getDb";
import { usersInAuth } from "@esposter/db-schema";
import { eq } from "drizzle-orm";

// The user row's delete cascades to the person's posts and likes. Each removed row moves the counts it contributes to
// Through its own trigger, and the ranking is stored from its count, so the counts and rankings left behind are the
// Recomputed ones without a recount of their own. The delete is one statement, so it commits whole or not at all
export const eraseAccountUserRow = async (userId: UserInAuth["id"]): Promise<void> => {
  await getDb().delete(usersInAuth).where(eq(usersInAuth.id, userId));
};
