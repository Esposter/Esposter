import type { MockDatabase } from "#src/models/MockDatabase";

import { createMockDb } from "#src/createMockDb";
import { createUser } from "#src/workers/services/createUser";
import { likesInPost, postsInPost, usersInAuth } from "@esposter/db-schema";
import {
  getPostRanking,
  POST_RANKING_AGE_PER_ORDER_OF_MAGNITUDE_MS,
  POST_RANKING_EPOCH_MS,
  takeOne,
} from "@esposter/shared";
import { eq } from "drizzle-orm";
import { v7 } from "uuid";
import { afterAll, afterEach, beforeAll, describe, expect, test } from "vitest";

describe("postsInPost ranking", () => {
  let mockDatabase: MockDatabase;

  const insertUser = async () => {
    const userId = v7();
    await mockDatabase.db.insert(usersInAuth).values(createUser(userId));
    return userId;
  };
  const createdAt = new Date(POST_RANKING_EPOCH_MS + POST_RANKING_AGE_PER_ORDER_OF_MAGNITUDE_MS);

  beforeAll(async () => {
    mockDatabase = await createMockDb();
  });

  afterEach(async () => {
    await mockDatabase.reset();
  });

  afterAll(async () => {
    await mockDatabase.dispose();
  });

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
