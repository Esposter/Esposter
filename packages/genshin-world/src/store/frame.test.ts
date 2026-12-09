import { WorldFrameSlot } from "#src/models/world/WorldFrameSlot";
import { useWorldFrameStore } from "#src/store/frame";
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
    register(WorldFrameSlot.Abyss, recordStep("abyss"));
    register(WorldFrameSlot.Puzzles, recordStep("puzzles"));
    register(WorldFrameSlot.Holds, recordStep("holds"));
    stepFrame(FRAME);

    expect(calls).toStrictEqual(["puzzles", "abyss", "holds"]);
  });

  test("runs the steps at one slot in the order they were registered", () => {
    expect.hasAssertions();

    const worldFrameStore = useWorldFrameStore();
    const { register, stepFrame } = worldFrameStore;
    register(WorldFrameSlot.Domain, recordStep("first"));
    register(WorldFrameSlot.Domain, recordStep("second"));
    stepFrame(FRAME);

    expect(calls).toStrictEqual(["first", "second"]);
  });

  test("stop clears every registered step, so the next session's frame runs only its own", () => {
    expect.hasAssertions();

    const worldFrameStore = useWorldFrameStore();
    const { register, stepFrame, stop } = worldFrameStore;
    register(WorldFrameSlot.Abyss, recordStep("abyss"));
    stop();
    register(WorldFrameSlot.Holds, recordStep("holds"));
    stepFrame(FRAME);

    expect(calls).toStrictEqual(["holds"]);
  });
});
