import type { Context } from "#server/trpc/context";
import type { CallParticipantRow } from "@esposter/db-schema";

import { useCallObject } from "#server/composables/realtime/useCallObject";
import { createParticipant } from "#server/services/message/call/createParticipant";
import { createMockAuthSession } from "#server/trpc/createMockAuthSession.test";
import { createMockCaller } from "#server/trpc/createMockCaller.test";
import { createMockContext } from "#server/trpc/createMockContext.test";
import { createMockOtherUserCaller } from "#server/trpc/createMockOtherUserCaller.test";
import { callRouter } from "#server/trpc/routers/call/index";
import { callSessionsInMessage } from "@esposter/db-schema";
import { v7 } from "uuid";
import { afterEach, beforeAll, describe, expect, test, vi } from "vitest";

// The call object answers for the call's state, so the router's guards are tested against what it reports
vi.mock(import("#server/composables/realtime/useCallObject"), () => ({ useCallObject: vi.fn<typeof useCallObject>() }));

describe("knockerRouter", () => {
  let mockContext: Context;

  beforeAll(async () => {
    mockContext = await createMockContext();
  });

  afterEach(async () => {
    await mockContext.db.delete(callSessionsInMessage);
    vi.restoreAllMocks();
  });

  test("knockCall hands the knocker and the doorkeeper's user id to the call object", async () => {
    expect.hasAssertions();

    const doorkeeperAuthSession = await createMockAuthSession(mockContext.db);
    const creatorCaller = await createMockCaller(callRouter, doorkeeperAuthSession);
    const { callSessionId } = await creatorCaller.createCall();
    const knockerAuthSession = await createMockAuthSession(mockContext.db);
    const knockerCaller = await createMockCaller(callRouter, knockerAuthSession);
    const knockCall = vi.fn<(input: unknown) => Promise<void>>(() => Promise.resolve());
    vi.mocked(useCallObject).mockReturnValueOnce({ knockCall } as unknown as ReturnType<typeof useCallObject>);

    await knockerCaller.knocker.knockCall({ id: callSessionId });

    expect(knockCall).toHaveBeenCalledExactlyOnceWith({
      callSessionId,
      doorkeeperUserId: doorkeeperAuthSession.user.id,
      knocker: createParticipant(knockerAuthSession.user),
      sessionId: knockerAuthSession.session.id,
    });
  });

  test("admitKnocker refuses a caller who is not in the call", async () => {
    expect.hasAssertions();

    const creatorCaller = await createMockOtherUserCaller(callRouter, mockContext.db);
    const { callSessionId } = await creatorCaller.createCall();
    const outsiderCaller = await createMockOtherUserCaller(callRouter, mockContext.db);
    const readAccess = vi.fn<(input: unknown) => unknown>(() => ({
      isAdmitted: false,
      isJoined: false,
      isKnocking: false,
    }));
    vi.mocked(useCallObject).mockReturnValueOnce({ readAccess } as unknown as ReturnType<typeof useCallObject>);

    await expect(
      outsiderCaller.knocker.admitKnocker({ callSessionId, knockerId: v7() }),
    ).rejects.toThrowErrorMatchingInlineSnapshot(`[TRPCError: Must be in call to admit knockers]`);
  });

  test("admitKnocker lets the creator in the call admit a knocker through the call object", async () => {
    expect.hasAssertions();

    const creatorCaller = await createMockOtherUserCaller(callRouter, mockContext.db);
    const { callSessionId } = await creatorCaller.createCall();
    const readAccess = vi.fn<(input: unknown) => unknown>(() => ({
      isAdmitted: false,
      isJoined: true,
      isKnocking: false,
    }));
    const knockerId = v7();
    const tombstone: CallParticipantRow = {
      deletedAt: new Date(0),
      id: knockerId,
      image: "",
      isCameraEnabled: false,
      isHandRaised: false,
      isMuted: false,
      name: "name",
      userId: v7(),
      version: 1,
    };
    const admitKnocker = vi.fn<(input: unknown) => Promise<CallParticipantRow>>(() => Promise.resolve(tombstone));
    vi.mocked(useCallObject).mockReturnValue({ admitKnocker, readAccess } as unknown as ReturnType<
      typeof useCallObject
    >);

    const answer = await creatorCaller.knocker.admitKnocker({ callSessionId, knockerId });

    expect(admitKnocker).toHaveBeenCalledExactlyOnceWith({ callSessionId, knockerId });
    expect(answer).toStrictEqual(tombstone);
  });

  test("dismissKnocker refuses a joined participant who did not create the call", async () => {
    expect.hasAssertions();

    const creatorCaller = await createMockOtherUserCaller(callRouter, mockContext.db);
    const { callSessionId } = await creatorCaller.createCall();
    const participantCaller = await createMockOtherUserCaller(callRouter, mockContext.db);
    const readAccess = vi.fn<(input: unknown) => unknown>(() => ({
      isAdmitted: false,
      isJoined: true,
      isKnocking: false,
    }));
    vi.mocked(useCallObject).mockReturnValueOnce({ readAccess } as unknown as ReturnType<typeof useCallObject>);

    await expect(
      participantCaller.knocker.dismissKnocker({ callSessionId, knockerId: v7() }),
    ).rejects.toThrowErrorMatchingInlineSnapshot(`[TRPCError: Must be call creator to dismiss knockers]`);
  });
});
