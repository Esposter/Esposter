import type { MockDatabase } from "@esposter/db-mock";

import { readResourceTagCounts } from "#server/services/resource/readResourceTagCounts";
import { createMockDb } from "@esposter/db-mock";
import { resourcesInResource, ResourceType, usersInAuth } from "@esposter/db-schema";
import { v7 } from "uuid";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, test } from "vitest";

describe(readResourceTagCounts, () => {
  const userId = v7();
  let mockDatabase: MockDatabase;

  beforeAll(async () => {
    mockDatabase = await createMockDb();
  });

  beforeEach(async () => {
    await mockDatabase.db
      .insert(usersInAuth)
      .values({ email: `${userId}@example.com`, emailVerified: false, id: userId, name: userId });
  });

  afterEach(async () => {
    await mockDatabase.reset();
  });

  afterAll(async () => {
    await mockDatabase.dispose();
  });

  test("counts each tag key across the owner's resources, most used first, values not grouped", async () => {
    expect.hasAssertions();

    await mockDatabase.db.insert(resourcesInResource).values([
      { id: v7(), name: "a", resourceType: ResourceType.Note, tags: { a: "a", c: "" }, userId },
      { id: v7(), name: "b", resourceType: ResourceType.Note, tags: { a: "b" }, userId },
      { id: v7(), name: "c", resourceType: ResourceType.Note, tags: { b: "" }, userId },
    ]);

    const counts = await readResourceTagCounts(mockDatabase.db, userId);

    expect(counts).toStrictEqual([
      { count: 2, name: "a" },
      { count: 1, name: "b" },
      { count: 1, name: "c" },
    ]);
  });
});
