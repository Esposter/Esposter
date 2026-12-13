import type { Database, UserInAuth } from "@esposter/db-schema";

import { emitStorageUsage } from "#server/services/storage/emitStorageUsage";

// Every owner a release gave bytes back to is told
export const emitReleasedStorageUsage = async (db: Database, userIds: UserInAuth["id"][]): Promise<void> => {
  await Promise.all(userIds.map((userId) => emitStorageUsage(db, userId)));
};
