import type { ReadFollowedThreadsResult } from "#shared/models/message/thread/ReadFollowedThreadsResult";
import type { ThreadFollowInMessage } from "@esposter/db-schema";

import { useRoomObject } from "#server/composables/realtime/useRoomObject";
import { readThreadFollows } from "#server/services/message/thread/readThreadFollows";
import { upsertThreadUnfollow } from "#server/services/message/thread/upsertThreadUnfollow";
import { router } from "#server/trpc/index";
import { getMemberProcedure } from "#server/trpc/procedure/room/getMemberProcedure";
import { followThreadInputSchema } from "#shared/models/db/message/FollowThreadInput";
import { unfollowThreadInputSchema } from "#shared/models/db/message/UnfollowThreadInput";
import { createThreadFollow } from "@esposter/db";
import { MAX_FOLLOWED_THREADS, roomIdSchema } from "@esposter/db-schema";
import { takeOne } from "@esposter/shared";

// A thread's follow state, one table's procedures: a member's follow, unfollow and the read of every follow they hold
export const threadFollowRouter = router({
  // The bell is the member's own decision, so it clears any unfollow they recorded earlier. Its row comes back with its
  // Version
  followThread: getMemberProcedure(followThreadInputSchema, "roomId").mutation<ThreadFollowInMessage>(
    async ({ ctx, input: { roomId, threadRootId } }) =>
      takeOne(await createThreadFollow(ctx.db, { isSelfInitiated: true, roomId, threadRootId, userId: ctx.user.id })),
  ),
  // One read for both shapes the client needs: `follows` is the follow state, every row the member holds in the room,
  // With the Unfollowed ones kept as rows so a read cannot list a thread the member has since left. `threads` is the
  // Drawer's roots, for The live follows only, and drops deleted roots so the drawer never lists a dangling follow
  readFollowedThreads: getMemberProcedure(roomIdSchema, "roomId").query<ReadFollowedThreadsResult>(
    async ({ ctx, input: { roomId } }) => {
      const follows = await readThreadFollows(ctx.db, roomId, ctx.user.id);
      const threadRootIds = follows.filter(({ isUnfollowed }) => !isUnfollowed).map(({ threadRootId }) => threadRootId);
      if (threadRootIds.length === 0) return { follows, threads: [] };
      // The follows come back newest root first, so the object's roots do too. The drawer lists the newest of them
      const threads = await useRoomObject(roomId).readThreads(threadRootIds.slice(0, MAX_FOLLOWED_THREADS));
      return { follows, threads };
    },
  ),
  unfollowThread: getMemberProcedure(unfollowThreadInputSchema, "roomId").mutation<ThreadFollowInMessage>(
    async ({ ctx, input: { roomId, threadRootId } }) =>
      takeOne(await upsertThreadUnfollow(ctx.db, { roomId, threadRootId, userId: ctx.user.id })),
  ),
});
