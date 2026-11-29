import type { MockDatabase } from "#src/models/MockDatabase";

import { createMockDb } from "#src/createMockDb";
import { createMigratedMockDatabase } from "#src/services/createMigratedMockDatabase";
import { getMigrationsDirectory } from "#src/services/getMigrationsDirectory";
import { createUser } from "#src/workers/services/createUser";
import {
  CloudflareDatabaseRole,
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
import { migrate } from "drizzle-orm/d1/migrator";
import { cp, mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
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

    // The driver's error carries the trigger's refusal, where the query wrapper's message would carry the statement
    await expect(
      mockDatabase.coreDatabase
        .prepare(`UPDATE "post_likes" SET "postId" = ? WHERE "postId" = ?`)
        .bind(otherPostId, postId)
        .run(),
    ).rejects.toThrowErrorMatchingInlineSnapshot(
      `[Error: D1_ERROR: post_likes.postId is a relation key and cannot change: SQLITE_CONSTRAINT (extended: SQLITE_CONSTRAINT_TRIGGER)]`,
    );
    await expect(readCounts(postId)).resolves.toStrictEqual({ commentCount: 0, likeCount: 1 });
    await expect(readCounts(otherPostId)).resolves.toStrictEqual({ commentCount: 0, likeCount: 0 });
  });

  test("a change to the ancestor list of a post is refused", async () => {
    expect.hasAssertions();

    const userId = v7();
    await mockDatabase.db.insert(usersInAuth).values(createUser(userId));
    const postId = await insertPost(userId);
    const otherPostId = await insertPost(userId);

    await expect(
      mockDatabase.coreDatabase
        .prepare(`UPDATE "post_posts" SET "ancestorIds" = ? WHERE "id" = ?`)
        .bind(JSON.stringify([otherPostId]), postId)
        .run(),
    ).rejects.toThrowErrorMatchingInlineSnapshot(
      `[Error: D1_ERROR: post_posts.ancestorIds is a relation key and cannot change: SQLITE_CONSTRAINT (extended: SQLITE_CONSTRAINT_TRIGGER)]`,
    );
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
      [
        POST_RANKING_EPOCH_MS - POST_RANKING_AGE_PER_ORDER_OF_MAGNITUDE_MS,
        POST_RANKING_EPOCH_MS,
        createdAt.getTime(),
      ].map((time) => ({ createdAt: new Date(time), likeCount })),
    );
    await mockDatabase.db.insert(postsInPost).values(grid.map((post) => ({ ...post, id: v7(), userId })));

    const stored = await mockDatabase.db
      .select({ createdAt: postsInPost.createdAt, likeCount: postsInPost.likeCount, ranking: postsInPost.ranking })
      .from(postsInPost);
    expect(stored).toHaveLength(grid.length);
    for (const row of stored) expect(row.ranking).toBeCloseTo(getPostRanking(row.likeCount, row.createdAt), 9);
  });

  const DERIVED_TRIGGERS_MIGRATION_NAME = "20261129062655_derived_triggers";
  const coreMigrationsDirectory = getMigrationsDirectory(CloudflareDatabaseRole.Core);

  // A database migrated to just before the derived-triggers migration holds the drifted counts a deployed one holds.
  // That migration recomputes them, and the ranking migration after it must not abort on a post whose count it moved
  test("the recompute corrects a drifted count, and the ranking migration after it does not abort", async () => {
    expect.hasAssertions();

    const beforeMigrationsDirectory = await mkdtemp(join(tmpdir(), "derived-triggers-"));
    const beforeMigrationNames = (await readdir(coreMigrationsDirectory)).filter(
      (name) => name < DERIVED_TRIGGERS_MIGRATION_NAME,
    );
    await Promise.all(
      beforeMigrationNames.map((name) =>
        cp(join(coreMigrationsDirectory, name), join(beforeMigrationsDirectory, name), { recursive: true }),
      ),
    );
    const database = await createMigratedMockDatabase(beforeMigrationsDirectory);
    const userId = v7();
    const postId = v7();
    await database.db.insert(usersInAuth).values(createUser(userId));
    // The stored ranking is the one the stored count gave, so the correction moves the count off the ranking's formula
    await database.coreDatabase
      .prepare(
        `INSERT INTO "post_posts" ("createdAt", "id", "likeCount", "ranking", "updatedAt", "userId") VALUES (?, ?, ?, ?, ?, ?)`,
      )
      .bind(createdAt.getTime(), postId, 2, getPostRanking(2, createdAt), createdAt.getTime(), userId)
      .run();
    await database.db.insert(likesInPost).values({ postId, userId, value: 1 });

    await migrate(database.db, { migrationsFolder: coreMigrationsDirectory });

    const { likeCount } = takeOne(
      await database.db
        .select({ likeCount: postsInPost.likeCount })
        .from(postsInPost)
        .where(eq(postsInPost.id, postId)),
    );
    expect(likeCount).toBe(1);
    await database.dispose();
    await rm(beforeMigrationsDirectory, { force: true, recursive: true });
  });
});
