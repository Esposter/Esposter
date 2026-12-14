// @vitest-environment nuxt
import { flushCache } from "#src/composables/cache/indexedDb/flushCache.test";
import { goOffline } from "#src/composables/shared/goOffline.test";
import { RoomIndexedDbStoreConfiguration } from "#src/services/cache/indexedDb/configurations/RoomIndexedDbStoreConfiguration";
import { UserToRoomIndexedDbStoreConfiguration } from "#src/services/cache/indexedDb/configurations/UserToRoomIndexedDbStoreConfiguration";
import { resetIndexedDb } from "#src/services/cache/indexedDb/openIndexedDb";
import { writeIndexedDb } from "#src/services/cache/indexedDb/writeIndexedDb";
import { createRoom } from "#src/services/message/room/createRoom.test";
import { createUserToRoom } from "#src/services/message/room/createUserToRoom.test";
import { useRoomStore } from "#src/store/message/room/index";
import { mockReaderSession } from "#src/store/message/room/mockReaderSession.test";
import { mountSuspended } from "@nuxt/test-utils/runtime";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

describe(useRoomCache, () => {
  const room = createRoom("");

  beforeEach(() => {
    goOffline();
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    await resetIndexedDb();
  });

  // The room list shows a room only while its membership is held, so an offline reload restores the memberships beside
  // The rooms, each at its version, or the list shows none of them. Both caches are seeded as an online session leaves
  // Them
  test("an offline reload shows the rooms its cache restored, with their memberships", async () => {
    expect.hasAssertions();

    const session = mockReaderSession();
    const userToRoom = createUserToRoom({ roomId: room.id, userId: session.user.id });
    await writeIndexedDb(RoomIndexedDbStoreConfiguration, [room], session.user.id);
    await writeIndexedDb(UserToRoomIndexedDbStoreConfiguration, [userToRoom], session.user.id);
    await mountSuspended(
      defineComponent({
        render: () => h("div"),
        setup: () => {
          useRoomCache();
        },
      }),
    );
    await flushCache();
    const roomStore = useRoomStore();
    const { rooms } = storeToRefs(roomStore);

    expect(rooms.value.map(({ id }) => id)).toStrictEqual([room.id]);
  });
});
