import type { Context } from "#server/trpc/context";
import type { TRPCRouter } from "#server/trpc/routers/index";
import type { DecorateRouterRecord } from "@trpc/server/unstable-core-do-not-import";

import { createMockContext } from "#server/trpc/createMockContext.test";
import { createCallerFactory } from "#server/trpc/index";
import { derivedRouter } from "#server/trpc/routers/derived";
import { likeRouter } from "#server/trpc/routers/like";
import { postRouter } from "#server/trpc/routers/post";
import { likesInPost, postsInPost } from "@esposter/db-schema";
import { getPostRanking, takeOne } from "@esposter/shared";
import { isNull } from "drizzle-orm";
import { v7 } from "uuid";
import { beforeAll, describe, expect, test } from "vitest";

describe("derivedRouter", () => {
  let mockContext: Context;
  let derivedCaller: DecorateRouterRecord<TRPCRouter["derived"]>;
  let likeCaller: DecorateRouterRecord<TRPCRouter["like"]>;
  let postCaller: DecorateRouterRecord<TRPCRouter["post"]>;
  const title = "title";

  beforeAll(async () => {
    mockContext = await createMockContext();
    derivedCaller = createCallerFactory(derivedRouter)(mockContext);
    likeCaller = createCallerFactory(likeRouter)(mockContext);
    postCaller = createCallerFactory(postRouter)(mockContext);
  });

  test("a key that matches no row is answered with nothing", async () => {
    expect.hasAssertions();

    await expect(derivedCaller.readFields({ keys: [v7()], table: "post_posts" })).resolves.toStrictEqual([]);
  });

  // A fixed pseudo-random sequence of creations, votes, vote changes and comment removals, each valid where it
  // Lands, so a failure replays in order. Then every post's counts and ranking are held to the rows that remain
  test("a random sequence of votes and comments leaves every aggregate at its recomputation", async () => {
    expect.hasAssertions();

    const sequenceLength = 40;
    const postIds: string[] = [];
    const livePostIds = new Set<string>();
    const liveCommentIds = new Set<string>();
    const childIds = new Map<string, string[]>();
    const votes = new Map<string, number>();
    let seed = 1;
    // The product is exact past 2^53 with Math.imul, and the draw reads high bits, since an LCG's low bits cycle
    const draw = (bound: number) => {
      seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff;
      return (seed >>> 16) % bound;
    };
    const descendantIds = (id: string): string[] => [
      id,
      ...(childIds.get(id) ?? []).flatMap((childId) => descendantIds(childId)),
    ];
    const pickLive = (ids: Set<string>) => takeOne([...ids], draw(ids.size));

    /* oxlint-disable sequential-loops/no-await-in-loop -- Each step reads the last: each draws from the state the step
       before it wrote */
    for (let step = 0; step < sequenceLength; step++) {
      const operation = postIds.length === 0 ? 0 : draw(4);
      if (operation === 0) {
        const { id } = await postCaller.createPost({ title });
        postIds.push(id);
        livePostIds.add(id);
        childIds.set(id, []);
      } else if (operation === 1) {
        const postId = pickLive(livePostIds);
        if (!votes.has(postId)) {
          const value = draw(2) ? 1 : -1;
          await likeCaller.createLike({ postId, value });
          votes.set(postId, value);
        } else if (draw(2)) {
          await likeCaller.deleteLike(postId);
          votes.delete(postId);
        } else {
          // A vote that is held is one of the two values, so its change is the other one
          const value = votes.get(postId) === 1 ? -1 : 1;
          await likeCaller.updateLike({ postId, value });
          votes.set(postId, value);
        }
      } else if (operation === 2) {
        const parentId = pickLive(livePostIds);
        const { comment } = await postCaller.createComment({ description: title, id: v7(), parentId });
        postIds.push(comment.id);
        livePostIds.add(comment.id);
        liveCommentIds.add(comment.id);
        childIds.set(comment.id, []);
        childIds.set(parentId, [...(childIds.get(parentId) ?? []), comment.id]);
      } else if (liveCommentIds.size > 0) {
        const commentId = pickLive(liveCommentIds);
        await postCaller.deleteComment(commentId);
        for (const removedId of descendantIds(commentId)) {
          livePostIds.delete(removedId);
          liveCommentIds.delete(removedId);
        }
      }
    }
    // oxlint-enable sequential-loops/no-await-in-loop

    const posts = await mockContext.db
      .select({
        commentCount: postsInPost.commentCount,
        createdAt: postsInPost.createdAt,
        id: postsInPost.id,
        likeCount: postsInPost.likeCount,
        ranking: postsInPost.ranking,
      })
      .from(postsInPost);
    const liveLikes = await mockContext.db
      .select({ postId: likesInPost.postId, value: likesInPost.value })
      .from(likesInPost)
      .where(isNull(likesInPost.deletedAt));
    const liveReplies = await mockContext.db
      .select({ ancestorIds: postsInPost.ancestorIds })
      .from(postsInPost)
      .where(isNull(postsInPost.deletedAt));

    expect(posts).toHaveLength(postIds.length);

    for (const { commentCount, createdAt, id, likeCount, ranking } of posts) {
      const recountedLikes = liveLikes.filter(({ postId }) => postId === id).reduce((sum, { value }) => sum + value, 0);
      const recountedReplies = liveReplies.filter(({ ancestorIds }) => ancestorIds.includes(id)).length;

      expect({ commentCount, likeCount }).toStrictEqual({ commentCount: recountedReplies, likeCount: recountedLikes });
      expect(ranking).toBeCloseTo(getPostRanking(likeCount, createdAt), 9);
    }
  });

  // A removed post is no post to a public read, so its counts are not answered either.
  // This runs after the sequence above, since it leaves a removed row the sequence would count as a post
  test("a removed post's counts are not answered", async () => {
    expect.hasAssertions();

    const { id: livePostId } = await postCaller.createPost({ title });
    const { id: removedPostId } = await postCaller.createPost({ title });
    await postCaller.deletePost(removedPostId);
    const counts = await derivedCaller.readFields({ keys: [livePostId, removedPostId], table: "post_posts" });

    expect(counts.map(({ id }) => id)).toStrictEqual([livePostId]);
  });
});
