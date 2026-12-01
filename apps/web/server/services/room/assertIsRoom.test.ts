import { assertIsRoom } from "#server/services/room/assertIsRoom";
import { setupRoomSuite } from "#server/trpc/routers/setupRoomSuite.test";
import { DatabaseEntityType, roomsInMessage } from "@esposter/db-schema";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { eq } from "drizzle-orm";
import { describe, expect, test } from "vitest";

describe(assertIsRoom, () => {
  const { getMockContext, getRoomId } = setupRoomSuite();

  test("refuses a deleted room the way it refuses a missing one", async () => {
    expect.hasAssertions();

    const { db } = getMockContext();
    const roomId = getRoomId();
    await db
      .update(roomsInMessage)
      .set({ deletedAt: new Date(0) })
      .where(eq(roomsInMessage.id, roomId));

    await expect(assertIsRoom(db, roomId)).rejects.toThrowErrorMatchingInlineSnapshot(
      `[TRPCError: ${new InvalidOperationError(Operation.Read, DatabaseEntityType.Room, roomId).message}]`,
    );
  });
});
