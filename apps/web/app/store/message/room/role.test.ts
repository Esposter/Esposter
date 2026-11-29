// @vitest-environment nuxt
import { useReadMemberRoles } from "#src/composables/message/room/useReadMemberRoles";
import { serveMemberRoles } from "#src/services/message/member/serveMemberRoles.test";
import { createRoomRole } from "#src/services/message/room/createRoomRole.test";
import { createUser } from "#src/services/message/user/createUser.test";
import { appendRowVersions } from "#src/services/trpc/appendRowVersions.test";
import { TEST_TRPC_ERROR } from "#src/services/trpc/constants.test";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { useRoleStore } from "#src/store/message/room/role";
import { useUserStore } from "#src/store/message/user/index";
import { usersToRoomRolesInMessage } from "@esposter/db-schema";
import { flushPromises } from "@vue/test-utils";
import { getTableName } from "drizzle-orm";
import { v7 } from "uuid";
import { describe, expect, test } from "vitest";

// The server's answer to a deletion or a revocation is the row it tombstoned, at the version the removal left it
const removed = <TRow extends { deletedAt: Date | null; version: number }>(row: TRow): TRow => ({
  ...row,
  deletedAt: new Date(0),
  version: row.version + 1,
});

describe(useRoleStore, () => {
  const roomId = v7();
  const { trpcMsw } = setupMswTrpc();
  const firstRole = createRoomRole({ name: "name", position: 1, roomId });
  const secondRole = createRoomRole({ name: "name", position: 2, roomId });

  // Every role is its own target, so a settings panel's writes overlap and a rejected edit leaves only its own role as
  // It was
  test("keeps the role whose edit was rejected as the server holds it", async () => {
    expect.hasAssertions();

    trpcMsw.role.updateRole.mutation(() => {
      throw TEST_TRPC_ERROR;
    });
    trpcMsw.role.deleteRole.mutation(() => removed(secondRole));
    const roleStore = useRoleStore();
    const { arriveRoomRoles, deleteRole, getRoles, updateRole } = roleStore;
    arriveRoomRoles([firstRole, secondRole]);
    updateRole({ id: firstRole.id, name: "renamed", roomId });
    deleteRole({ id: secondRole.id, roomId });
    await flushPromises();

    expect(getRoles(roomId)).toStrictEqual([firstRole]);
  });

  // A deletion that is rejected leaves its role listed, where the server still holds it
  test("keeps only the role whose deletion was rejected", async () => {
    expect.hasAssertions();

    trpcMsw.role.deleteRole.mutation(({ input: { id } }) => {
      if (id === firstRole.id) throw TEST_TRPC_ERROR;

      return removed(secondRole);
    });
    const roleStore = useRoleStore();
    const { arriveRoomRoles, deleteRole, getRoles } = roleStore;
    arriveRoomRoles([firstRole, secondRole]);
    deleteRole({ id: firstRole.id, roomId });
    deleteRole({ id: secondRole.id, roomId });
    await flushPromises();

    expect(getRoles(roomId)).toStrictEqual([firstRole]);
  });

  // An edit and a deletion of one role share its target, and both are rejected, so the role is listed as the server
  // Holds it
  test("keeps a role listed when a rejected edit and a rejected deletion both wrote to it", async () => {
    expect.hasAssertions();

    trpcMsw.role.updateRole.mutation(() => {
      throw TEST_TRPC_ERROR;
    });
    trpcMsw.role.deleteRole.mutation(() => {
      throw TEST_TRPC_ERROR;
    });
    const roleStore = useRoleStore();
    const { arriveRoomRoles, deleteRole, getRoles, updateRole } = roleStore;
    arriveRoomRoles([firstRole, secondRole]);
    updateRole({ id: firstRole.id, name: "renamed", roomId });
    deleteRole({ id: firstRole.id, roomId });
    await flushPromises();

    expect(getRoles(roomId)).toStrictEqual([secondRole, firstRole]);
  });

  // A member's roles are written through per-role targets, so an assignment and a revocation for the same member run
  // Side by side, and each one's rejection leaves only the role it wrote to as the server holds it
  test("keeps the member's role whose revocation was rejected, and drops the one revoked", async () => {
    expect.hasAssertions();

    const userId = v7();
    trpcMsw.role.revokeRole.mutation(({ ctx, input: { roleId }, path }) => {
      if (roleId === firstRole.id) throw TEST_TRPC_ERROR;

      appendRowVersions(ctx.responseHeaders, path, [
        { key: { roleId, roomId, userId }, table: getTableName(usersToRoomRolesInMessage), version: 1 },
      ]);
      return [
        { createdAt: new Date(0), deletedAt: new Date(0), roleId, roomId, updatedAt: new Date(0), userId, version: 1 },
      ];
    });
    const roleStore = useRoleStore();
    const { getMemberRoles, revokeRole } = roleStore;
    serveMemberRoles(trpcMsw, roomId, userId, [firstRole, secondRole]);
    await useReadMemberRoles()({ roomId, userIds: [userId] });
    revokeRole({ roleId: firstRole.id, roomId, userId });
    revokeRole({ roleId: secondRole.id, roomId, userId });
    await flushPromises();

    expect(getMemberRoles(roomId, userId)).toStrictEqual([firstRole]);
  });

  // The same pair on one member's role: an assignment that is rejected and a revocation of that role that is rejected
  // Must leave the member without it, the state the server kept, whichever of the two unwinds first
  test("keeps a member without a role that a rejected assignment and a rejected revocation both wrote to", async () => {
    expect.hasAssertions();

    const userId = v7();
    trpcMsw.role.assignRole.mutation(() => {
      throw TEST_TRPC_ERROR;
    });
    trpcMsw.role.revokeRole.mutation(() => {
      throw TEST_TRPC_ERROR;
    });
    const roleStore = useRoleStore();
    const { arriveRoomRoles, assignRole, getMemberRoles, revokeRole } = roleStore;
    arriveRoomRoles([firstRole, secondRole]);
    assignRole({ roleId: firstRole.id, roomId, userId });
    revokeRole({ roleId: firstRole.id, roomId, userId });
    await flushPromises();

    expect(getMemberRoles(roomId, userId)).toStrictEqual([]);
  });

  // A read answered before a revocation still holds the member's role. The revocation's answer lands first at a higher
  // Version, so the read's older copy is discarded and the revoked role stays off the member
  test("a read answered before a revocation does not bring the revoked role back", async () => {
    expect.hasAssertions();

    const userId = v7();
    const memberRole = (isRevoked: boolean) => ({
      createdAt: new Date(0),
      deletedAt: isRevoked ? new Date(0) : null,
      role: firstRole,
      roleId: firstRole.id,
      roomId,
      updatedAt: new Date(0),
      userId,
      version: isRevoked ? 1 : 0,
    });
    const { promise: readAnswered, resolve: releaseRead } = Promise.withResolvers<void>();
    trpcMsw.role.readMemberRoles.query(async () => {
      await readAnswered;
      return [memberRole(false)];
    });
    trpcMsw.role.revokeRole.mutation(({ ctx, path }) => {
      appendRowVersions(ctx.responseHeaders, path, [
        { key: { roleId: firstRole.id, roomId, userId }, table: getTableName(usersToRoomRolesInMessage), version: 1 },
      ]);
      return [memberRole(true)];
    });
    const roleStore = useRoleStore();
    const { getMemberRoles, revokeRole } = roleStore;
    const read = useReadMemberRoles()({ roomId, userIds: [userId] });
    revokeRole({ roleId: firstRole.id, roomId, userId });
    await flushPromises();
    releaseRead();
    await read;

    expect(getMemberRoles(roomId, userId)).toStrictEqual([]);
  });

  // Two rooms' roles read together both land: a read keyed by the table would let the second room's read supersede the
  // First
  test("a read of two rooms' roles lands the roles of both", async () => {
    expect.hasAssertions();

    const otherRoomId = v7();
    const otherRole = createRoomRole({ name: "name", position: 1, roomId: otherRoomId });
    trpcMsw.role.readRoles.query(({ input }) => (input.roomIds[0] === roomId ? [firstRole] : [otherRole]));
    const roleStore = useRoleStore();
    const { getRoles, readRoles } = roleStore;
    await readRoles({ roomIds: [roomId, otherRoomId] });

    expect(getRoles(roomId)).toStrictEqual([firstRole]);
    expect(getRoles(otherRoomId)).toStrictEqual([otherRole]);
  });

  // Two members' roles read on one surface, issued together, both mark their members read: a read keyed by the table
  // Would let the second read supersede the first
  test("a read of one member's roles does not supersede a read of another member's", async () => {
    expect.hasAssertions();

    const firstUserId = v7();
    const secondUserId = v7();
    const { promise: answered, resolve: releaseAnswers } = Promise.withResolvers<void>();
    trpcMsw.role.readMemberRoles.query(async ({ input }) => {
      await answered;
      return input.userIds.map((userId) => ({
        createdAt: new Date(0),
        deletedAt: null,
        role: firstRole,
        roleId: firstRole.id,
        roomId,
        updatedAt: new Date(0),
        userId,
        version: 0,
      }));
    });
    const roleStore = useRoleStore();
    const { checkIsMemberRolesRead } = roleStore;
    const readMemberRoles = useReadMemberRoles();
    const firstRead = readMemberRoles({ roomId, userIds: [firstUserId] });
    const secondRead = readMemberRoles({ roomId, userIds: [secondUserId] });
    releaseAnswers();
    await Promise.all([firstRead, secondRead]);

    expect(checkIsMemberRolesRead(roomId, firstUserId)).toBe(true);
    expect(checkIsMemberRolesRead(roomId, secondUserId)).toBe(true);
  });

  // An override names the members it changes, and the read takes their rows alongside it. A user who has left the room
  // Is read with their row but is not one of its members, so the read must not make them one
  test("does not make a user who has left the room one of its members", async () => {
    expect.hasAssertions();

    const leftUser = createUser();
    trpcMsw.role.readMemberPermissionOverrides.query(() => [
      {
        allow: 0n,
        createdAt: new Date(0),
        deletedAt: null,
        deny: 0n,
        roomId,
        updatedAt: new Date(0),
        userId: leftUser.id,
        version: 0,
      },
    ]);
    trpcMsw.room.readUsersByIds.query(() => [{ ...leftUser, displayName: leftUser.name, isMember: false }]);
    const roleStore = useRoleStore();
    const { readMemberPermissionOverrides } = roleStore;
    const userStore = useUserStore();
    const { getRoomMemberMap } = userStore;
    await readMemberPermissionOverrides({ roomId });
    await flushPromises();

    expect(getRoomMemberMap(roomId)?.get(leftUser.id)).toBeUndefined();
  });
});
