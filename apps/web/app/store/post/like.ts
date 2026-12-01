import type { CreateLikeInput } from "#shared/models/db/post/CreateLikeInput";
import type { DeleteLikeInput } from "#shared/models/db/post/DeleteLikeInput";
import type { UpdateLikeInput } from "#shared/models/db/post/UpdateLikeInput";
import type { PostInPostWithRelations } from "@esposter/db-schema";

import { useSessionUserId } from "#src/composables/auth/useSessionUserId";
import { likeTable } from "#src/services/post/overlay/constants";
import { getLikePatchEntry } from "#src/services/post/overlay/getLikePatchEntry";
import { getSetLikeEntry } from "#src/services/post/overlay/getSetLikeEntry";
import { createRowResponse } from "#src/services/shared/overlay/createRowResponse";
import { createErrorAlert } from "#src/services/trpc/createErrorAlert";
import { useDerivedStore } from "#src/store/derived/index";
import { useOverlayStore } from "#src/store/overlay";
import { NO_ROW_VERSION } from "@esposter/db-schema";

// The one write path for a vote, over every copy of its post on screen: the feed, a thread and the post page read the
// Vote from the overlay, so a vote is drawn once and reaches each of them. A vote's count is drawn by the derived store
// Until the answer settles it
export const useLikeStore = defineStore("post/like", () => {
  const { $trpc } = useNuxtApp();
  const userId = useSessionUserId();
  const overlayStore = useOverlayStore();
  const { writeOptimistic } = overlayStore;
  const derivedStore = useDerivedStore();
  const { refreshDerivedInBackground, takeCounts } = derivedStore;
  // A refused vote drops its mark, and its post's count is read back from the server for the same reason
  const onVoteRefused = (postId: string) => (error: Error) => {
    createErrorAlert(error);
    refreshDerivedInBackground([postId]);
  };
  // A vote's row is drawn at once, with no version until the server names one. A second vote on one post is queued
  // Behind the first, since both write the one row, so a rapid second click cannot send a second create
  const createLike = (input: CreateLikeInput) => {
    const now = new Date();
    writeOptimistic(
      async () => {
        const { like, postCounts } = await $trpc.like.createLike.mutate(input);
        takeCounts(postCounts);
        return createRowResponse(likeTable, like);
      },
      {
        entry: getSetLikeEntry({
          createdAt: now,
          deletedAt: null,
          postId: input.postId,
          updatedAt: now,
          userId: userId.value,
          value: input.value,
          version: NO_ROW_VERSION,
        }),
        onError: onVoteRefused(input.postId),
      },
    );
  };
  const updateLike = (input: UpdateLikeInput) => {
    writeOptimistic(
      async () => {
        const { like, postCounts } = await $trpc.like.updateLike.mutate(input);
        takeCounts(postCounts);
        return createRowResponse(likeTable, like);
      },
      {
        entry: getLikePatchEntry(userId.value, input.postId, { value: input.value }),
        onError: onVoteRefused(input.postId),
      },
    );
  };
  // A removed vote is the tombstone the server answers, which the overlay keeps at its version
  const deleteLike = (postId: DeleteLikeInput) => {
    writeOptimistic(
      async () => {
        const { like: removedLike, postCounts } = await $trpc.like.deleteLike.mutate(postId);
        takeCounts(postCounts);
        return createRowResponse(likeTable, removedLike);
      },
      { entry: getLikePatchEntry(userId.value, postId, { deletedAt: new Date() }), onError: onVoteRefused(postId) },
    );
  };
  // One press on a vote button: the viewer's vote in this direction is withdrawn, one in the other direction is
  // Switched, and none is cast, so a press writes a vote once and never creates over the row it holds
  const toggleLike = (post: PostInPostWithRelations, value: CreateLikeInput["value"]) => {
    if (post.viewerLike?.value === value) deleteLike(post.id);
    else if (post.viewerLike) updateLike({ postId: post.id, value });
    else createLike({ postId: post.id, value });
  };

  return { createLike, deleteLike, toggleLike, updateLike };
});
