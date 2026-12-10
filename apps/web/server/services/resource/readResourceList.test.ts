import type { ResourceFilterInput } from "#shared/models/db/resource/ResourceFilterInput";
import type { MockDatabase } from "@esposter/db-mock";

import { readResourceList } from "#server/services/resource/readResourceList";
import { readResourceListInputSchema } from "#shared/models/db/resource/ReadResourceListInput";
import { createMockDb } from "@esposter/db-mock";
import { resourcesInResource, ResourceType, usersInAuth } from "@esposter/db-schema";
import { takeOne } from "@esposter/shared";
import { eq } from "drizzle-orm";
import { v7 } from "uuid";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, test } from "vitest";

describe(readResourceList, () => {
  const userId = v7();
  const otherUserId = v7();
  const limit = 10;
  let mockDatabase: MockDatabase;

  // Reads a page of the owner's list the way the procedure does: the input parsed for the filter, and its sort and
  // Cursor taken from it
  const readPage = (filter: ResourceFilterInput, cursor: string, listLimit: number) => {
    const input = readResourceListInputSchema.parse({ ...filter, cursor, limit: listLimit });
    return readResourceList(mockDatabase.db, userId, input, input.sort, input.cursor, listLimit);
  };
  const readList = (filter: ResourceFilterInput, listLimit = limit) => readPage(filter, "", listLimit);
  const createResource = async (values: { name: string } & Partial<typeof resourcesInResource.$inferInsert>) => {
    const inserted = await mockDatabase.db
      .insert(resourcesInResource)
      .values({ id: v7(), resourceType: ResourceType.Note, userId, ...values })
      .returning({ id: resourcesInResource.id });
    return takeOne(inserted).id;
  };

  beforeAll(async () => {
    mockDatabase = await createMockDb();
  });

  beforeEach(async () => {
    await mockDatabase.db.insert(usersInAuth).values([
      { email: `${userId}@example.com`, emailVerified: false, id: userId, name: userId },
      { email: `${otherUserId}@example.com`, emailVerified: false, id: otherUserId, name: otherUserId },
    ]);
  });

  afterEach(async () => {
    await mockDatabase.reset();
  });

  afterAll(async () => {
    await mockDatabase.dispose();
  });

  test("ranks a name match ahead of a row matched only by its tag", async () => {
    expect.hasAssertions();

    const taggedId = await createResource({ name: "b", tags: { a: "b" } });
    const namedId = await createResource({ name: "a" });

    const { items } = await readList({ searchQuery: "a" });

    expect(items.map(({ id }) => id)).toStrictEqual([namedId, taggedId]);
  });

  test("finds the last word as a prefix of what is being typed", async () => {
    expect.hasAssertions();

    const id = await createResource({ name: "a bc" });

    const { items } = await readList({ searchQuery: "a b" });

    expect(items.map((item) => item.id)).toStrictEqual([id]);
  });

  test("reads a search to its end across a page boundary, its ties in id order", async () => {
    expect.hasAssertions();

    const ids = [
      await createResource({ name: "a" }),
      await createResource({ name: "a" }),
      await createResource({ name: "a" }),
    ];

    const first = await readPage({ searchQuery: "a" }, "", 2);
    const second = await readPage({ searchQuery: "a" }, first.nextCursor, 2);

    expect([...first.items, ...second.items].map(({ id }) => id)).toStrictEqual(ids.toSorted().toReversed());
    expect(second.nextCursor).toBe("");
  });

  test("leaves out soft-deleted rows and other owners' rows", async () => {
    expect.hasAssertions();

    const id = await createResource({ name: "a" });
    await createResource({ deletedAt: new Date(0), name: "a" });
    await createResource({ name: "a", userId: otherUserId });

    const { items } = await readList({ searchQuery: "a" });

    expect(items.map((item) => item.id)).toStrictEqual([id]);
  });

  test("follows a rename into the search index and out of the old name", async () => {
    expect.hasAssertions();

    const id = await createResource({ name: "a" });
    await mockDatabase.db.update(resourcesInResource).set({ name: "b" }).where(eq(resourcesInResource.id, id));

    const renamed = await readList({ searchQuery: "b" });
    const stale = await readList({ searchQuery: "a" });

    expect(renamed.items.map((item) => item.id)).toStrictEqual([id]);
    expect(stale.items).toStrictEqual([]);
  });

  test("a query of punctuation matches nothing instead of failing", async () => {
    expect.hasAssertions();

    await createResource({ name: "a" });

    const { items } = await readList({ searchQuery: "%" });

    expect(items).toStrictEqual([]);
  });

  test("a tag filter matches the stored key and value together", async () => {
    expect.hasAssertions();

    const id = await createResource({ name: "a", tags: { a: "a" } });
    await createResource({ name: "b", tags: { a: "b" } });

    const { items } = await readList({ tags: { a: "a" } });

    expect(items.map((item) => item.id)).toStrictEqual([id]);
  });
});
