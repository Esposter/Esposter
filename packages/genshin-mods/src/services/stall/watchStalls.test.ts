import type { AgentInfo, EngineInterface } from "claude-code";

import { read, update } from "claude-code";
import { describe, expect, test, vi } from "vitest";

import type { BackgroundWork } from "../../../types";

import { STALL_MILLISECONDS } from "../constants";
import { watchStalls } from "./watchStalls";

vi.mock(import("claude-code"), () => ({ atom: (ref: { key: string }) => ({ ref }), read: vi.fn(), update: vi.fn() }));

describe(watchStalls, () => {
  const LAUNCHED_AT = 0;
  const SILENT_NOW = LAUNCHED_AT + STALL_MILLISECONDS;
  const OUTPUT_PATH = "C:/tasks/byzxds616.output";
  const STILL_WRITING = "building\nstep 1 of 3\n";
  const EXITED = "started\n[exited with code 0]\n";

  const createCommand = (id: string, livenessPath: string): BackgroundWork => ({
    id,
    isAgent: false,
    isTold: false,
    label: "start the watcher",
    livenessPath,
    startedAt: LAUNCHED_AT,
  });

  const createSession = ({
    agents = [],
    output,
    work,
  }: {
    agents?: AgentInfo[];
    output?: string;
    work: BackgroundWork[];
  }) => {
    const state = { backgroundWork: work };
    vi.mocked(read).mockImplementation((_$, atom) =>
      atom.ref.key === "enabledMods" ? { stall: true } : state.backgroundWork,
    );
    vi.mocked(update).mockImplementation((_$, atom, change) => {
      if (atom.ref.key === "backgroundWork") state.backgroundWork = change(state.backgroundWork);
      return state.backgroundWork;
    });
    const submit = vi.fn<(input: { text: string }) => Promise<void>>(() => Promise.resolve());
    const $ = {
      agent: { list: () => Promise.resolve(agents) },
      clock: { after: vi.fn(), now: () => Promise.resolve(SILENT_NOW) },
      fs: {
        read: (path: string) => (output === undefined ? Promise.reject(new Error(path)) : Promise.resolve(output)),
        stat: () => Promise.resolve({ mtimeMs: LAUNCHED_AT }),
      },
      prompt: { submit },
    } as unknown as EngineInterface;
    return { $, state, submit };
  };

  test("a command whose output ends with its exit is dropped, not reported", async () => {
    expect.hasAssertions();

    const { $, state, submit } = createSession({ output: EXITED, work: [createCommand("byzxds616", OUTPUT_PATH)] });

    await watchStalls($);

    expect(submit).not.toHaveBeenCalled();
    expect(state.backgroundWork).toStrictEqual([]);
  });

  test("a command whose output cannot be read is not reported", async () => {
    expect.hasAssertions();

    const { $, submit } = createSession({ work: [createCommand("byzxds616", OUTPUT_PATH)] });

    await watchStalls($);

    expect(submit).not.toHaveBeenCalled();
  });

  test("a silent command with no exit in its output is told once, and in one prompt with the rest", async () => {
    expect.hasAssertions();

    const { $, state, submit } = createSession({
      output: STILL_WRITING,
      work: [createCommand("byzxds616", OUTPUT_PATH), createCommand("k2m9q7w1e", OUTPUT_PATH)],
    });

    await watchStalls($);
    await watchStalls($);

    expect(submit).toHaveBeenCalledTimes(1);
    expect(submit.mock.calls[0]?.[0].text).toContain('Command "start the watcher" (byzxds616)');
    expect(submit.mock.calls[0]?.[0].text).toContain('Command "start the watcher" (k2m9q7w1e)');
    expect(state.backgroundWork.map(({ isTold }) => isTold)).toStrictEqual([true, true]);
  });

  test("an agent the list no longer shows as working is dropped, not reported", async () => {
    expect.hasAssertions();

    const { $, state, submit } = createSession({ work: [{ ...createCommand("a1b2c3", OUTPUT_PATH), isAgent: true }] });

    await watchStalls($);

    expect(submit).not.toHaveBeenCalled();
    expect(state.backgroundWork).toStrictEqual([]);
  });
});
