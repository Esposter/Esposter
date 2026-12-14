import type { Context } from "#server/trpc/context";

import { roomObjectCalls } from "#server/composables/realtime/roomObjectCalls.test";
import { executeAutomodAction } from "#server/services/message/moderation/executeAutomodAction";
import { getRoomMembershipWhere } from "#server/services/room/getRoomMembershipWhere";
import { createMockContext } from "#server/trpc/createMockContext.test";
import { getMockSession } from "#server/trpc/getMockSession.test";
import { computeWriteTopics, recordStatements } from "@esposter/db";
import {
  AdminActionType,
  getScopeTopic,
  getUserSocketTag,
  moderationLogsInMessage,
  roomsInMessage,
  usersToRoomsInMessage,
  WordFilterAction,
} from "@esposter/db-schema";
import { takeOne } from "@esposter/shared";
import { getTableName } from "drizzle-orm";
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from "vitest";

describe(executeAutomodAction, () => {
  let mockContext: Context;
  const name = "name";
  const timeoutDurationMs = 1;

  beforeAll(async () => {
    mockContext = await createMockContext();
  });

  // Pinned at the epoch, so a timeout one step past the automod's stays strictly longer than it
  beforeEach(() => {
    vi.useFakeTimers({ now: 0, toFake: ["Date"] });
  });

  afterEach(async () => {
    vi.useRealTimers();
    await mockContext.db.delete(roomsInMessage);
  });

  const setupMembership = async () => {
    const userId = getMockSession().user.id;
    const room = takeOne(await mockContext.db.insert(roomsInMessage).values({ name, userId }).returning());
    await mockContext.db.insert(usersToRoomsInMessage).values({ roomId: room.id, userId });
    return { roomId: room.id, userId };
  };

  const readTimeoutUntil = async (roomId: string, userId: string) => {
    const membership = takeOne(
      await mockContext.db.select().from(usersToRoomsInMessage).where(getRoomMembershipWhere(roomId, userId)),
    );
    return membership.timeoutUntil;
  };

  test("does not shorten a longer existing timeout", async () => {
    expect.hasAssertions();

    const { roomId, userId } = await setupMembership();
    const existingTimeoutUntil = new Date(timeoutDurationMs + 1);
    await mockContext.db
      .update(usersToRoomsInMessage)
      .set({ timeoutUntil: existingTimeoutUntil })
      .where(getRoomMembershipWhere(roomId, userId));
    await executeAutomodAction(mockContext.db, { action: WordFilterAction.Timeout, roomId, timeoutDurationMs, userId });

    await expect(readTimeoutUntil(roomId, userId)).resolves.toStrictEqual(existingTimeoutUntil);
  });

  test("sets a null existing timeout to the new value", async () => {
    expect.hasAssertions();

    const { roomId, userId } = await setupMembership();
    await executeAutomodAction(mockContext.db, { action: WordFilterAction.Timeout, roomId, timeoutDurationMs, userId });

    await expect(readTimeoutUntil(roomId, userId)).resolves.toStrictEqual(new Date(timeoutDurationMs));
  });

  test("extends an expired existing timeout to the new value", async () => {
    expect.hasAssertions();

    const { roomId, userId } = await setupMembership();
    await mockContext.db
      .update(usersToRoomsInMessage)
      .set({ timeoutUntil: new Date(0) })
      .where(getRoomMembershipWhere(roomId, userId));
    await executeAutomodAction(mockContext.db, { action: WordFilterAction.Timeout, roomId, timeoutDurationMs, userId });

    await expect(readTimeoutUntil(roomId, userId)).resolves.toStrictEqual(new Date(timeoutDurationMs));
  });

  // The action writes the room's moderation log, which the moderators' log reads. The write runs through the handle it
  // Is given, so the log it writes is named by its room, and that is the topic an open log watches
  test("names the moderation log it writes by its room, through the handle it runs through", async () => {
    expect.hasAssertions();

    const { roomId, userId } = await setupMembership();
    const recorded = recordStatements(mockContext.db);
    await executeAutomodAction(recorded.database, {
      action: WordFilterAction.Timeout,
      roomId,
      timeoutDurationMs,
      userId,
    });

    const writeTopics = (await computeWriteTopics(recorded.statements)).map(({ topic }) => topic);

    expect(writeTopics).toContain(getScopeTopic(getTableName(moderationLogsInMessage), "roomId", roomId));
  });

  // The member the automod acted on hears what was done to them in the room, sent to their own sockets alone. Every
  // Call the room object is sent is recorded, so the room's own calls are picked out by the room this test made
  test("tells the target's sockets what the action was", async () => {
    expect.hasAssertions();

    const { roomId, userId } = await setupMembership();
    await executeAutomodAction(mockContext.db, { action: WordFilterAction.Timeout, roomId, timeoutDurationMs, userId });

    expect(roomObjectCalls.filter((call) => call.roomId === roomId)).toStrictEqual([
      {
        args: [
          {
            data: { durationMs: timeoutDurationMs, roomId, targetUserId: userId, type: AdminActionType.TimeoutUser },
            type: "adminAction",
          },
          { tag: getUserSocketTag(userId) },
        ],
        method: "broadcastEvent",
        roomId,
      },
    ]);
  });
});
