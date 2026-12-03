import { createPhaserSubscriptions } from "#src/services/phaser/createPhaserSubscriptions";
import { phaserEventEmitter } from "#src/services/phaser/phaserEventEmitter";
import { waitForSynchronizedFunctions } from "@esposter/shared";
import { describe, expect, test, vi } from "vitest";

describe(createPhaserSubscriptions, () => {
  test("a listener that rejects is logged and does not escape", async () => {
    expect.hasAssertions();

    const consoleError = vi.spyOn(console, "error").mockReturnValue(undefined);
    const { subscribe, unsubscribeAll } = createPhaserSubscriptions();
    subscribe("levelUpComplete", () => Promise.reject(new Error("the listener failed")));
    phaserEventEmitter.emit("levelUpComplete");
    await waitForSynchronizedFunctions();

    expect(consoleError).toHaveBeenCalledTimes(1);

    unsubscribeAll();
  });

  test("unsubscribing removes every listener it added", () => {
    expect.hasAssertions();

    const listener = vi.fn<() => void>();
    const { subscribe, unsubscribeAll } = createPhaserSubscriptions();
    subscribe("levelUpComplete", listener);
    unsubscribeAll();

    expect(phaserEventEmitter.emit("levelUpComplete")).toBe(false);
    expect(listener).not.toHaveBeenCalled();
  });
});
