import type { ReconcileDerivedCountQueueMessage } from "@esposter/db-schema";

import { reconcileDerivedCountHandler } from "#src/handlers/reconcileDerivedCountHandler";
import { clearRoomObjectCalls, roomObjectCalls } from "@esposter/db-mock/workers";
import { v7 } from "uuid";
import { afterEach, describe, expect, test, vi } from "vitest";

vi.mock(import("#src/services/room/getRoomObject"), () => import("@esposter/db-mock/workers"));

describe(reconcileDerivedCountHandler, () => {
  const roomId = v7();

  afterEach(() => {
    clearRoomObjectCalls();
  });

  // The room's object recounts from the messages it holds, so the job hands the recount to that object and reads none
  test("hands the recount of a room to the room's object", async () => {
    expect.hasAssertions();

    await reconcileDerivedCountHandler({ roomId } satisfies ReconcileDerivedCountQueueMessage);

    expect(roomObjectCalls).toStrictEqual([{ args: [], method: "reconcileDerivedCounts", objectId: roomId }]);
  });
});
