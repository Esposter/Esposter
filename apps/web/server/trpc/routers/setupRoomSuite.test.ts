import type { Context } from "#server/trpc/context";
import type { TRPCRouter } from "#server/trpc/routers/index";
import type { DecorateRouterRecord } from "@trpc/server/unstable-core-do-not-import";

import { createMockContext } from "#server/trpc/createMockContext.test";
import { createCallerFactory } from "#server/trpc/index";
import { createRoomMember } from "#server/trpc/routers/createRoomMember.test";
import { roleRouter } from "#server/trpc/routers/role";
import { roomRouter } from "#server/trpc/routers/room/index";
import { roomsInMessage } from "@esposter/db-schema";
import { v7 } from "uuid";
import { afterEach, assert, beforeAll, beforeEach, describe } from "vitest";

// Room-suite fixture: owns the mock context, room/role callers, a fresh room per test, and the
// Standard cleanup. Suite-specific hooks compose — before-hooks run after these, after-hooks before.
export const setupRoomSuite = () => {
  let mockContext: Context;
  let roleCaller: DecorateRouterRecord<TRPCRouter["role"]>;
  let roomCaller: DecorateRouterRecord<TRPCRouter["room"]>;
  let roomId: string;
  const name = "name";

  beforeAll(async () => {
    mockContext = await createMockContext();
    roleCaller = createCallerFactory(roleRouter)(mockContext);
    roomCaller = createCallerFactory(roomRouter)(mockContext);
  });

  beforeEach(async () => {
    const room = await roomCaller.createRoom({ name });
    roomId = room.id;
  });

  // Deleting the room cascades to its moderation log and notes, so the rows a test wrote die with it
  afterEach(async () => {
    await mockContext.db.delete(roomsInMessage);
  });

  const createMember = () => createRoomMember(mockContext, roomId);

  // The role is created by the room rather than the test, so it has to be found before anything can be said
  // About it — whether that is granting it a permission or asserting what may not be done to it
  const getEveryoneRole = async () => {
    const roles = await roleCaller.readRoles({ roomIds: [roomId] });
    const everyoneRole = roles.find(({ isEveryone }) => isEveryone);
    assert.exists(everyoneRole);
    return everyoneRole;
  };

  // Every member holds @everyone, so this is how a suite gives one to everybody at once
  const updateEveryoneRole = async (permissions: bigint) =>
    roleCaller.updateRole({ id: (await getEveryoneRole()).id, permissions, roomId });

  const setupMemberWithRole = async (permissions: bigint, position: number) => {
    const member = await createMember();
    const role = await roleCaller.createRole({ id: v7(), name, permissions, position, roomId });
    await roleCaller.assignRole({ roleId: role.id, roomId, userId: member.id });
    return { member, role };
  };

  return {
    createMember,
    getEveryoneRole,
    getMockContext: () => mockContext,
    getRoleCaller: () => roleCaller,
    getRoomCaller: () => roomCaller,
    getRoomId: () => roomId,
    setupMemberWithRole,
    updateEveryoneRole,
  };
};

describe.todo("setupRoomSuite");
