import type { ViewRow } from "#src/models/shared/overlay/ViewRow";
import type { LikeInPost, PostInPost, PostInPostWithRelations } from "@esposter/db-schema";

import { useSessionUserId } from "#src/composables/auth/useSessionUserId";
import { likeTable, postTable } from "#src/services/post/overlay/constants";
import { useDerivedStore } from "#src/store/derived/index";
import { useUserStore } from "#src/store/message/user/index";
import { useOverlayStore } from "#src/store/overlay";
import { NO_ROW_VERSION } from "@esposter/db-schema";

// The post rows the feed, the threads and the post page hold, read back as posts with their relations. An author is the
// User store's row, the counts are the derived store's, and the viewer's vote is the vote row the overlay holds, so the
// Row itself keeps none of them. A removed vote is a tombstone the overlay leaves out, so it reads as no vote
export const usePostRows = () => {
  const userId = useSessionUserId();
  const overlayStore = useOverlayStore();
  const { arrive, view } = overlayStore;
  const userStore = useUserStore();
  const { userMap } = storeToRefs(userStore);
  const { storeUser } = userStore;
  const derivedStore = useDerivedStore();
  const { arriveDerived, getDerived } = derivedStore;
  const postRows = view(postTable);
  const likeRows = view(likeTable);
  // A row an entry drew without a version is below every version, as a placeholder is
  const postMap = computed(() => new Map(postRows.value.map((post): [string, ViewRow<PostInPost>] => [post.id, post])));
  // A guest's pending vote is drawn under the empty id, so the viewer's own vote is read only for a signed-in viewer
  const viewerLikeMap = computed(
    () =>
      new Map(
        likeRows.value
          .filter((like) => Boolean(userId.value) && like.userId === userId.value)
          .map((like): [string, LikeInPost] => [like.postId, { ...like, version: like.version ?? NO_ROW_VERSION }]),
      ),
  );
  const toPostWithRelations = (post: ViewRow<PostInPost>): PostInPostWithRelations | undefined => {
    const user = userMap.value.get(post.userId);
    if (!user) return undefined;

    // The derived store holds each count at its post's version, with the predictions of the votes still pending
    const version = post.version ?? NO_ROW_VERSION;
    const counts = getDerived("post_posts", post.id);
    return {
      ...post,
      commentCount: counts?.commentCount ?? post.commentCount,
      likeCount: counts?.likeCount ?? post.likeCount,
      user,
      version,
      viewerLike: viewerLikeMap.value.get(post.id),
    };
  };
  // Stores what a read or a write returned beside its post: the author, the counts, and the viewer's vote. It returns
  // The post row the overlay holds, which the caller arrives
  const storePostRelations = ({ user, viewerLike, ...post }: PostInPostWithRelations): PostInPost => {
    storeUser(user);
    arriveDerived("post_posts", post.id, post.version, { commentCount: post.commentCount, likeCount: post.likeCount });
    if (viewerLike) arrive(likeTable, viewerLike);
    return post;
  };
  const getPostWithRelations = (id: PostInPost["id"]) => {
    const post = postMap.value.get(id);
    return post && toPostWithRelations(post);
  };
  return { getPostWithRelations, postMap, storePostRelations };
};
