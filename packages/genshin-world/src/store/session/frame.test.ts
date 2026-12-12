import { WorldFrameSlot } from "#src/models/world/WorldFrameSlot";
import { useWorldFrameStore } from "#src/store/session/frame";
import { createPinia, setActivePinia } from "pinia";
import { beforeEach, describe, expect, test } from "vitest";

describe(useWorldFrameStore, () => {
  // A frame of no time passing, which the steps here ignore
  const FRAME = { delta: 0, elapsed: 0 };
  let calls: string[];

  beforeEach(() => {
    setActivePinia(createPinia());
    calls = [];
  });

  const recordStep = (name: string) => () => {
    calls.push(name);
  };

  test("runs the steps in slot order, whatever order they were registered in", () => {
    expect.hasAssertions();

    const worldFrameStore = useWorldFrameStore();
    const { register, stepFrame } = worldFrameStore;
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
    register(WorldFrameSlot.Domain, recordStep("a"));
    register(WorldFrameSlot.Domain, recordStep("b"));
    stepFrame(FRAME);

    expect(calls).toStrictEqual(["a", "b"]);
  });

  test("stop clears every registered step, so the next session's frame runs only its own", () => {
    expect.hasAssertions();

    const worldFrameStore = useWorldFrameStore();
    const { register, stepFrame, stop } = worldFrameStore;
    register(WorldFrameSlot.Abyss, recordStep("a"));
    stop();
    register(WorldFrameSlot.Holds, recordStep("c"));
    stepFrame(FRAME);

    expect(calls).toStrictEqual(["c"]);
  });
});
