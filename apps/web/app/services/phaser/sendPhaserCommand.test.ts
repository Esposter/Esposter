import type { PhaserEvents } from "#src/models/phaser/PhaserEvents";

import { phaserEventEmitter } from "#src/services/phaser/phaserEventEmitter";
import { sendPhaserCommand } from "#src/services/phaser/sendPhaserCommand";
import { Direction } from "grid-engine-headless";
import { describe, expect, test, vi } from "vitest";

describe(sendPhaserCommand, () => {
  test("a command reaches the handler that is mounted", () => {
    expect.hasAssertions();

    const handler = vi.fn<PhaserEvents["playerTeleport"]>();
    phaserEventEmitter.on("playerTeleport", handler);
    sendPhaserCommand("playerTeleport", { x: 0, y: 0 }, Direction.Up);
    phaserEventEmitter.off("playerTeleport", handler);

    expect(handler).toHaveBeenCalledExactlyOnceWith({ x: 0, y: 0 }, Direction.Up);
  });

  test("a command nothing handles is thrown rather than lost", () => {
    expect.hasAssertions();

    expect(() => {
      sendPhaserCommand("playerTeleport", { x: 0, y: 0 });
    }).toThrowErrorMatchingInlineSnapshot(`[NotInitializedError: The handler of playerTeleport is not initialized]`);
  });
});
