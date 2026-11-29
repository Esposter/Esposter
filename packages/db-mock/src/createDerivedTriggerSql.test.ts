import type { MockDatabase } from "#src/models/MockDatabase";

import { createMockDb } from "#src/createMockDb";
import { createUser } from "#src/workers/services/createUser";
import {
  createDerivedTriggerSql,
  likesInPost,
  postsInPost,
  readDerivedDeclarations,
  usersInAuth,
} from "@esposter/db-schema";
import {
  getPostRanking,
  POST_RANKING_AGE_PER_ORDER_OF_MAGNITUDE_MS,
  POST_RANKING_EPOCH_MS,
  takeOne,
} from "@esposter/shared";
import { eq, getTableName, inArray, sql } from "drizzle-orm";
import { v7 } from "uuid";
import { afterAll, afterEach, beforeAll, describe, expect, test } from "vitest";

describe(createDerivedTriggerSql, () => {
  let mockDatabase: MockDatabase;

  const insertPost = async (userId: string, values: { ancestorIds?: string[]; parentId?: string } = {}) => {
    const id = v7();
    await mockDatabase.db.insert(postsInPost).values({ id, userId, ...values });
    return id;
  };
  const readCounts = async (postId: string) =>
    takeOne(
      await mockDatabase.db
        .select({ commentCount: postsInPost.commentCount, likeCount: postsInPost.likeCount })
        .from(postsInPost)
        .where(eq(postsInPost.id, postId)),
    );
  const readVersion = async (postId: string) =>
    takeOne(
      await mockDatabase.db
        .select({ version: postsInPost.version })
        .from(postsInPost)
        .where(eq(postsInPost.id, postId)),
    ).version;
  const readUpdatedAt = async (postId: string) =>
    takeOne(
      await mockDatabase.db
        .select({ updatedAt: postsInPost.updatedAt })
        .from(postsInPost)
        .where(eq(postsInPost.id, postId)),
    ).updatedAt;

  beforeAll(async () => {
    mockDatabase = await createMockDb();
  });

  afterEach(async () => {
    await mockDatabase.reset();
  });

  afterAll(async () => {
    await mockDatabase.dispose();
  });

  // A migration that rebuilds a table drops the triggers on it, so the migrated database must hold exactly the triggers
  // The template writes, and a rebuild that leaves one out fails here
  test("the migrated database holds exactly the triggers the template writes", async () => {
    expect.hasAssertions();

    const tableNames = [getTableName(postsInPost), getTableName(likesInPost)];
    const migratedTriggers = await mockDatabase.db.all<{ sql: string }>(
      sql`select sql from sqlite_master where type = 'trigger' and tbl_name in (${sql.join(
        tableNames.map((tableName) => sql`${tableName}`),
        sql`, `,
      )})`,
    );
    const writtenTriggers = readDerivedDeclarations(postsInPost).flatMap((declaration) =>
      createDerivedTriggerSql(getTableName(postsInPost), declaration),
    );

    expect(migratedTriggers.map(({ sql: statement }) => statement).toSorted()).toStrictEqual(
      writtenTriggers.map((statement) => statement.replace(/;$/u, "")).toSorted(),
    );
  });

  test("a revived vote moves the count of its post by its value", async () => {
    expect.hasAssertions();

    const userId = v7();
    await mockDatabase.db.insert(usersInAuth).values(createUser(userId));
    const postId = await insertPost(userId);
    await mockDatabase.db.insert(likesInPost).values({ deletedAt: new Date(), postId, userId, value: 1 });
    await expect(readCounts(postId)).resolves.toStrictEqual({ commentCount: 0, likeCount: 0 });

    await mockDatabase.db.update(likesInPost).set({ deletedAt: null }).where(eq(likesInPost.postId, postId));

    await expect(readCounts(postId)).resolves.toStrictEqual({ commentCount: 0, likeCount: 1 });
  });

  test("a removed comment lowers every post above it by the comments it removed", async () => {
    expect.hasAssertions();

    const userId = v7();
    await mockDatabase.db.insert(usersInAuth).values(createUser(userId));
    const rootId = await insertPost(userId);
    const replyId = await insertPost(userId, { ancestorIds: [rootId], parentId: rootId });
    const nestedReplyId = await insertPost(userId, { ancestorIds: [rootId, replyId], parentId: replyId });
    await expect(readCounts(rootId)).resolves.toStrictEqual({ commentCount: 2, likeCount: 0 });

    await mockDatabase.db
      .update(postsInPost)
      .set({ deletedAt: new Date() })
      .where(inArray(postsInPost.id, [replyId, nestedReplyId]));

    await expect(readCounts(rootId)).resolves.toStrictEqual({ commentCount: 0, likeCount: 0 });
  });

  test("a change to the key column of a relation is refused", async () => {
    expect.hasAssertions();

    const userId = v7();
    await mockDatabase.db.insert(usersInAuth).values(createUser(userId));
    const postId = await insertPost(userId);
    const otherPostId = await insertPost(userId);
    await mockDatabase.db.insert(likesInPost).values({ postId, userId, value: 1 });

    await expect(
      mockDatabase.db.update(likesInPost).set({ postId: otherPostId }).where(eq(likesInPost.postId, postId)),
    ).rejects.toThrowErrorMatchingInlineSnapshot(
      `[DrizzleQueryError: Failed query: update "post_likes" set "updatedAt" = ?, "version" = "version" + 1, "postId" = ? where "post_likes"."postId" = ?]`,
    );
    await expect(readCounts(postId)).resolves.toStrictEqual({ commentCount: 0, likeCount: 1 });
    await expect(readCounts(otherPostId)).resolves.toStrictEqual({ commentCount: 0, likeCount: 0 });
  });

  test("a moved count raises the version of its post", async () => {
    expect.hasAssertions();

    const userId = v7();
    await mockDatabase.db.insert(usersInAuth).values(createUser(userId));
    const postId = await insertPost(userId);
    const versionBefore = await readVersion(postId);

    await mockDatabase.db.insert(likesInPost).values({ postId, userId, value: 1 });

    await expect(readVersion(postId)).resolves.toBe(versionBefore + 1);
  });

  test("a moved count leaves the update time of its post unchanged", async () => {
    expect.hasAssertions();

    const userId = v7();
    await mockDatabase.db.insert(usersInAuth).values(createUser(userId));
    const postId = await insertPost(userId);
    const updatedAtBefore = await readUpdatedAt(postId);

    await mockDatabase.db.insert(likesInPost).values({ postId, userId, value: 1 });

    await expect(readUpdatedAt(postId)).resolves.toStrictEqual(updatedAtBefore);
  });

  test("a count moved on a post leaves the counts of its replies unchanged", async () => {
    expect.hasAssertions();

    const userId = v7();
    await mockDatabase.db.insert(usersInAuth).values(createUser(userId));
    const rootId = await insertPost(userId);
    const replyId = await insertPost(userId, { ancestorIds: [rootId], parentId: rootId });

    await mockDatabase.db.insert(likesInPost).values({ postId: rootId, userId, value: 1 });

    await expect(readCounts(replyId)).resolves.toStrictEqual({ commentCount: 0, likeCount: 0 });
  });

  const insertUser = async () => {
    const userId = v7();
    await mockDatabase.db.insert(usersInAuth).values(createUser(userId));
    return userId;
  };
  const createdAt = new Date(POST_RANKING_EPOCH_MS + POST_RANKING_AGE_PER_ORDER_OF_MAGNITUDE_MS);

  test("a ranking follows its vote in the same write", async () => {
    expect.hasAssertions();

    const userId = await insertUser();
    const postId = v7();
    await mockDatabase.db.insert(postsInPost).values({ createdAt, id: postId, userId });

    await mockDatabase.db.insert(likesInPost).values({ postId, userId, value: 1 });

    const { ranking } = takeOne(
      await mockDatabase.db
        .select({ ranking: postsInPost.ranking })
        .from(postsInPost)
        .where(eq(postsInPost.id, postId)),
    );
    expect(ranking).toBeCloseTo(getPostRanking(1, createdAt), 9);
  });

  test("the stored ranking equals the ranking definition on the sampled grid", async () => {
    expect.hasAssertions();

    const userId = await insertUser();
    const grid = [-20, 0, 20].flatMap((likeCount) =>
      [POST_RANKING_EPOCH_MS, createdAt.getTime()].map((time) => ({ createdAt: new Date(time), likeCount })),
    );
    await mockDatabase.db.insert(postsInPost).values(grid.map((post) => ({ ...post, id: v7(), userId })));

    const stored = await mockDatabase.db
      .select({ createdAt: postsInPost.createdAt, likeCount: postsInPost.likeCount, ranking: postsInPost.ranking })
      .from(postsInPost);
    expect(stored).toHaveLength(grid.length);
    for (const row of stored) expect(row.ranking).toBeCloseTo(getPostRanking(row.likeCount, row.createdAt), 9);
  });
});
