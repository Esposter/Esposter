import type { db } from "#server/db/index";

import { callObjectCalls } from "#server/composables/realtime/callObjectCalls.test";
import callSocket from "#server/routes/ws/call/[callSessionId].get";
import { createSessionPayload } from "#server/routes/ws/createSessionPayload.test";
import { createSocketEvent } from "#server/routes/ws/createSocketEvent.test";
import { readSession } from "#server/services/auth/readSession";
import { checkIsCallConnectionAdmitted } from "#server/services/message/call/checkIsCallConnectionAdmitted";
import { describe, expect, test, vi } from "vitest";

vi.mock(import("#server/db/index"), () => ({ db: {} }) as unknown as Partial<{ db: typeof db }>);
vi.mock(import("#server/services/auth/readSession"), () => ({ readSession: vi.fn<typeof readSession>() }));
vi.mock(import("#server/services/message/call/checkIsCallConnectionAdmitted"), () => ({
  checkIsCallConnectionAdmitted: vi.fn<typeof checkIsCallConnectionAdmitted>(),
}));

describe("ws/call/[callSessionId]", () => {
  const callSessionId = "abcdefghijkl";
  const createEvent = () =>
    createSocketEvent(`https://esposter.com/ws/call/${callSessionId}?deviceId=33333333-3333-7333-8333-333333333333`, {
      callSessionId,
    });

  test("refuses a socket with no session", async () => {
    expect.hasAssertions();

    vi.mocked(readSession).mockResolvedValueOnce(null);

    await expect(callSocket(createEvent())).rejects.toThrowErrorMatchingInlineSnapshot(`[HTTPError: HTTPError 401]`);
  });

  test("refuses a connection the call does not admit", async () => {
    expect.hasAssertions();

    vi.mocked(readSession).mockResolvedValueOnce(createSessionPayload());
    vi.mocked(checkIsCallConnectionAdmitted).mockResolvedValueOnce(false);

    await expect(callSocket(createEvent())).rejects.toThrowErrorMatchingInlineSnapshot(`[HTTPError: HTTPError 403]`);
  });

  test("forwards an admitted connection to the call's object", async () => {
    expect.hasAssertions();

    vi.mocked(readSession).mockResolvedValueOnce(createSessionPayload());
    vi.mocked(checkIsCallConnectionAdmitted).mockResolvedValueOnce(true);
    callObjectCalls.length = 0;
    await callSocket(createEvent());

    expect(callObjectCalls.map((call) => ({ callSessionId: call.callSessionId, method: call.method }))).toStrictEqual([
      { callSessionId, method: "fetch" },
    ]);
  });
});
