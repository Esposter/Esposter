import type { useRoomObject } from "#server/composables/realtime/useRoomObject";
import type { Context } from "#server/trpc/context";
import type { TRPCRouter } from "#server/trpc/routers/index";
import type { DecorateRouterRecord } from "@trpc/server/unstable-core-do-not-import";

import { roomObject } from "#server/composables/realtime/useRoomObject.test";
import { useUserObject } from "#server/composables/realtime/useUserObject";
import { userObject } from "#server/composables/realtime/useUserObject.test";
import { createMockAuthSession } from "#server/trpc/createMockAuthSession.test";
import { createMockContext } from "#server/trpc/createMockContext.test";
import { getMockSession } from "#server/trpc/getMockSession.test";
import { createCallerFactory } from "#server/trpc/index";
import { scheduledMessageJobRouter } from "#server/trpc/routers/message/scheduledMessageJob";
import { setupRoomSuite } from "#server/trpc/routers/setupRoomSuite.test";
import { encodePageCursor, ScheduledMessageJobType, usersToRoomsInMessage } from "@esposter/db-schema";
import { takeOne } from "@esposter/shared";
import { and, eq } from "drizzle-orm";
import { v7 } from "uuid";
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from "vitest";

// The room's and the person's objects are the shared fakes a test programs. The person's is a spy, since a test asserts
// Which person it was asked for
vi.mock(import("#server/composables/realtime/useRoomObject"), () => ({
  useRoomObject: () => roomObject as unknown as ReturnType<typeof useRoomObject>,
}));
vi.mock(import("#server/composables/realtime/useUserObject"), () => ({
  useUserObject: vi.fn<(userId: string) => ReturnType<typeof useUserObject>>(
    () => userObject as unknown as ReturnType<typeof useUserObject>,
  ),
}));

