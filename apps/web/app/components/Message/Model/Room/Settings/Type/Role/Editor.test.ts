// @vitest-environment nuxt
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import MessageModelRoomSettingsTypeRoleEditor from "#src/components/Message/Model/Room/Settings/Type/Role/Editor.vue";
import MessageModelRoomSettingsTypeRolePermissionList from "#src/components/Message/Model/Room/Settings/Type/Role/Permission/List.vue";
import { createRoomRole } from "#src/services/message/room/createRoomRole.test";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { useRoleStore } from "#src/store/message/room/role";
import { RoomPermission } from "@esposter/db-schema";
import { flushPromises } from "@vue/test-utils";
import { describe, expect, test } from "vitest";

describe("messageModelRoomSettingsTypeRoleEditor", () => {
  const { trpcMsw } = setupMswTrpc();
  const role = createRoomRole({ permissions: RoomPermission.ReadMessages, position: 1 });

  // Another moderator's change to the role reaches an editor the reader has not touched: the switches show the stored
  // Permissions, and no save bar offers to write back the copy the editor was opened on
  test("shows a permission change another client made to a role the reader has not edited", async () => {
    expect.hasAssertions();

    // The editor is mounted under a parent that owns its role, since a host's props cannot be changed after mounting
    const mountedRole = ref(role);
    const component = await mountSuspendedInHost(
      defineComponent({
        render: () => h(MessageModelRoomSettingsTypeRoleEditor, { role: mountedRole.value, roomId: role.roomId }),
      }),
    );
    const permissions = RoomPermission.ReadMessages | RoomPermission.SendMessages;
    mountedRole.value = { ...role, permissions };
    await flushPromises();

    expect(component.findComponent(MessageModelRoomSettingsTypeRolePermissionList).props("modelValue")).toBe(
      permissions,
    );
    expect(component.find('[role="status"]').exists()).toBe(false);
  });

  test.each([
    ["holds every switch of a role the reader's top role does not outrank", role.position, true],
    ["leaves the switches to their own holds for a role the reader's top role outranks", role.position + 1, undefined],
  ])("%s", async (_title, topRolePosition, isDisabled) => {
    expect.hasAssertions();

    trpcMsw.role.readMyPermissions.query(() => [
      { isRoomOwner: false, permissions: 0n, roomId: role.roomId, topRolePosition },
    ]);
    const roleStore = useRoleStore();
    const { readMyPermissions } = roleStore;
    await readMyPermissions({ roomIds: [role.roomId] });
    const component = await mountSuspendedInHost(MessageModelRoomSettingsTypeRoleEditor, {
      props: { role, roomId: role.roomId },
    });

    expect(component.findComponent(MessageModelRoomSettingsTypeRolePermissionList).props("isDisabled")).toBe(
      isDisabled,
    );
  });
});
