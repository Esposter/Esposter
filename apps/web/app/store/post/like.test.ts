// @vitest-environment nuxt
import type { PostCountsRow } from "#shared/models/db/post/PostCountsRow";
import type { LikeInPost } from "@esposter/db-schema";

import { useSession } from "#src/services/auth/authClient.test";
import { createPost } from "#src/services/post/createPost.test";
import { TEST_TRPC_ERROR } from "#src/services/trpc/constants.test";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { useCommentStore } from "#src/store/post/comment/index";
import { usePostStore } from "#src/store/post/index";
import { useLikeStore } from "#src/store/post/like";
import { takeOne, waitForSynchronizedFunctions } from "@esposter/shared";
import { v7 } from "uuid";
import { beforeEach, describe, expect, test, vi } from "vitest";

describe(useLikeStore, () => {
  const { trpcMsw } = setupMswTrpc();
  const postId = v7();
  const userId = v7();
  const like: LikeInPost = {
    createdAt: new Date(0),
    deletedAt: null,
    postId,
    updatedAt: new Date(0),
    userId,
    value: 1,
    version: 0,
  };

  // A vote is the signed-in viewer's, so every test signs the viewer in as the one the server's vote names
  beforeEach(() => {
    useSession.mockReturnValue({ value: { data: { user: { id: userId } } } });
  });

  // A vote is one row the feed, the thread and the post page all read, so a vote cast on the page reaches the feed's
  // Copy of the post as well. The post's count is read back once the vote is kept, at the version the vote moved it to
  test("lands a vote on the feed's copy and the post page's copy of one post", async () => {
    expect.hasAssertions();

    trpcMsw.like.createLike.mutation(() => ({
      like,
      postCounts: [{ commentCount: 0, id: postId, likeCount: like.value, version: 1 }],
    }));
    trpcMsw.derived.readFields.query(() => [{ commentCount: 0, id: postId, likeCount: like.value, version: 1 }]);
    const postStore = usePostStore();
    const { items } = storeToRefs(postStore);
    const { readItems, readPostPage } = postStore;
    const commentStore = useCommentStore();
    const { openPost } = commentStore;
    const { currentPost } = storeToRefs(commentStore);
    await readItems(() => Promise.resolve(readPostPage({ items: [createPost({ id: postId })], nextCursor: "" })));
    openPost(createPost({ id: postId }));
    const likeStore = useLikeStore();
    const { createLike } = likeStore;

    createLike({ postId, value: 1 });

    // The count comes with the vote's answer, so the count showing the vote means the vote's row has arrived too
    await until(() => takeOne(items.value).likeCount).toBe(like.value);
    expect(takeOne(items.value).viewerLike?.value).toBe(like.value);
    expect(currentPost.value?.viewerLike?.value).toBe(like.value);
    await waitForSynchronizedFunctions();
    expect(currentPost.value?.likeCount).toBe(like.value);
  });

  // A vote the server refuses is taken back by its entry dropping, so the post shows no vote once the refusal lands. A
  // Refused vote moves no count, so the count the post held stands
  test("draws no vote on a post whose vote the server refuses, and moves no count", async () => {
    expect.hasAssertions();

    trpcMsw.like.createLike.mutation(() => {
      throw TEST_TRPC_ERROR;
    });
    trpcMsw.derived.readFields.query(() => [{ commentCount: 0, id: postId, likeCount: 3, version: 1 }]);
    const postStore = usePostStore();
    const { items } = storeToRefs(postStore);
    const { readItems, readPostPage } = postStore;
    await readItems(() =>
      Promise.resolve(readPostPage({ items: [createPost({ id: postId, likeCount: 3 })], nextCursor: "" })),
    );
    const likeStore = useLikeStore();
    const { createLike } = likeStore;

    // The vote is drawn at once, and the refusal drops it
    createLike({ postId, value: 1 });
    expect(takeOne(items.value).viewerLike?.value).toBe(1);
    await until(() => takeOne(items.value).viewerLike).toBeUndefined();
    expect(takeOne(items.value).viewerLike).toBeUndefined();
    await waitForSynchronizedFunctions();
    expect(takeOne(items.value).likeCount).toBe(3);
  });

  // A kept vote reads its post's counts back as well as taking the answer's, so a vote another viewer cast after
  // This one reaches the post too
  test("reads back the counts of a post once its vote is kept", async () => {
    expect.hasAssertions();

    trpcMsw.like.createLike.mutation(() => ({
      like,
      postCounts: [{ commentCount: 0, id: postId, likeCount: like.value, version: 1 }],
    }));
    trpcMsw.derived.readFields.query(() => [{ commentCount: 0, id: postId, likeCount: 2, version: 2 }]);
    const postStore = usePostStore();
    const { items } = storeToRefs(postStore);
    const { readItems, readPostPage } = postStore;
    await readItems(() => Promise.resolve(readPostPage({ items: [createPost({ id: postId })], nextCursor: "" })));
    const likeStore = useLikeStore();
    const { createLike } = likeStore;

    createLike({ postId, value: 1 });

    await until(() => takeOne(items.value).likeCount).toBe(2);
    await waitForSynchronizedFunctions();
    expect(takeOne(items.value).likeCount).toBe(2);
  });

  // A refused vote drops its mark, and the count the post shows is read back from the server, since another viewer's
  // Vote may have moved it even though this one was refused
  test("reads back the count of a post whose vote the server refuses", async () => {
    expect.hasAssertions();

    trpcMsw.like.createLike.mutation(() => {
      throw TEST_TRPC_ERROR;
    });
    trpcMsw.derived.readFields.query(() => [{ commentCount: 0, id: postId, likeCount: 5, version: 2 }]);
    const postStore = usePostStore();
    const { items } = storeToRefs(postStore);
    const { readItems, readPostPage } = postStore;
    await readItems(() =>
      Promise.resolve(readPostPage({ items: [createPost({ id: postId, likeCount: 3 })], nextCursor: "" })),
    );
    const likeStore = useLikeStore();
    const { createLike } = likeStore;

    createLike({ postId, value: 1 });

    await until(() => takeOne(items.value).likeCount).toBe(5);
    expect(takeOne(items.value).viewerLike).toBeUndefined();
  });

  // A removed vote is the server's tombstone, which the view leaves out, so the post reads as having no vote of the
  // Viewer
  test("draws a removed vote as no vote, at the tombstone's version", async () => {
    expect.hasAssertions();

    // Each answer carries the count its write left, so the count shows with the answer that moved it
    trpcMsw.like.createLike.mutation(() => ({
      like,
      postCounts: [{ commentCount: 0, id: postId, likeCount: like.value, version: 1 }],
    }));
    trpcMsw.like.deleteLike.mutation(() => ({
      like: { ...like, deletedAt: new Date(0), version: 1 },
      postCounts: [{ commentCount: 0, id: postId, likeCount: 0, version: 2 }],
    }));
    // The vote's count is read back once it is kept, and the removal's once it is kept, so each read answers its
    // Own
    const readCounts = vi
      .fn<() => PostCountsRow[]>()
      .mockReturnValueOnce([{ commentCount: 0, id: postId, likeCount: like.value, version: 1 }])
      .mockReturnValue([{ commentCount: 0, id: postId, likeCount: 0, version: 2 }]);
    trpcMsw.derived.readFields.query(readCounts);
    const postStore = usePostStore();
    const { items } = storeToRefs(postStore);
    const { readItems, readPostPage } = postStore;
    await readItems(() => Promise.resolve(readPostPage({ items: [createPost({ id: postId })], nextCursor: "" })));
    const likeStore = useLikeStore();
    const { createLike, deleteLike } = likeStore;

    createLike({ postId, value: 1 });
    await until(() => takeOne(items.value).likeCount).toBe(like.value);
    deleteLike(postId);

    await until(() => takeOne(items.value).likeCount).toBe(0);
    await waitForSynchronizedFunctions();
    expect(takeOne(items.value).viewerLike).toBeUndefined();
  });
});