describe("scheduledMessageJobRouter", () => {
  const { getMockContext, getRoomId } = setupRoomSuite();
  let mockContext: Context;
  let scheduledMessageJobCaller: DecorateRouterRecord<TRPCRouter["message"]["scheduledMessageJob"]>;
  let roomId: string;
  const text = "text";
  const runAt = new Date(0);

  beforeAll(() => {
    mockContext = getMockContext();
    scheduledMessageJobCaller = createCallerFactory(scheduledMessageJobRouter)(mockContext);
  });

  beforeEach(() => {
    roomId = getRoomId();
    userObject.readReminders.mockResolvedValue([]);
    userObject.readScheduledMessages.mockResolvedValue([]);
  });

  // The person leaves the room, so its membership row is gone for them
  const leaveRoom = () =>
    mockContext.db
      .delete(usersToRoomsInMessage)
      .where(and(eq(usersToRoomsInMessage.roomId, roomId), eq(usersToRoomsInMessage.userId, getMockSession().user.id)));

  afterEach(() => {
    vi.clearAllMocks();
  });

  test("schedules a reminder in the person's own object", async () => {
    expect.hasAssertions();

    const reminder = await scheduledMessageJobCaller.scheduleReminder({ roomId, runAt, text });

    expect(vi.mocked(useUserObject)).toHaveBeenCalledExactlyOnceWith(getMockSession().user.id);
    expect(userObject.addReminder).toHaveBeenCalledExactlyOnceWith(reminder);
    expect(reminder).toStrictEqual({ id: reminder.id, roomId, runAt, text });
    expect(reminder.id).toBeTypeOf("string");
  });

  test("reads my scheduled jobs as reminders, joined to the room they were set in", async () => {
    expect.hasAssertions();

    const reminder = await scheduledMessageJobCaller.scheduleReminder({ roomId, runAt, text });
    userObject.readReminders.mockResolvedValue([{ ...reminder, deletedAt: null, version: 0 }]);
    const scheduledMessageJobs = await scheduledMessageJobCaller.readMyScheduledMessageJobs();

    const scheduledMessageJob = takeOne(scheduledMessageJobs.items);

    expect(scheduledMessageJob.room.id).toBe(roomId);
    expect(scheduledMessageJob).toStrictEqual({
      id: reminder.id,
      payload: { text, type: ScheduledMessageJobType.Reminder },
      room: scheduledMessageJob.room,
      roomId,
      runAt,
      version: 0,
    });
  });

  test("counts my reminders and scheduled messages together, in the person's object", async () => {
    expect.hasAssertions();

    userObject.countScheduledMessageJobs.mockResolvedValue(2);
    const scheduledMessageJobCount = await scheduledMessageJobCaller.readMyScheduledMessageJobsCount();

    expect(userObject.countScheduledMessageJobs).toHaveBeenCalledExactlyOnceWith();
    expect(scheduledMessageJobCount).toBe(2);
  });

  // The person's reminders and scheduled messages are one list, soonest first. Each kind is read from its own keyset,
  // And a Scheduled message's text is read from its room for the page alone
  test("merges my reminders and scheduled messages soonest first, reading the page's messages from their rooms", async () => {
    expect.hasAssertions();

    const scheduledMessageId = v7();
    const soonerRunAt = new Date(0);
    const laterRunAt = new Date(1);
    const reminder = { deletedAt: null, id: v7(), roomId, runAt: laterRunAt, text, version: 0 };
    userObject.readReminders.mockResolvedValue([reminder]);
    userObject.readScheduledMessages.mockResolvedValue([{ id: scheduledMessageId, roomId, runAt: soonerRunAt }]);
    roomObject.readScheduledMessages.mockResolvedValue([
      {
        deletedAt: null,
        id: scheduledMessageId,
        message: "",
        replyToId: null,
        runAt: soonerRunAt,
        userId: v7(),
        version: 0,
      },
    ]);
    const { items, nextCursor } = await scheduledMessageJobCaller.readMyScheduledMessageJobs({ limit: 1 });

    expect(roomObject.readScheduledMessages).toHaveBeenCalledExactlyOnceWith({
      ids: [scheduledMessageId],
      userId: getMockSession().user.id,
    });
    expect(items.map(({ id, payload }) => [id, payload.type])).toStrictEqual([
      [scheduledMessageId, ScheduledMessageJobType.ScheduledMessage],
    ]);
    expect(nextCursor).toBe(encodePageCursor({ isBackward: false, values: [0, scheduledMessageId] }));
  });

  // A scheduled message stays in its room after the person leaves it, and the room is not asked for it once they have
  test("leaves out a scheduled message in a room I have left, and asks that room for nothing", async () => {
    expect.hasAssertions();

    userObject.readScheduledMessages.mockResolvedValue([{ id: v7(), roomId, runAt }]);
    await leaveRoom();
    const { items } = await scheduledMessageJobCaller.readMyScheduledMessageJobs({ limit: 10 });

    expect(items).toStrictEqual([]);
    expect(roomObject.readScheduledMessages).not.toHaveBeenCalled();
  });

  // A reminder in a room the person has left is not listed: its room's name and image are its members' to see, and
  // Leaving Takes the reminder out of the person's object, so this is what a read finds if that removal missed
  test("does not list a reminder in a room I have left", async () => {
    expect.hasAssertions();

    userObject.readReminders.mockResolvedValue([{ deletedAt: null, id: v7(), roomId, runAt, text, version: 0 }]);
    await leaveRoom();
    const { items } = await scheduledMessageJobCaller.readMyScheduledMessageJobs({ limit: 10 });

    expect(items).toStrictEqual([]);
  });

  // The index names a scheduled message its room no longer holds only when its send or cancel missed the index, so the
  // Read removes the stale row and lists none of it
  test("prunes from my index a scheduled message its room no longer holds, and lists none of it", async () => {
    expect.hasAssertions();

    const id = v7();
    userObject.readScheduledMessages.mockResolvedValue([{ id, roomId, runAt }]);
    roomObject.readScheduledMessages.mockResolvedValue([]);
    const { items } = await scheduledMessageJobCaller.readMyScheduledMessageJobs({ limit: 10 });

    expect(items).toStrictEqual([]);
    expect(userObject.removeScheduledMessage).toHaveBeenCalledExactlyOnceWith(id);
  });

  // A cancel answers with the row it left as a tombstone, tagged by its kind, so the client confirms its entry at that
  // Version
  test("cancels a reminder in the person's own object without asking its room, and answers with its tombstone", async () => {
    expect.hasAssertions();

    const id = v7();
    const tombstone = { deletedAt: new Date(0), id, roomId, runAt, text: "", version: 1 };
    userObject.removeReminder.mockResolvedValue(tombstone);

    await expect(scheduledMessageJobCaller.cancelScheduledMessageJob({ id, roomId })).resolves.toStrictEqual({
      kind: ScheduledMessageJobType.Reminder,
      row: tombstone,
    });
    expect(userObject.removeReminder).toHaveBeenCalledExactlyOnceWith(id);
    expect(roomObject.deleteScheduledMessage).not.toHaveBeenCalled();
  });

  test("cancels a scheduled message in its room when no reminder has the id, and answers with its tombstone", async () => {
    expect.hasAssertions();

    const id = v7();
    const tombstone = {
      deletedAt: new Date(0),
      id,
      message: "",
      replyToId: null,
      runAt,
      userId: getMockSession().user.id,
      version: 1,
    };
    userObject.removeReminder.mockResolvedValue(undefined);
    roomObject.deleteScheduledMessage.mockResolvedValue(tombstone);

    await expect(scheduledMessageJobCaller.cancelScheduledMessageJob({ id, roomId })).resolves.toStrictEqual({
      kind: ScheduledMessageJobType.ScheduledMessage,
      row: tombstone,
    });
    expect(roomObject.deleteScheduledMessage).toHaveBeenCalledExactlyOnceWith(id, { userId: getMockSession().user.id });
  });

  test("fails to cancel what neither object holds", async () => {
    expect.hasAssertions();

    const id = v7();
    userObject.removeReminder.mockResolvedValue(undefined);
    roomObject.deleteScheduledMessage.mockResolvedValue(undefined);

    await expect(
      scheduledMessageJobCaller.cancelScheduledMessageJob({ id, roomId }),
    ).rejects.toThrowErrorMatchingInlineSnapshot(`[TRPCError: ScheduledMessageJob is not found for id: ${id}]`);
  });

  test("fails to schedule a reminder as non-member", async () => {
    expect.hasAssertions();

    const nonMemberAuthSession = await createMockAuthSession(mockContext.db);
    const nonMemberScheduledMessageJobCaller = createCallerFactory(scheduledMessageJobRouter)(
      await createMockContext(nonMemberAuthSession),
    );

    await expect(
      nonMemberScheduledMessageJobCaller.scheduleReminder({ roomId, runAt, text }),
    ).rejects.toThrowErrorMatchingInlineSnapshot(`[TRPCError: FORBIDDEN]`);
    expect(userObject.addReminder).not.toHaveBeenCalled();
  });
});
