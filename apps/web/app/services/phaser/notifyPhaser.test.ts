import type { PhaserEvents } from "#src/models/phaser/PhaserEvents";

import { notifyPhaser } from "#src/services/phaser/notifyPhaser";
import { phaserEventEmitter } from "#src/services/phaser/phaserEventEmitter";
import { describe, expect, test, vi } from "vitest";

describe(notifyPhaser, () => {
  test("a notification reaches whoever is waiting for it", () => {
    expect.hasAssertions();

    const waiter = vi.fn<PhaserEvents["unuseItem"]>();
    phaserEventEmitter.on("unuseItem", waiter);
    notifyPhaser("unuseItem");
    phaserEventEmitter.off("unuseItem", waiter);

    expect(waiter).toHaveBeenCalledTimes(1);
  });

  test("a notification nothing is waiting for is not an error", () => {
    expect.hasAssertions();

    expect(() => {
      notifyPhaser("unuseItem");
    }).not.toThrow();
  });
});
