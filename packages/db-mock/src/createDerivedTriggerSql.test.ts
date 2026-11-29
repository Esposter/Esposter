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
import { takeOne } from "@esposter/shared";
import { eq, getTableName, inArray, sql } from "drizzle-orm";
import { v7 } from "uuid";
import { afterAll, afterEach, beforeAll, describe, expect, test } from "vitest";

describe(createDerivedTriggerSql, () => {
  let mockDatabase: MockDatabase;

  const insertPost = async (userId: string, values: { ancestorIds?: string[]; parentId?: string } = {}) => {
    const id = v7();
    await mockDatabase.db.insert(postsInPost).values({ id, ranking: 0, userId, ...values });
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
    // The statements the generator writes, applied to the migrated database the way a migration applies them
    const statements = readDerivedDeclarations(postsInPost).flatMap((declaration) =>
      createDerivedTriggerSql(getTableName(postsInPost), declaration),
    );
    await Promise.all(statements.map((statement) => mockDatabase.db.run(sql.raw(statement))));
  });

  afterEach(async () => {
    await mockDatabase.reset();
  });

  afterAll(async () => {
    await mockDatabase.dispose();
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
});
