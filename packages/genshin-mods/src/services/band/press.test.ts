import type { EngineInterface } from "claude-code";

import { describe, expect, test, vi } from "vitest";

import { press } from "./press";

describe(press, () => {
  test.each([
    ["a rejected action", () => Promise.reject(new Error("compact refused"))],
    [
      "a synchronous throw",
      () => {
        throw new Error("compact refused");
      },
    ],
  ])("%s is a toast naming the failure", async (_description, action) => {
    expect.hasAssertions();

    const toast = vi.fn<(text: string) => void>();
    // The engine is one large interface, and a press reaches only its toast, so the double carries that alone
    const $ = { ui: { toast } } as unknown as EngineInterface;

    press($, action)();
    // One timer boundary drains every microtask the settled press runs before its toast
    await new Promise((resolve) => {
      setTimeout(resolve, 0);
    });

    expect(toast).toHaveBeenCalledExactlyOnceWith("The action failed: Error: compact refused.");
  });
});
