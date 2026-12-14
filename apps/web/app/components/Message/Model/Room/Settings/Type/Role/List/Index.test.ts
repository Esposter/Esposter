// @vitest-environment nuxt
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import MessageModelRoomSettingsTypeRoleListIndex from "#src/components/Message/Model/Room/Settings/Type/Role/List/Index.vue";
import { createRoomRole } from "#src/services/message/room/createRoomRole.test";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { useRoleStore } from "#src/store/message/room/role";
import { RoomPermission } from "@esposter/db-schema";
import { v7 } from "uuid";
import { describe, expect, test } from "vitest";

describe("messageModelRoomSettingsTypeRoleListIndex", () => {
  const { trpcMsw } = setupMswTrpc();
  const roomId = v7();

  test("offers Delete only for a role the reader's top role outranks", async () => {
    expect.hasAssertions();

    trpcMsw.role.readMyPermissions.query(() => [
      { isRoomOwner: false, permissions: RoomPermission.ManageRoles, roomId, topRolePosition: 2 },
    ]);
    const roleStore = useRoleStore();
    const { readMyPermissions } = roleStore;
    await readMyPermissions({ roomIds: [roomId] });
    const component = await mountSuspendedInHost(MessageModelRoomSettingsTypeRoleListIndex, {
      props: {
        roles: [
          createRoomRole({ name: "Outranked", position: 1, roomId }),
          createRoomRole({ name: "Outranking", position: 5, roomId }),
        ],
        roomId,
      },
    });

    // A row is named by its title, so the rows that carry a Delete button are the ones it is offered on
    expect(
      component
        .findAll('[role="listitem"]')
        .filter((row) => row.find('[aria-label="Delete role"]').exists())
        .map((row) => row.get("[ui-item]").text()),
    ).toStrictEqual(["Outranked"]);
  });
});
