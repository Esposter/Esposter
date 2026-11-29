// @vitest-environment nuxt
import { useMemberActionItems } from "#src/composables/message/user/useMemberActionItems";
import { useSession } from "#src/services/auth/authClient.test";
import { createRoomRole } from "#src/services/message/member/createRoomRole.test";
import { serveMemberRoles } from "#src/services/message/member/serveMemberRoles.test";
import { createRoom } from "#src/services/message/room/createRoom.test";
import { pushRooms } from "#src/services/message/room/pushRooms.test";
import { createFriend } from "#src/services/message/user/createFriend.test";
import { createUser } from "#src/services/message/user/createUser.test";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { useRoleStore } from "#src/store/message/room/role";
import { useFriendStore } from "#src/store/message/user/friend";
import { RoomPermission } from "@esposter/db-schema";
import { v7 } from "uuid";
import { beforeEach, describe, expect, test, vi } from "vitest";

describe(useMemberActionItems, () => {
  const { trpcMsw } = setupMswTrpc();
  const roomId = v7();
  const userId = v7();
  const member = { ...createUser(), displayName: "" };
  const name = "name";
  const position = 1;
  const displayNameTitle = "Display name";

  // The actor's permissions are read the way the room reads them, so the item's gate is the one the room runs
  const setupActor = async (permissions: bigint) => {
    trpcMsw.role.readMyPermissions.query(() => [
      { isRoomOwner: false, permissions, roomId, topRolePosition: position + 1 },
    ]);
    const roleStore = useRoleStore();
    const { readMyPermissions } = roleStore;
    await readMyPermissions({ roomIds: [roomId] });
  };
  // The target's roles are read the way the member list reads them, so the item sees the roles the room holds
  const setupTargetRole = async (targetUserId: string) => {
    serveMemberRoles(trpcMsw, roomId, targetUserId, [createRoomRole({ position, roomId })]);
    await useReadMemberRoles()({ roomId, userIds: [targetUserId] });
  };

  beforeEach(() => {
    useSession.mockReturnValue(ref({ data: { user: { id: userId } } }));
  });

  // A direct message is only ever opened with a friend, so a friend's lead action is messaging them
  test("leads a friend with messaging them", async () => {
    expect.hasAssertions();

    trpcMsw.friend.readFriends.query(() => [createFriend(createUser({ id: userId }), member)]);
    const { $trpc } = useNuxtApp();
    const friendStore = useFriendStore();
    const { readFriends } = friendStore;
    await readFriends(() => $trpc.friend.readFriends.query());
    const { friendItem } = useMemberActionItems(member, "", vi.fn<() => void>());

    expect(friendItem.value?.title).toBe("Message");
  });

  test("leads anyone else with adding them", () => {
    expect.hasAssertions();

    const { friendItem } = useMemberActionItems(member, "", vi.fn<() => void>());

    expect(friendItem.value?.title).toBe("Add friend");
  });

  // Nothing a member does to another applies to themselves, so their own row offers only what is not an act on them
  test("offers the reader no friend or moderation action on themselves", () => {
    expect.hasAssertions();

    const { friendItem, moderationItems } = useMemberActionItems(
      { ...createUser({ id: userId }), displayName: "" },
      v7(),
      vi.fn<() => void>(),
    );

    expect(friendItem.value).toBeUndefined();
    expect(moderationItems.value).toStrictEqual([]);
  });

  test("offers a holder of the display names permission the action for a member they outrank", async () => {
    expect.hasAssertions();

    await setupActor(RoomPermission.ManageDisplayNames);
    await setupTargetRole(member.id);
    const { moderationItems } = useMemberActionItems(member, roomId, vi.fn<() => void>());

    expect(moderationItems.value.map(({ title }) => title)).toStrictEqual([displayNameTitle]);
  });

  test("hides the display name action from a member who holds no room permission", async () => {
    expect.hasAssertions();

    await setupActor(0n);
    await setupTargetRole(member.id);
    const { moderationItems } = useMemberActionItems(member, roomId, vi.fn<() => void>());

    expect(moderationItems.value.map(({ title }) => title)).toStrictEqual([]);
  });

  // The owner holds no role row, so a holder outranks them on position alone. Owner immunity is what hides the item
  // Here, and a client that checked position only would offer it
  test("hides the display name action from the room owner", async () => {
    expect.hasAssertions();

    const owner = { ...createUser(), displayName: "" };
    pushRooms({ ...createRoom(name), id: roomId, userId: owner.id });
    await setupActor(RoomPermission.ManageDisplayNames);
    const { moderationItems } = useMemberActionItems(owner, roomId, vi.fn<() => void>());

    expect(moderationItems.value.map(({ title }) => title)).toStrictEqual([]);
  });

  test("hides the display name action from the holder's own row", async () => {
    expect.hasAssertions();

    await setupActor(RoomPermission.ManageDisplayNames);
    await setupTargetRole(userId);
    const { moderationItems } = useMemberActionItems(
      { ...createUser({ id: userId }), displayName: "" },
      roomId,
      vi.fn<() => void>(),
    );

    expect(moderationItems.value.map(({ title }) => title)).toStrictEqual([]);
  });
});
