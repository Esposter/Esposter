// @vitest-environment nuxt
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import MessageModelMemberList from "#src/components/Message/Model/Member/List.vue";
import { createRoom } from "#src/services/message/room/createRoom.test";
import { pushRooms } from "#src/services/message/room/pushRooms.test";
import { createUser } from "#src/services/message/user/createUser.test";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { setRouteId } from "#src/util/router/setRouteId.test";
import { flushPromises } from "@vue/test-utils";
import { describe, expect, test, vi } from "vitest";

describe("messageModelMemberList", () => {
  const { trpcMsw } = setupMswTrpc();
  const room = createRoom("");
  const firstMember = { ...createUser({ name: "first" }), displayName: "first" };
  const secondMember = { ...createUser({ name: "second" }), displayName: "second" };

  // A press on another member light-dismisses the open profile natively before its click moves the profile there, and
  // The browser reports that dismissal after the click: it is the first member's, so it must not close the second's
  test("keeps the profile of the member pressed next when the first member's dismissal is reported after the move", async () => {
    expect.hasAssertions();

    // The room's read returns each member's membership row beside the user
    const memberRows = [firstMember, secondMember].map((member) => ({
      ...member,
      deletedAt: null,
      roomId: room.id,
      userId: member.id,
      version: 0,
    }));
    trpcMsw.room.readMembers.query(() => ({ hasMore: false, items: memberRows, nextCursor: "" }));
    trpcMsw.room.readMembersCount.query(() => 2);
    trpcMsw.room.readMemberCountsByTopRole.query(() => []);
    trpcMsw.room.readMutualRooms.query(() => []);
    trpcMsw.user.readStatuses.query(() => []);
    trpcMsw.role.readMemberRoles.query(() => []);
    pushRooms({ ...room });
    const component = await mountSuspendedInHost(
      defineComponent({
        setup() {
          setRouteId(room.id);
          return () => h(MessageModelMemberList);
        },
      }),
      { attachTo: document.body },
    );
    await flushPromises();
    await component.get(`[data-member-id="${firstMember.id}"]`).trigger("click");
    await flushPromises();
    await component.get(`[data-member-id="${secondMember.id}"]`).trigger("click");
    await flushPromises();
    // The DOM test environment has no popover API, so the open panel is read through the call that shows it. The
    // Dismissal closed that panel, and the guard shows it again
    const panel = component.get<HTMLElement>('[role="dialog"]').element;
    const showPopover = vi.fn<HTMLElement["showPopover"]>();
    panel.showPopover = showPopover;
    panel.dispatchEvent(Object.assign(new Event("toggle"), { newState: "closed" }));
    await flushPromises();

    expect(showPopover).toHaveBeenCalledExactlyOnceWith();
    expect(component.get('[role="dialog"]').attributes("aria-label")).toBe(secondMember.displayName);
  });
});
