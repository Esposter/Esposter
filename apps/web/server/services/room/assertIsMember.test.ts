import { assertIsMember } from "#server/services/room/assertIsMember";
import { getMockSession } from "#server/trpc/getMockSession.test";
import { setupRoomSuite } from "#server/trpc/routers/setupRoomSuite.test";
import { v7 } from "uuid";
import { describe, expect, test } from "vitest";

describe(assertIsMember, () => {
  const { getMockContext, getRoomId } = setupRoomSuite();

  test("accepts a repeated room id", async () => {
    expect.hasAssertions();

    const roomId = getRoomId();

    await expect(
      assertIsMember({ db: getMockContext().db, user: getMockSession().user }, [roomId, roomId]),
    ).resolves.toBeUndefined();
  });

  test("rejects a room the caller is not in beside one they are", async () => {
    expect.hasAssertions();

    await expect(
      assertIsMember({ db: getMockContext().db, user: getMockSession().user }, [getRoomId(), v7()]),
    ).rejects.toThrowErrorMatchingInlineSnapshot(`[TRPCError: FORBIDDEN]`);
  });
});
