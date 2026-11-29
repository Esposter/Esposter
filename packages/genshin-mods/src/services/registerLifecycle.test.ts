import type { EngineInterface } from "claude-code";

import { assert, describe, expect, test, vi } from "vitest";

import { registerLifecycle } from "./registerLifecycle";
import { turnState } from "./turnState";

vi.mock(import("claude-code"), () => ({
  atom: vi.fn<(...args: unknown[]) => unknown>(),
  read: vi.fn<(...args: unknown[]) => unknown>(),
  update: vi.fn<(...args: unknown[]) => unknown>(),
}));

describe(registerLifecycle, () => {
  test("only the main conversation's turn start marks it as running", async () => {
    expect.hasAssertions();

    const on =
      vi.fn<
        (
          event: string,
          hook: (
            $: EngineInterface | undefined,
            e: { agentId?: string },
            next: (e: { agentId?: string }) => unknown,
          ) => unknown,
        ) => void
      >();
    registerLifecycle(on, "");
    const turnStart = on.mock.calls.find(([event]) => event === "turn.start")?.[1];
    assert.exists(turnStart);
    const next = vi.fn<(e: { agentId?: string }) => unknown>();

    // A subagent's turn start leaves the flag alone, since the flag tracks the main conversation
    await turnStart(undefined, { agentId: "agent" }, next);

    expect(turnState.isTurnRunning).toBe(false);

    await turnStart(undefined, {}, next);

    expect(turnState.isTurnRunning).toBe(true);
  });
});
