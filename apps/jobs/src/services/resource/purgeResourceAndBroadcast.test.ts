import type { Database } from "@esposter/db-schema";

import { getReaderWakes } from "#src/services/realtime/getReaderWakes.test";
import { purgeResourceAndBroadcast } from "#src/services/resource/purgeResourceAndBroadcast";
import { runUnit } from "#src/services/shared/runUnit";
import { getBucket } from "#src/services/storage/getBucket";
import { readDeletedResourcePage } from "@esposter/db";
import { createMockDb, MockPublishedTopics } from "@esposter/db-mock";
import { createUser, disposeMockBuckets, openMockBuckets } from "@esposter/db-mock/workers";
import {
  getScopeTopic,
  resourcesInResource,
  ResourceType,
  SortOrder,
  START_PAGE_CURSOR,
  StorageBucket,
  usersInAuth,
} from "@esposter/db-schema";
import { takeOne } from "@esposter/shared";
import { getTableName } from "drizzle-orm";
import { v7 } from "uuid";
import { afterAll, afterEach, beforeAll, describe, expect, test, vi } from "vitest";

vi.mock(import("#src/services/storage/getBucket"), () => import("@esposter/db-mock/workers"));

describe(purgeResourceAndBroadcast, () => {
  let mockDb: Database;
  const userId = v7();
  // The bin's default order, newest deletion first, and a page size no test here outgrows
  const binSort = { keys: ["deletedAt", "id"], order: SortOrder.Desc } as const;
  const binPageLimit = 10;

  beforeAll(async () => {
    mockDb = (await createMockDb()).db;
    await openMockBuckets([StorageBucket.ResourceAssets]);
    await mockDb.insert(usersInAuth).values(createUser(userId));
  });

  afterEach(async () => {
    MockPublishedTopics.length = 0;
    await mockDb.delete(resourcesInResource);
  });

  afterAll(async () => {
    await disposeMockBuckets();
  });

  // The recycle bin lists its owner's deleted resources, so the purge that deletes one of them wakes that list
  test("a purge wakes the owner's recycle bin, which lists the owner's deleted resources", async () => {
    expect.hasAssertions();

    const { id } = takeOne(
      await mockDb
        .insert(resourcesInResource)
        .values({
          createdAt: new Date(0),
          deletedAt: new Date(0),
          name: "name",
          resourceType: ResourceType.Webpage,
          userId,
        })
        .returning(),
    );

    await runUnit(() => purgeResourceAndBroadcast(getBucket(StorageBucket.ResourceAssets), { id }));

    await expect(
      getReaderWakes(mockDb, (database) =>
        readDeletedResourcePage(database, { cursor: START_PAGE_CURSOR, limit: binPageLimit, sort: binSort, userId }),
      ),
    ).resolves.toContain(getScopeTopic(getTableName(resourcesInResource), "userId", userId));
  });
});
