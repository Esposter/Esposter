// @vitest-environment nuxt
import type { UpdateUserToRoomInput } from "#shared/models/db/userToRoom/UpdateUserToRoomInput";
import type { VueWrapper } from "@vue/test-utils";

import { getMockSession } from "#server/trpc/getMockSession.test";
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import MessageContentHeaderOverflowMenu from "#src/components/Message/Content/Header/OverflowMenu.vue";
import { RightDrawer } from "#src/models/message/RightDrawer";
import { setupSession } from "#src/services/auth/setupSession.test";
import { NotificationTypeLabelMap } from "#src/services/message/NotificationTypeLabelMap";
import { RightDrawerToggleMap } from "#src/services/message/RightDrawerToggleMap";
import { createUserToRoom } from "#src/services/message/room/createUserToRoom.test";
import { findButton } from "#src/services/shared/findButton.test";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { useUserToRoomStore } from "#src/store/message/room/userToRoom";
import { setRouteId } from "#src/util/router/setRouteId.test";
import { NotificationType, NotificationTypes } from "@esposter/db-schema";
import { flushPromises } from "@vue/test-utils";
import { v7 } from "uuid";
import { describe, expect, test, vi } from "vitest";

// The header's overflow mark opens the menu by its label, the way a keyboard does, and the items it draws are read
// Once it is open
const openMenu = async (component: Pick<VueWrapper, "get">) => {
  await component.get('[aria-label="Room actions"]').trigger("keydown", { key: "ArrowDown" });
  await flushPromises();
};

describe("messageContentHeaderOverflowMenu", () => {
  const { trpcMsw } = setupMswTrpc();
  setupSession(getMockSession().user.id);

  test("from sm up, the menu leaves the call and the toggles to the header", async () => {
    expect.hasAssertions();

    const component = await mountSuspendedInHost(MessageContentHeaderOverflowMenu, {
      props: { isToolsInHeader: true },
    });
    await openMenu(component);

    expect(component.findAll('[role^="menuitem"]').map((item) => item.text())).toStrictEqual([
      "Pinned Messages",
      ...NotificationTypes.map((type) => NotificationTypeLabelMap[type]),
    ]);
  });

  test("a phone's menu carries the header's toggles as rows", async () => {
    expect.hasAssertions();

    const component = await mountSuspendedInHost(MessageContentHeaderOverflowMenu, {
      props: { isToolsInHeader: false },
    });
    await openMenu(component);

    // A divider stands before every group's first row but the menu's first
    expect(
      component
        .findAll('[role^="menuitem"]')
        .map((item) => ({
          checked: item.attributes("aria-checked"),
          isGroupStart: item.element.previousElementSibling?.getAttribute("role") === "separator",
          title: item.text(),
        })),
    ).toStrictEqual([
      { checked: undefined, isGroupStart: false, title: "Start Call" },
      { checked: "false", isGroupStart: false, title: RightDrawerToggleMap[RightDrawer.Threads].title },
      { checked: "false", isGroupStart: false, title: RightDrawerToggleMap[RightDrawer.Search].title },
      { checked: "false", isGroupStart: false, title: RightDrawerToggleMap[RightDrawer.Member].title },
      { checked: undefined, isGroupStart: true, title: "Pinned Messages" },
      ...NotificationTypes.map((type, index) => ({
        // The level the reader has, which is Direct Message until their room membership has arrived
        checked: String(type === NotificationType.DirectMessage),
        isGroupStart: index === 0,
        title: NotificationTypeLabelMap[type],
      })),
    ]);
  });

  // The viewer's row is one row, so a notification change waits behind a write to the same row that has not answered
  test("a notification change waits behind a viewer-row write not yet answered for its room", async () => {
    expect.hasAssertions();

    const roomId = v7();
    const userId = getMockSession().user.id;
    const userToRoom = createUserToRoom({ roomId, userId });
    const userToRoomStore = useUserToRoomStore();
    const { arriveUserToRooms, updateUserToRoom } = userToRoomStore;
    arriveUserToRooms([userToRoom]);
    const receivedUpdate = vi.fn<(input: UpdateUserToRoomInput) => void>();
    const { promise: queued, resolve: releaseQueued } = Promise.withResolvers<void>();
    trpcMsw.userToRoom.updateUserToRoom.mutation(async ({ input }) => {
      receivedUpdate(input);
      if (input.displayName !== undefined) await queued;

      return { ...userToRoom, notificationType: input.notificationType ?? userToRoom.notificationType, version: 1 };
    });
    updateUserToRoom({ displayName: "a", roomId });
    const component = await mountSuspendedInHost(MessageContentHeaderOverflowMenu, {
      props: { isToolsInHeader: true },
    });
    // Set after mounting, which resets the route the room is read from
    setRouteId(roomId);
    await openMenu(component);
    findButton(component, NotificationTypeLabelMap[NotificationType.Never]).click();
    await flushPromises();

    expect(receivedUpdate).toHaveBeenCalledExactlyOnceWith({ displayName: "a", roomId });

    releaseQueued();
    await flushPromises();

    expect(receivedUpdate).toHaveBeenLastCalledWith({ notificationType: NotificationType.Never, roomId });
  });
});
