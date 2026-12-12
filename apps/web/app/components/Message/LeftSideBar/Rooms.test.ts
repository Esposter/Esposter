// @vitest-environment nuxt
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import MessageLeftSideBarRooms from "#src/components/Message/LeftSideBar/Rooms.vue";
import { useSession } from "#src/services/auth/authClient.test";
import { TEST_TRPC_ERROR } from "#src/services/trpc/constants.test";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { createEmptyPage } from "@esposter/db-schema";
import { flushPromises } from "@vue/test-utils";
import { v7 } from "uuid";
import { describe, expect, test } from "vitest";

describe("messageLeftSideBarRooms", () => {
  const { trpcMsw } = setupMswTrpc();
  const userId = v7();

  // A failed read draws its error and a retry, not the empty state's "No rooms yet"
  test("a failed read of the rooms says so rather than reading as empty", async () => {
    expect.hasAssertions();

    // The sidebar reads the session through `useFetch`, which the mock answers as a `{ data }` pair
    useSession.mockReturnValue({ data: ref({ user: { id: userId } }) });
    trpcMsw.room.readRooms.query(() => {
      throw TEST_TRPC_ERROR;
    });
    trpcMsw.room.category.readRoomCategories.query(() => []);
    const component = await mountSuspendedInHost(MessageLeftSideBarRooms, { attachTo: document.body });
    await flushPromises();

    expect(component.text()).toMatchInlineSnapshot(
      `"RoomsCreate categoryNew categoryCloseCreate roomSomething went wrongThe rooms could not be loaded.Try again"`,
    );
  });

  // A failed read of the categories is not a failed read of the rooms, and the rooms still list
  // The list says which read failed, so its headers are not taken for having none
  test("a failed read of the room categories says so while the rooms still read", async () => {
    expect.hasAssertions();

    useSession.mockReturnValue({ data: ref({ user: { id: userId } }) });
    trpcMsw.room.readRooms.query(() => createEmptyPage());
    trpcMsw.room.category.readRoomCategories.query(() => {
      throw TEST_TRPC_ERROR;
    });
    const component = await mountSuspendedInHost(MessageLeftSideBarRooms, { attachTo: document.body });
    await flushPromises();

    expect(component.text()).toMatchInlineSnapshot(
      `"RoomsCreate categoryNew categoryCloseCreate roomNo rooms yetCreate a room or join one with an invite link.Something went wrongThe room categories could not be loaded.Try again"`,
    );
  });
});
