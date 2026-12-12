// @vitest-environment nuxt
import type { InviteInMessageWithCreator } from "@esposter/db-schema";

import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import MessageModelRoomInviteEditButton from "#src/components/Message/Model/Room/Invite/EditButton.vue";
import MessageModelRoomInviteRow from "#src/components/Message/Model/Room/Invite/Row.vue";
import { createUser } from "#src/services/message/user/createUser.test";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { useRoleStore } from "#src/store/message/room/role";
import { RoomPermission } from "@esposter/db-schema";
import { SECRET_TOKEN_LENGTH } from "@esposter/shared";
import { v7 } from "uuid";
import { describe, expect, test } from "vitest";

describe("messageModelRoomInviteRow", () => {
  const { trpcMsw } = setupMswTrpc();
  const roomId = v7();
  const user = createUser();
  const invite: InviteInMessageWithCreator = {
    createdAt: new Date(0),
    deletedAt: null,
    expiresAt: null,
    id: "a".repeat(SECRET_TOKEN_LENGTH),
    maxUses: 0,
    roomId,
    updatedAt: new Date(0),
    user,
    userId: user.id,
    uses: 0,
    version: 0,
  };

  // Editing regenerates the reader's own link, which is minted under ManageInvites.
  // So the Edit is offered to the creator only while the reader holds it.
  test.each([
    [RoomPermission.ManageRoom, false],
    [RoomPermission.ManageRoom | RoomPermission.ManageInvites, true],
  ])(
    "offers the edit to the creator only while holding ManageInvites, with permissions %s",
    async (permissions, isOffered) => {
      expect.hasAssertions();

      trpcMsw.role.readMyPermissions.query(() => [{ isRoomOwner: false, permissions, roomId, topRolePosition: 0 }]);
      const roleStore = useRoleStore();
      const { readMyPermissions } = roleStore;
      await readMyPermissions({ roomIds: [roomId] });
      const component = await mountSuspendedInHost(MessageModelRoomInviteRow, {
        props: { invite, isCreator: true, roomId },
      });

      expect(component.findComponent(MessageModelRoomInviteEditButton).exists()).toBe(isOffered);
    },
  );
});
