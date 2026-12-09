import type { EngineInterface, ToolCallInput, ToolCallResult } from "claude-code";

import { read, update } from "claude-code";
import { describe, expect, test, vi } from "vitest";

import { getLaunchedWork, registerStallWatch } from "./registerStallWatch";

vi.mock(import("claude-code"), () => ({ atom: (ref: { key: string }) => ({ ref }), read: vi.fn(), update: vi.fn() }));

// The handler the watch registers on `tool.call`: it takes the call and what runs it, and answers the call's result
type Handler = (
  $: EngineInterface,
  e: ToolCallInput,
  next: (e: ToolCallInput) => Promise<ToolCallResult>,
) => Promise<ToolCallResult>;

// The engine a launch is read with: the clock, the home folder and the session the transcript path is named from
const createEngine = () =>
  ({
    clock: { now: () => Promise.resolve(0) },
    env: { get: () => Promise.resolve("C:/Users/jimmy") },
    session: { id: () => Promise.resolve("s1"), root: () => Promise.resolve("C:/work/project") },
  }) as unknown as EngineInterface;

describe(getLaunchedWork, () => {
  const OUTPUT_PATH = "C:/tasks/byzxds616.output";
  const COMMAND_TEXT = `Command was moved to the background (ID: byzxds616). Output is being written to: ${OUTPUT_PATH}`;
  const TRANSCRIPT_PATH = "C:/Users/jimmy/.claude/projects/C--work-project/s1/subagents/agent-a1b2c3.jsonl";
  const $ = createEngine();

  test("a command the session launches is followed by its output file", async () => {
    expect.hasAssertions();

    const e = { description: "start the watcher", tool: "Bash" } as unknown as ToolCallInput;
    const result = { result: { backgroundTaskId: "byzxds616" }, text: COMMAND_TEXT } as unknown as ToolCallResult;

    await expect(getLaunchedWork($, e, result)).resolves.toStrictEqual({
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

    await expect(getLaunchedWork($, e, result)).resolves.toBeUndefined();
  });

  test("an agent the session starts in the background is followed by its transcript", async () => {
    expect.hasAssertions();

    const e = { description: "start the watcher", tool: "Agent" } as unknown as ToolCallInput;
    const result = { result: { agentId: "a1b2c3", status: "async_launched" }, text: "" } as unknown as ToolCallResult;

    await expect(getLaunchedWork($, e, result)).resolves.toStrictEqual({
      id: "a1b2c3",
      isAgent: true,
      isTold: false,
      label: "start the watcher",
      livenessPath: TRANSCRIPT_PATH,
      startedAt: 0,
    });
  });

  test("an agent a subagent starts is not followed, since its end reaches the subagent", async () => {
    expect.hasAssertions();

    const e = { agentId: "d4e5f6", description: "start the watcher", tool: "Agent" } as unknown as ToolCallInput;
    const result = { result: { agentId: "a1b2c3", status: "async_launched" }, text: "" } as unknown as ToolCallResult;

    await expect(getLaunchedWork($, e, result)).resolves.toBeUndefined();
  });
});

describe(registerStallWatch, () => {
  test("a launch made while the watch is switched off is not recorded", async () => {
    expect.hasAssertions();

    vi.mocked(read).mockReturnValue({ stall: false });
    const on = vi.fn<(..._args: unknown[]) => void>();
    registerStallWatch(on);
    const handler = on.mock.calls[0]?.[2] as Handler;
    const e = { description: "start the watcher", tool: "Agent" } as unknown as ToolCallInput;
    const result = { result: { agentId: "a1b2c3", status: "async_launched" }, text: "" } as unknown as ToolCallResult;

    await handler(createEngine(), e, () => Promise.resolve(result));

    expect(update).not.toHaveBeenCalled();
  });
});
