import { userObjectCalls } from "#server/composables/realtime/userObjectCalls.test";
import { SESSION_USER_ID } from "#server/routes/ws/constants.test";
import { createSessionPayload } from "#server/routes/ws/createSessionPayload.test";
import { createSocketEvent } from "#server/routes/ws/createSocketEvent.test";
import userSocket from "#server/routes/ws/user.get";
import { readSession } from "#server/services/auth/readSession";
import { describe, expect, test, vi } from "vitest";

vi.mock(import("#server/services/auth/readSession"), () => ({ readSession: vi.fn<typeof readSession>() }));

describe("ws/user", () => {
  test("refuses a socket with no session", async () => {
    expect.hasAssertions();

    vi.mocked(readSession).mockResolvedValueOnce(null);

    await expect(userSocket(createEvent())).rejects.toThrowErrorMatchingInlineSnapshot(`[HTTPError: HTTPError 401]`);
  });

  test("forwards the upgrade to the person's own object", async () => {
    expect.hasAssertions();

    vi.mocked(readSession).mockResolvedValueOnce(createSessionPayload());
    userObjectCalls.length = 0;
    await userSocket(createEvent());

    expect(userObjectCalls.map(({ method, userId }) => ({ method, userId }))).toStrictEqual([
      { method: "fetch", userId: SESSION_USER_ID },
    ]);
  });
});

const createEvent = () =>
  createSocketEvent("https://esposter.com/ws/user?deviceId=33333333-3333-7333-8333-333333333333");
