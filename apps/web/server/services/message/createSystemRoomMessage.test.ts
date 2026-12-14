import { roomObjectCalls } from "#server/composables/realtime/roomObjectCalls.test";
import { roomObjectFailures } from "#server/composables/realtime/roomObjectFailures.test";
import { createSystemRoomMessage } from "#server/services/message/createSystemRoomMessage";
import { MessageType } from "@esposter/db-schema";
import { noop } from "@esposter/shared";
import { v7 } from "uuid";
import { afterEach, describe, expect, test, vi } from "vitest";

// The room's object is faked, so each test reads what the line asked the room to write
vi.mock(
  import("#server/composables/realtime/useRoomObject"),
  () => import("#server/composables/realtime/useRoomObject.test"),
);

describe(createSystemRoomMessage, () => {
  const message = "message";
  const roomId = v7();
  const userId = v7();

  afterEach(() => {
    roomObjectCalls.length = 0;
    roomObjectFailures.clear();
  });

  // No device is named, so the room echoes the line to every tab of the member, including the one that caused it
  test("posts the line to the room as the member, with no device to leave out", async () => {
    expect.hasAssertions();

    await createSystemRoomMessage(roomId, userId, message).match(noop, (error) => error);

    expect(roomObjectCalls).toStrictEqual([
      {
        args: [{ message, replyToId: undefined, type: MessageType.System }, { userId }],
        method: "createMessage",
        roomId,
      },
    ]);
  });

  test("passes the reply target and the type through for a line that points at another message", async () => {
    expect.hasAssertions();

    const replyToId = 1;
    await createSystemRoomMessage(roomId, userId, message, { replyToId, type: MessageType.PinMessage }).match(
      noop,
      (error) => error,
    );

    expect(roomObjectCalls).toStrictEqual([
      { args: [{ message, replyToId, type: MessageType.PinMessage }, { userId }], method: "createMessage", roomId },
    ]);
  });

  // The line is handed back as a failure rather than logged here, so the caller that knows what it announced owns the
  // Handling
  test("returns a failed write as the result rather than throwing", async () => {
    expect.hasAssertions();

    const error = new Error(" ");
    roomObjectFailures.set("createMessage", error);

    const result = await createSystemRoomMessage(roomId, userId, message).match(noop, (caught) => caught);

    expect(result).toBe(error);
  });
});
