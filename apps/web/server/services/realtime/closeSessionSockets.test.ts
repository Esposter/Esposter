import type { useCallObject } from "#server/composables/realtime/useCallObject";
import type { useRoomObject } from "#server/composables/realtime/useRoomObject";
import type { useUserObject } from "#server/composables/realtime/useUserObject";
import type { CallObjectRpc, RoomObjectRpc, UserObjectRpc } from "@esposter/db-schema";

import { closeSessionSockets } from "#server/services/realtime/closeSessionSockets";
import { setupMockDatabase } from "#server/services/realtime/setupMockDatabase.test";
import { roomsInMessage, usersInAuth, usersToRoomsInMessage } from "@esposter/db-schema";
import { noop, takeOne } from "@esposter/shared";
import { v7 } from "uuid";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

// Each object a revoked session reaches is faked, so a test reads which of them were asked to close the session
const { callObject, roomObject, userObject } = vi.hoisted(() => ({
  callObject: { closeSession: vi.fn<CallObjectRpc["closeSession"]>() },
  roomObject: { closeSession: vi.fn<RoomObjectRpc["closeSession"]>() },
  userObject: {
    closeSession: vi.fn<UserObjectRpc["closeSession"]>(),
    readJoinedCallIds: vi.fn<UserObjectRpc["readJoinedCallIds"]>(),
  },
}));
vi.mock(import("#server/composables/realtime/useCallObject"), () => ({
  useCallObject: () => callObject as unknown as ReturnType<typeof useCallObject>,
}));
vi.mock(import("#server/composables/realtime/useRoomObject"), () => ({
  useRoomObject: () => roomObject as unknown as ReturnType<typeof useRoomObject>,
}));
vi.mock(import("#server/composables/realtime/useUserObject"), () => ({
  useUserObject: () => userObject as unknown as ReturnType<typeof useUserObject>,
}));

describe(closeSessionSockets, () => {
  const name = "name";
  const sessionId = v7();
  const ownerId = v7();
  const userId = v7();
  const { getMockDatabase } = setupMockDatabase();

  beforeEach(() => {
    userObject.readJoinedCallIds.mockResolvedValue([]);
    userObject.closeSession.mockResolvedValue(undefined);
    roomObject.closeSession.mockResolvedValue(undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  test("a failed read of the person's joined calls still closes the session on their object and on each room they are in", async () => {
    expect.hasAssertions();

    const { db } = getMockDatabase();
    await db.insert(usersInAuth).values([
      { email: "email", emailVerified: false, id: ownerId, name },
      { email: " ", emailVerified: false, id: userId, name },
    ]);
    const room = takeOne(await db.insert(roomsInMessage).values({ name, userId: ownerId }).returning());
    await db.insert(usersToRoomsInMessage).values({ roomId: room.id, userId });
    const readError = new Error(" ");
    userObject.readJoinedCallIds.mockRejectedValueOnce(readError);
    const consoleError = vi.spyOn(console, "error").mockImplementation(noop);

    await closeSessionSockets(db, userId, sessionId);

    expect(userObject.closeSession).toHaveBeenCalledExactlyOnceWith(sessionId);
    expect(roomObject.closeSession).toHaveBeenCalledExactlyOnceWith(sessionId);
    expect(consoleError).toHaveBeenCalledExactlyOnceWith("Joined calls failed to read for a revoked session", {
      error: readError,
      sessionId,
      userId,
    });
  });
});
