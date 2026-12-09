import type { WorldFrameContext } from "#src/models/world/WorldFrameContext";
import type { Input } from "genshin-engine";

import { WorldFrameSlot } from "#src/models/world/WorldFrameSlot";
import { insertByOrder } from "#src/services/shared/insertByOrder";
import { defineStore } from "pinia";

interface RegisteredFrameStep {
  run: (frame: WorldFrameContext) => void;
  slot: WorldFrameSlot;
}
// The world's frame, run before each draw. Each feature that moves on its own registers its step at the slot its state
// Is advanced at, and the frame runs the steps in slot order, in registration order within a slot. A session registers
// As it starts and clears them as it stops, so the frame runs the features of the session on screen, and no other
export const useWorldFrameStore = defineStore("world/frame", () => {
  // Replaced rather than pushed to, so a step registered while the frame runs waits for the next one
  let steps: RegisteredFrameStep[] = [];
  const register = (slot: WorldFrameSlot, run: (frame: WorldFrameContext) => void) => {
    steps = insertByOrder(steps, { run, slot }, (step) => step.slot);
  };
  const stepFrame = (frame: WorldFrameContext) => {
    for (const { run } of steps) run(frame);
  };
  // The frame's first step reads the keys, the pointer and the gamepad once, ahead of every step that reads them
  const start = (input: Input) => {
    register(WorldFrameSlot.ReadInput, ({ delta }) => {
      input.readInput(delta);
    });
  };
  const stop = () => {
    steps = [];
  };
  return { register, start, stepFrame, stop };
});
