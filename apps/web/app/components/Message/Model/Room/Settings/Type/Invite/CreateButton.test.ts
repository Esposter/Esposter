// @vitest-environment nuxt
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import MessageModelRoomSettingsTypeInviteCreateButton from "#src/components/Message/Model/Room/Settings/Type/Invite/CreateButton.vue";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { useRoleStore } from "#src/store/message/room/role";
import { RoomPermission } from "@esposter/db-schema";
import { v7 } from "uuid";
import { describe, expect, test } from "vitest";

describe("messageModelRoomSettingsTypeInviteCreateButton", () => {
  const { trpcMsw } = setupMswTrpc();
  const roomId = v7();

  // The panel is open to ManageRoom, but the invite its create opens is minted under ManageInvites alone
  test.each([
    [RoomPermission.ManageRoom, false],
    [RoomPermission.ManageRoom | RoomPermission.ManageInvites, true],
  ])(
    "offers the create only to a reader holding ManageInvites, with permissions %s",
    async (permissions, isOffered) => {
      expect.hasAssertions();

      trpcMsw.role.readMyPermissions.query(() => [{ isRoomOwner: false, permissions, roomId, topRolePosition: 0 }]);
      const roleStore = useRoleStore();
      const { readMyPermissions } = roleStore;
      await readMyPermissions({ roomIds: [roomId] });
      const component = await mountSuspendedInHost(MessageModelRoomSettingsTypeInviteCreateButton, {
        props: { roomId },
      });

      expect(component.text()).toBe(isOffered ? "Create invite" : "");
    },
  );
});
