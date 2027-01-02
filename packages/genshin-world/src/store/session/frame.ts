import type { RegisteredFrameStep } from "#src/models/world/RegisteredFrameStep";
import type { WorldFrameContext } from "#src/models/world/WorldFrameContext";
import type { WorldFrameSlot } from "#src/models/world/WorldFrameSlot";
import type { Input } from "genshin-engine";

import { insertByOrder } from "#src/services/shared/insertByOrder";
import { defineStore } from "pinia";
import { computed, shallowRef } from "vue";

// The world's frame, run before each draw. Each feature that moves on its own registers its step at the slot its state
// Is advanced at, and the frame runs the steps in slot order, in registration order within a slot. A session registers
// As it starts and clears them as it stops, so the frame runs the features of the session on screen, and no other
export const useWorldFrameStore = defineStore("world/frame", () => {
  // Replaced rather than pushed to, so a step registered while the frame runs waits for the next one
  let steps: RegisteredFrameStep[] = [];
  const register = (slot: WorldFrameSlot, run: RegisteredFrameStep["run"]) => {
    steps = insertByOrder(steps, { run, slot }, (step) => step.slot);
  };
  const host = shallowRef<{ checkIsPaused: () => boolean; readInput: Input["readInput"] }>();
  const isPaused = computed(() => host.value?.checkIsPaused() ?? false);
  // Read once before any slot runs. Every step sees the same input, including presses consumed by the read.
  const stepFrame = (frame: WorldFrameContext) => {
    if (!host.value) return;
    const inputState = host.value.readInput(frame.delta);
    for (const { run } of steps) run(frame, inputState);
  };
  const start = (readInput: Input["readInput"], checkIsPaused: () => boolean) => {
    host.value = { checkIsPaused, readInput };
  };
  const stop = () => {
    steps = [];
    host.value = undefined;
  };
  return { isPaused, register, start, stepFrame, stop };
});
