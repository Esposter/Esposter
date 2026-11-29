import type { LikeWriteAnswer } from "#shared/models/db/post/LikeWriteAnswer";

import { readDerivedFields } from "#server/services/derived/readDerivedFields";
import { getLikeWhere } from "#server/services/post/getLikeWhere";
import { readLike } from "#server/services/post/readLike";
import { readLikedPost } from "#server/services/post/readLikedPost";
import { getInvalidOperationError } from "#server/trpc/guards/getInvalidOperationError";
import { getNotFoundError } from "#server/trpc/guards/getNotFoundError";
import { requireEntity } from "#server/trpc/guards/requireEntity";
import { requireMutation } from "#server/trpc/guards/requireMutation";
import { router } from "#server/trpc/index";
import { standardAuthedProcedure } from "#server/trpc/procedure/standardAuthedProcedure";
import { createLikeInputSchema } from "#shared/models/db/post/CreateLikeInput";
import { deleteLikeInputSchema } from "#shared/models/db/post/DeleteLikeInput";
import { updateLikeInputSchema } from "#shared/models/db/post/UpdateLikeInput";
import { DatabaseEntityType, likesInPost } from "@esposter/db-schema";
import { Operation } from "@esposter/shared";
import { isNotNull } from "drizzle-orm";

// Each vote is one batch. The like's row moves its post's count through its own trigger, and the batch ends by
// Reading the post's counts, so the answer holds what the trigger left. The ranking is a stored column computed
// From the count the trigger moved
export const likeRouter = router({
  createLike: standardAuthedProcedure.input(createLikeInputSchema).mutation<LikeWriteAnswer>(async ({ ctx, input }) => {
    await requireEntity(readLikedPost(ctx.db, input.postId), DatabaseEntityType.Post, input.postId);
    const userId = ctx.user.id;
    // A vote that stands refuses the upsert, so no row comes back and nothing moves. A removed one is revived by it,
    // And its conflict branch clears `deletedAt` at the next version, which moves the count
    const [newLikeRows, postCounts] = await ctx.db.batch([
      ctx.db
        .insert(likesInPost)
        .values({ ...input, userId })
        .onConflictDoUpdate({
          set: { deletedAt: null, value: input.value },
          setWhere: isNotNull(likesInPost.deletedAt),
          target: [likesInPost.userId, likesInPost.postId],
        })
        .returning(),
      readDerivedFields(ctx.db, "post_posts", [input.postId], { includeRemoved: true }),
    ]);
    const like = requireMutation(newLikeRows[0], Operation.Create, DatabaseEntityType.Like, JSON.stringify(input));
    requireMutation(postCounts[0], Operation.Update, DatabaseEntityType.Post, input.postId);
    return { like, postCounts };
  }),
  deleteLike: standardAuthedProcedure.input(deleteLikeInputSchema).mutation<LikeWriteAnswer>(async ({ ctx, input }) => {
    const userId = ctx.user.id;
    const [, likeRead] = await Promise.all([
      requireEntity(readLikedPost(ctx.db, input, { includeRemoved: true }), DatabaseEntityType.Post, input),
      readLike(ctx.db, input, userId),
    ]);
    const existingLike = requireMutation(likeRead, Operation.Delete, DatabaseEntityType.Like, input);
    // The like is removed only while it still holds the value it was read with, so a change landing between the read
    // Above and this batch refuses the removal. The removal is a tombstone at the version it leaves
    const [removedLikeRows, postCounts] = await ctx.db.batch([
      ctx.db
        .update(likesInPost)
        .set({ deletedAt: new Date() })
        .where(getLikeWhere(input, userId, existingLike.value))
        .returning(),
      readDerivedFields(ctx.db, "post_posts", [input], { includeRemoved: true }),
    ]);
    const removedLike = requireMutation(removedLikeRows[0], Operation.Delete, DatabaseEntityType.Like, input);
    requireMutation(postCounts[0], Operation.Update, DatabaseEntityType.Post, input);
    return { like: removedLike, postCounts };
  }),
  updateLike: standardAuthedProcedure
    .input(updateLikeInputSchema)
    .mutation<LikeWriteAnswer>(async ({ ctx, input: { postId, value } }) => {
      const userId = ctx.user.id;
      const [post, existingLike] = await Promise.all([
        readLikedPost(ctx.db, postId, { includeRemoved: true }),
        readLike(ctx.db, postId, userId),
      ]);
      if (!post) throw getNotFoundError(DatabaseEntityType.Post, postId);
      else if (!existingLike) throw getNotFoundError(DatabaseEntityType.Like, postId);
      else if (existingLike.value === value)
        throw getInvalidOperationError(Operation.Update, DatabaseEntityType.Like, JSON.stringify({ postId, value }));

      // The like takes the new value only while it still holds the value it is changed from. Its trigger moves the
      // Count by the change, and the batch ends by reading the count
      const [updatedLikeRows, postCounts] = await ctx.db.batch([
        ctx.db
          .update(likesInPost)
          .set({ value })
          .where(getLikeWhere(postId, userId, existingLike.value))
          .returning(),
        readDerivedFields(ctx.db, "post_posts", [postId], { includeRemoved: true }),
      ]);
      const updatedLike = requireMutation(
        updatedLikeRows[0],
        Operation.Update,
        DatabaseEntityType.Like,
        JSON.stringify({ postId, value }),
      );
      requireMutation(postCounts[0], Operation.Update, DatabaseEntityType.Post, postId);
      return { like: updatedLike, postCounts };
    }),
});
