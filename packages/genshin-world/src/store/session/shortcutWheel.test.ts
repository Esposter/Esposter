import { useWorldFrameStore } from "#src/store/session/frame";
import { useWorldShortcutWheelStore } from "#src/store/session/shortcutWheel";
import { createIdleInputState, InputAction } from "genshin-engine";
import { createPinia, setActivePinia, storeToRefs } from "pinia";
import { beforeEach, describe, expect, test } from "vitest";

describe(useWorldShortcutWheelStore, () => {
  // A frame of no time passing, which the wheel's step ignores
  const FRAME = { delta: 0, elapsed: 0 };
  const HELD_ACTIONS = new Set([InputAction.OpenShortcutWheel]);

  beforeEach(() => {
    setActivePinia(createPinia());
  });

  test("opens while its key is held in the world, and shuts when the key is let go", () => {
    expect.hasAssertions();

    const worldFrameStore = useWorldFrameStore();
    const { stepFrame } = worldFrameStore;
    const worldShortcutWheelStore = useWorldShortcutWheelStore();
    const { isShortcutWheelOpen } = storeToRefs(worldShortcutWheelStore);
    const { start } = worldShortcutWheelStore;
    const inputState = createIdleInputState();
    start(inputState);
    inputState.heldActions = HELD_ACTIONS;
    stepFrame(FRAME);
    const isOpenWhileHeld = isShortcutWheelOpen.value;
    inputState.heldActions = new Set();
    stepFrame(FRAME);

    expect(isOpenWhileHeld).toBe(true);
    expect(isShortcutWheelOpen.value).toBe(false);
  });

  test("a second session starts with the wheel shut, though the first ended with it open", () => {
    expect.hasAssertions();

    const worldFrameStore = useWorldFrameStore();
    const { stepFrame, stop: stopFrame } = worldFrameStore;
    const worldShortcutWheelStore = useWorldShortcutWheelStore();
    const { isShortcutWheelOpen, shortcutWheelPickedIndex } = storeToRefs(worldShortcutWheelStore);
    const { start, stop } = worldShortcutWheelStore;
    const firstInputState = createIdleInputState();
    start(firstInputState);
    firstInputState.heldActions = HELD_ACTIONS;
    stepFrame(FRAME);
    const wasOpenAtEnd = isShortcutWheelOpen.value;
    stop();
    stopFrame();
    start(createIdleInputState());
    const isOpenAtStart = isShortcutWheelOpen.value;
    const pickedIndexAtStart = shortcutWheelPickedIndex.value;

    expect(wasOpenAtEnd).toBe(true);
    expect(isOpenAtStart).toBe(false);
    expect(pickedIndexAtStart).toBeUndefined();
  });
});
