import { createMessageInputSchema } from "#shared/models/db/message/CreateMessageInput";
import { MessageType } from "@esposter/db-schema";
import { v7 } from "uuid";
import { describe, expect, test } from "vitest";

describe("createMessageInputSchema", () => {
  const roomId = v7();
  const optionId = v7();
  const poll = {
    options: [
      { id: optionId, label: "a" },
      { id: v7(), label: "b" },
    ],
    question: "question",
    votes: {},
  };
  const parsePoll = (body: unknown) =>
    createMessageInputSchema.safeParse({ message: JSON.stringify(body), roomId, type: MessageType.Poll }).success;

  // Only votePoll writes votes, so a poll created already holding some would file them under any user id
  test("refuses a poll created with votes, and accepts the same poll without them", () => {
    expect.hasAssertions();

    expect(parsePoll(poll)).toBe(true);
    expect(parsePoll({ ...poll, votes: { [v7()]: optionId } })).toBe(false);
  });
});
