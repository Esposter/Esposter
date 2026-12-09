import type { EngineInterface, ToolCallInput, ToolCallResult } from "claude-code";

import { describe, expect, test, vi } from "vitest";

import { getLaunchedWork } from "./registerStallWatch";

vi.mock(import("claude-code"), () => ({ atom: (ref: { key: string }) => ({ ref }), read: vi.fn(), update: vi.fn() }));

describe(getLaunchedWork, () => {
  const OUTPUT_PATH = "C:/tasks/byzxds616.output";
  const COMMAND_TEXT = `Command was moved to the background (ID: byzxds616). Output is being written to: ${OUTPUT_PATH}`;
  const $ = {
    clock: { now: () => Promise.resolve(0) },
    env: { get: () => Promise.resolve("C:/Users/jimmy") },
  } as unknown as EngineInterface;

  test("a command the session launches is followed by its output file", async () => {
    expect.hasAssertions();

    const e = { description: "start the watcher", tool: "Bash" } as unknown as ToolCallInput;
    const result = { result: { backgroundTaskId: "byzxds616" }, text: COMMAND_TEXT } as unknown as ToolCallResult;

    expect(await getLaunchedWork($, e, result)).toStrictEqual({
      id: "byzxds616",
      isAgent: false,
      isTold: false,
      label: "start the watcher",
      livenessPath: OUTPUT_PATH,
      startedAt: 0,
    });
  });

  test("a command a subagent launches is not followed, since its end reaches the subagent", async () => {
    expect.hasAssertions();

    const e = { agentId: "a1b2c3", description: "start the watcher", tool: "Bash" } as unknown as ToolCallInput;
    const result = { result: { backgroundTaskId: "byzxds616" }, text: COMMAND_TEXT } as unknown as ToolCallResult;

    expect(await getLaunchedWork($, e, result)).toBeUndefined();
  });
});
