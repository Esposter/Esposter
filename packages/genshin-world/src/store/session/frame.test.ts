import type { RegisteredFrameStep } from "#src/models/world/RegisteredFrameStep";
import type { Input, InputState } from "genshin-engine";

import { WorldFrameSlot } from "#src/models/world/WorldFrameSlot";
import { FRAME } from "#src/store/session/constants.test";
import { useWorldFrameStore } from "#src/store/session/frame";
import { createIdleInputState } from "genshin-engine";
import { createPinia, setActivePinia } from "pinia";
import { beforeEach, describe, expect, test, vi } from "vitest";

describe(useWorldFrameStore, () => {
  let calls: string[];

  beforeEach(() => {
    setActivePinia(createPinia());
    calls = [];
  });

  const recordStep = (name: string) => () => {
    calls.push(name);
  };

  test("every slot receives the same fresh input from one read per frame", () => {
    expect.hasAssertions();

    const worldFrameStore = useWorldFrameStore();
    const readInput = vi.fn<Input["readInput"]>(createIdleInputState);
    const inputs: InputState[] = [];
    const collect: RegisteredFrameStep["run"] = (_frame, input) => {
      inputs.push(input);
    };
    worldFrameStore.start(readInput, () => false);
    worldFrameStore.register(WorldFrameSlot.Screen, collect);
    worldFrameStore.register(WorldFrameSlot.Holds, collect);
    worldFrameStore.stepFrame(FRAME);
    worldFrameStore.stepFrame(FRAME);

    expect(readInput).toHaveBeenCalledTimes(2);
    expect(inputs).toHaveLength(4);
    expect(inputs[0]).toBe(inputs[1]);
    expect(inputs[2]).toBe(inputs[3]);
    expect(inputs[0]).not.toBe(inputs[2]);
  });

  test("runs the steps in slot order, whatever order they were registered in", () => {
    expect.hasAssertions();

    const worldFrameStore = useWorldFrameStore();
    const { register, stepFrame } = worldFrameStore;
    worldFrameStore.start(createIdleInputState, () => false);
    register(WorldFrameSlot.Abyss, recordStep("a"));
    register(WorldFrameSlot.Puzzles, recordStep("b"));
    register(WorldFrameSlot.Holds, recordStep("c"));
    stepFrame(FRAME);

    expect(calls).toStrictEqual(["b", "a", "c"]);
  });

  test("runs the steps at one slot in the order they were registered", () => {
    expect.hasAssertions();

    const worldFrameStore = useWorldFrameStore();
    const { register, stepFrame } = worldFrameStore;
    worldFrameStore.start(createIdleInputState, () => false);
    register(WorldFrameSlot.Domain, recordStep("a"));
    register(WorldFrameSlot.Domain, recordStep("b"));
    stepFrame(FRAME);

    expect(calls).toStrictEqual(["a", "b"]);
  });

  test("stop clears every registered step, so the next session's frame runs only its own", () => {
    expect.hasAssertions();

    const worldFrameStore = useWorldFrameStore();
    const { register, stepFrame, stop } = worldFrameStore;
    const readInput = vi.fn<Input["readInput"]>(createIdleInputState);
    worldFrameStore.start(readInput, () => true);
    register(WorldFrameSlot.Abyss, recordStep("a"));
    stop();
    stepFrame(FRAME);

    expect(readInput).not.toHaveBeenCalled();
    expect(worldFrameStore.isPaused).toBe(false);

    worldFrameStore.start(createIdleInputState, () => false);
    register(WorldFrameSlot.Holds, recordStep("c"));
    stepFrame(FRAME);

    expect(calls).toStrictEqual(["c"]);
  });
});
