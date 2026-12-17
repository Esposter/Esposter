import type { R2Bucket } from "@cloudflare/workers-types";
import type { Database, UserInAuth } from "@esposter/db-schema";

import { createUser } from "#src/services/message/createUser.test";
import { createMockDb } from "@esposter/db-mock";
import { StorageBucket, storageLedgerInStorage, usersInAuth } from "@esposter/db-schema";
import { beforeAll, describe } from "vitest";

// Each blob is stored in the bucket and charged to its user at one byte
const COUNTED_BYTES = 1;

// A database holding the user and a ledger row for each of the blobs, stored in the bucket, seeded before the suite's
// first test. The database is created by that hook, so the suite reads it through the getter returned
export const setupStorageLedger = (
  getBucket: () => R2Bucket,
  userId: UserInAuth["id"],
  blobNames: string[],
  countedBytes = COUNTED_BYTES,
): (() => Database) => {
  let db: Database;

  beforeAll(async () => {
    db = (await createMockDb()).db;
    await db.insert(usersInAuth).values(createUser(userId, new Date(0), "name"));
    const bucket = getBucket();
    await Promise.all(blobNames.map((blobName) => bucket.put(blobName, "")));
    await db
      .insert(storageLedgerInStorage)
      .values(
        blobNames.map((blobName) => ({
          blobName,
          countedBytes,
          declaredBytes: countedBytes,
          expiresAt: new Date(0),
          reconciledAt: new Date(0),
          storageBucket: StorageBucket.ResourceAssets,
          userId,
        })),
      );
  });

  return () => db;
};

// Fixtures only: a suite here would run again in every file that imports it
describe.todo("setupStorageLedger");
