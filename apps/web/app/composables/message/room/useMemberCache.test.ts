// @vitest-environment nuxt
import type { MemberCountByTopRole } from "#shared/models/db/room/MemberCountByTopRole";
import type { MemberInRoom } from "#shared/models/db/room/MemberInRoom";
import type { MemberRowInRoom } from "#shared/models/db/room/MemberRowInRoom";

import { flushCache } from "#src/composables/cache/indexedDb/flushCache.test";
import { goOffline } from "#src/composables/shared/goOffline.test";
import { goOnline } from "#src/composables/shared/goOnline.test";
import { MemberIndexedDbStoreConfiguration } from "#src/services/cache/indexedDb/configurations/MemberIndexedDbStoreConfiguration";
import { resetIndexedDb } from "#src/services/cache/indexedDb/openIndexedDb";
import { writeIndexedDb } from "#src/services/cache/indexedDb/writeIndexedDb";
import { createUser } from "#src/services/message/user/createUser.test";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { useMemberStore } from "#src/store/message/user/member";
import { setRouteId } from "#src/util/router/setRouteId.test";
import { takeOne } from "@esposter/shared";
import { mountSuspended } from "@nuxt/test-utils/runtime";
import { v7 } from "uuid";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

describe(useMemberCache, () => {
  const { trpcMsw } = setupMswTrpc();
  let memberCount: ComputedRef<number | undefined>;
  let memberCountsByTopRole: ComputedRef<MemberCountByTopRole[]>;
  let members: Ref<MemberInRoom[]>;
  let resetCursorPaginationData: () => void;
  let refreshMemberCounts: ReturnType<typeof useMemberStore>["refreshMemberCounts"];
  const partitionKey = v7();
  const secondPartitionKey = v7();
  const user = createUser();
  const member: MemberInRoom = { ...user, displayName: user.name };
  // The cached row is the membership the page held, at the version it was written at, beside the person it names
  const memberRow: MemberRowInRoom = {
    ...member,
    deletedAt: null,
    roomId: secondPartitionKey,
    userId: user.id,
    version: 0,
  };
  const mountCache = async (initialRouteId: string = partitionKey) => {
    await mountSuspended(
      defineComponent({
        render: () => h("div"),
        setup: () => {
          setRouteId(initialRouteId);
          const memberStore = useMemberStore();
          ({ memberCount, memberCountsByTopRole, members } = storeToRefs(memberStore));
          ({ refreshMemberCounts, resetCursorPaginationData } = memberStore);
          useMemberCache();

          onUnmounted(() => {
            resetCursorPaginationData();
          });
        },
      }),
    );
  };

  beforeEach(() => {
    goOffline();
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    await resetIndexedDb();
  });

  // The cache lifecycle itself belongs to usePaginationCache and is tested there for both variants. What only
  // This composable can get wrong is the wiring — the route id it takes as its partition key, and the store
  // Hook it hydrates through — so one end-to-end pass over both is all this suite owes
  test("populates store from cache when switching rooms offline", async () => {
    expect.hasAssertions();

    await writeIndexedDb(MemberIndexedDbStoreConfiguration, [memberRow], secondPartitionKey);
    await mountCache();
    // Both totals are server-computed, so the room left behind is the last thing that set them. Neither can be
    // Refetched offline, and the room being switched into must not inherit either
    trpcMsw.room.readMembersCount.query(() => 1);
    trpcMsw.room.readMemberCountsByTopRole.query(() => [{ count: 1, roleId: v7() }]);
    goOnline();
    await refreshMemberCounts([partitionKey]);

    expect(memberCount.value).toBe(1);

    goOffline();
    setRouteId(secondPartitionKey);
    await flushCache();

    expect(members.value).toHaveLength(1);
    expect(memberCount.value).toBeUndefined();
    expect(memberCountsByTopRole.value).toStrictEqual([]);
    expect(takeOne(members.value).id).toStrictEqual(user.id);
  });
});
