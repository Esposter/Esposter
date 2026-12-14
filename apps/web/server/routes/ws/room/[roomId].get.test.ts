import type { db } from "#server/db/index";

import { roomObjectCalls } from "#server/composables/realtime/roomObjectCalls.test";
import { createSessionPayload } from "#server/routes/ws/createSessionPayload.test";
import { createSocketEvent } from "#server/routes/ws/createSocketEvent.test";
import roomSocket from "#server/routes/ws/room/[roomId].get";
import { readSession } from "#server/services/auth/readSession";
import { assertIsMember } from "#server/services/room/assertIsMember";
import { TRPCError } from "@trpc/server";
import { describe, expect, test, vi } from "vitest";

vi.mock(import("#server/db/index"), () => ({ db: {} as unknown as typeof db }));
vi.mock(import("#server/services/auth/readSession"), () => ({ readSession: vi.fn<typeof readSession>() }));
vi.mock(import("#server/services/room/assertIsMember"), () => ({ assertIsMember: vi.fn<typeof assertIsMember>() }));

describe("ws/room/[roomId]", () => {
  const roomId = "11111111-1111-7111-8111-111111111111";
  const createEvent = () =>
    createSocketEvent(`https://esposter.com/ws/room/${roomId}?deviceId=33333333-3333-7333-8333-333333333333`, {
      roomId,
    });

  test("refuses a socket with no session", async () => {
    expect.hasAssertions();

    vi.mocked(readSession).mockResolvedValueOnce(null);

    await expect(roomSocket(createEvent())).rejects.toThrowErrorMatchingInlineSnapshot(`[HTTPError: HTTPError 401]`);
  });

  test("refuses a socket to a room the person is not a member of", async () => {
    expect.hasAssertions();

    vi.mocked(readSession).mockResolvedValueOnce(createSessionPayload());
    vi.mocked(assertIsMember).mockRejectedValueOnce(new TRPCError({ code: "FORBIDDEN" }));

    await expect(roomSocket(createEvent())).rejects.toThrowErrorMatchingInlineSnapshot(`[HTTPError: Forbidden]`);
  });

  test("forwards a member's socket to the room's object", async () => {
    expect.hasAssertions();

    vi.mocked(readSession).mockResolvedValueOnce(createSessionPayload());
    vi.mocked(assertIsMember).mockResolvedValueOnce(undefined);
    roomObjectCalls.length = 0;
    await roomSocket(createEvent());

    expect(roomObjectCalls.map((call) => ({ method: call.method, roomId: call.roomId }))).toStrictEqual([
      { method: "fetch", roomId },
    ]);
  });
});
