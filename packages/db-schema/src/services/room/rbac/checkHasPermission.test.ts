import { RoomPermission } from "#src/models/message/RoomPermission";
import { checkHasPermission } from "#src/services/room/rbac/checkHasPermission";
import { describe, expect, test } from "vitest";

describe(checkHasPermission, () => {
  const combinedPermissions = RoomPermission.ReadMessages | RoomPermission.SendMessages;

  test.each([
    {
      expected: true,
      isRoomOwner: true,
      permission: RoomPermission.ManageRoom,
      permissions: 0n,
      title: "owner always has permission regardless of permission bits",
    },
    {
      expected: true,
      isRoomOwner: false,
      permission: RoomPermission.ManageRoom,
      permissions: RoomPermission.Administrator,
      title: "administrator bit grants any permission",
    },
    {
      expected: true,
      isRoomOwner: false,
      permission: RoomPermission.ReadMessages,
      permissions: RoomPermission.ReadMessages,
      title: "exact single-bit match returns true",
    },
    {
      expected: false,
      isRoomOwner: false,
      permission: RoomPermission.ManageRoom,
      permissions: RoomPermission.ReadMessages,
      title: "missing single-bit returns false",
    },
    {
      expected: true,
      isRoomOwner: false,
      permission: combinedPermissions,
      permissions: combinedPermissions,
      title: "combined mask: all bits present returns true",
    },
    {
      expected: false,
      isRoomOwner: false,
      permission: combinedPermissions,
      permissions: RoomPermission.ReadMessages,
      title: "combined mask: partial bit match returns false",
    },
  ])("$title", ({ expected, isRoomOwner, permission, permissions }) => {
    expect.hasAssertions();

    expect(checkHasPermission(permissions, permission, isRoomOwner)).toBe(expected);
  });
});
