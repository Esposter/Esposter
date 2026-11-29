import { getTopRolePositionByRoomId } from "#server/services/room/rbac/getTopRolePositionByRoomId";
import { getMockSession } from "#server/trpc/getMockSession.test";
import { setupRoomSuite } from "#server/trpc/routers/setupRoomSuite.test";
import { v7 } from "uuid";
import { describe, expect, test } from "vitest";

describe(getTopRolePositionByRoomId, () => {
  const { getMockContext, getRoleCaller, getRoomCaller, getRoomId } = setupRoomSuite();
  const name = "name";
  const position = 1;
  const updatedPosition = position + 1;

  test("returns positions across multiple roomsInMessage", async () => {
    expect.hasAssertions();

    const owner = getMockSession().user;
    const roleCaller = getRoleCaller();
    const roomId = getRoomId();
    const otherRoom = await getRoomCaller().createRoom({ name });
    const role = await roleCaller.createRole({ id: v7(), name, position, roomId });
    const otherRole = await roleCaller.createRole({ id: v7(), name, position: updatedPosition, roomId: otherRoom.id });
    await roleCaller.assignRole({ roleId: role.id, roomId, userId: owner.id });
    await roleCaller.assignRole({ roleId: otherRole.id, roomId: otherRoom.id, userId: owner.id });

    const roomIdTopPositionMap = await getTopRolePositionByRoomId(getMockContext().db, owner.id, [
      roomId,
      otherRoom.id,
    ]);

    expect(roomIdTopPositionMap.get(roomId)).toBe(position);
    expect(roomIdTopPositionMap.get(otherRoom.id)).toBe(updatedPosition);
  });
});
