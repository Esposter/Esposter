// @vitest-environment nuxt
import type { LikeInPost } from "@esposter/db-schema";

import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import PostVoteButton from "#src/components/Post/VoteButton.vue";
import { useSession } from "#src/services/auth/authClient.test";
import { createPost } from "#src/services/post/createPost.test";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { waitForSynchronizedFunctions } from "@esposter/shared";
import { v7 } from "uuid";
import { beforeEach, describe, expect, test } from "vitest";

const createViewerLike = (value: LikeInPost["value"]) => ({ value }) as LikeInPost;

// One button serves both directions, so the branch that decides between casting, switching and withdrawing
// A vote is written once — and a wrong branch here fires a create against the likes primary key
describe("postVoteButton", () => {
  const { trpcMsw } = setupMswTrpc();
  const userId = v7();

  // A vote is the signed-in viewer's, so each press is written as theirs
  beforeEach(() => {
    useSession.mockReturnValue({ value: { data: { user: { id: userId } } } });
  });

  test.each([
    { expectedAction: "createLike", value: 1 as const, viewerLike: undefined },
    { expectedAction: "createLike", value: -1 as const, viewerLike: undefined },
    { expectedAction: "deleteLike", value: 1 as const, viewerLike: createViewerLike(1) },
    { expectedAction: "deleteLike", value: -1 as const, viewerLike: createViewerLike(-1) },
    { expectedAction: "updateLike", value: 1 as const, viewerLike: createViewerLike(-1) },
    { expectedAction: "updateLike", value: -1 as const, viewerLike: createViewerLike(1) },
  ])("$expectedAction on a $value vote over $viewerLike", async ({ expectedAction, value, viewerLike }) => {
    expect.hasAssertions();

    const post = createPost({ viewerLike });
    const like: LikeInPost = {
      createdAt: new Date(0),
      deletedAt: expectedAction === "deleteLike" ? new Date(0) : null,
      postId: post.id,
      updatedAt: new Date(0),
      userId,
      value,
      version: 1,
    };
    const answer = () => ({ like, postCounts: [{ commentCount: 0, id: post.id, likeCount: 0, version: 2 }] });
    const calls: unknown[] = [];
    trpcMsw.like.createLike.mutation(({ input }) => {
      calls.push(["createLike", input]);
      return answer();
    });
    trpcMsw.like.deleteLike.mutation(({ input }) => {
      calls.push(["deleteLike", input]);
      return answer();
    });
    trpcMsw.like.updateLike.mutation(({ input }) => {
      calls.push(["updateLike", input]);
      return answer();
    });
    trpcMsw.derived.readFields.query(() => []);
    const component = await mountSuspendedInHost(PostVoteButton, { props: { post, value } });
    await component.find("button").trigger("click");
    await waitForSynchronizedFunctions();

    expect(calls).toStrictEqual([
      [expectedAction, expectedAction === "deleteLike" ? post.id : { postId: post.id, value }],
    ]);
  });
});
