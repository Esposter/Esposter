import type { RoomObjectRpc } from "@esposter/db-schema";

import { useRoomObject } from "#server/composables/realtime/useRoomObject";
import { applyMentionCounts } from "#server/services/message/applyMentionCounts";
import { v7 } from "uuid";
import { describe, expect, test, vi } from "vitest";

const { roomObject } = vi.hoisted(() => ({
  roomObject: { requestDerivedCountReconcile: vi.fn<RoomObjectRpc["requestDerivedCountReconcile"]>() },
}));
vi.mock(import("#server/composables/realtime/useRoomObject"), () => ({
  useRoomObject: vi.fn<typeof useRoomObject>(() => roomObject as unknown as ReturnType<typeof useRoomObject>),
}));

describe(applyMentionCounts, () => {
  test("a failed count asks its room for a recount of the counts it left behind", async () => {
    expect.hasAssertions();

    const roomId = v7();
    await applyMentionCounts(roomId, v7(), () => Promise.reject(new Error(" ")));

    expect(useRoomObject).toHaveBeenCalledExactlyOnceWith(roomId);
    expect(roomObject.requestDerivedCountReconcile).toHaveBeenCalledExactlyOnceWith();
  });
});
