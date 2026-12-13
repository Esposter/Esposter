import type { ShortcutWheelStep } from "#src/models/shortcutWheel/ShortcutWheelStep";
import type { InputState } from "genshin-engine";

import { ScreenKind } from "#src/models/screen/ScreenKind";
import { ShortcutWheelDirectionCount } from "#src/models/shortcutWheel/ShortcutWheelDirectionCount";
import { WorldFrameSlot } from "#src/models/world/WorldFrameSlot";
import { getShortcutWheelStep } from "#src/services/shortcutWheel/getShortcutWheelStep";
import { useWorldFrameStore } from "#src/store/session/frame";
import { useWorldScreenStore } from "#src/store/session/screen";
import { InputAction } from "genshin-engine";
import { defineStore } from "pinia";
import { ref } from "vue";

// The shortcut wheel is open while its key is held in the world: the move points at an entry, and letting the key go
// Opens that entry's screen. Its step runs from the frame, which the session registers as it starts and clears as it
// Stops, and the wheel closes as the session ends, so a second session starts with it shut
export const useWorldShortcutWheelStore = defineStore("world/shortcutWheel", () => {
  const worldFrameStore = useWorldFrameStore();
  const { register } = worldFrameStore;
  const worldScreenStore = useWorldScreenStore();
  const { checkIsWorldInPlay } = worldScreenStore;
  const shortcutWheelDirectionCount = ShortcutWheelDirectionCount.Eight;
  const isShortcutWheelOpen = ref(false);
  const shortcutWheelPickedIndex = ref<number>();
  let shortcutWheelStep: ShortcutWheelStep = {
    isOpen: false,
    move: { x: 0, y: 0 },
    openedScreenKind: undefined,
    pickedIndex: undefined,
  };
  const stepShortcutWheel = (isHeld: boolean, x: number, y: number): void => {
    shortcutWheelStep = getShortcutWheelStep(shortcutWheelStep, isHeld, { x, y }, shortcutWheelDirectionCount);
    isShortcutWheelOpen.value = shortcutWheelStep.isOpen;
    shortcutWheelPickedIndex.value = shortcutWheelStep.pickedIndex;
    if (shortcutWheelStep.openedScreenKind !== undefined)
      worldScreenStore.screenKind = shortcutWheelStep.openedScreenKind;
  };
  // A screen that takes the world closes the wheel without opening the entry its key was let go on, so the wheel does
  // Not open on the world's first frame after the screen
  const closeShortcutWheel = (): void => {
    if (!shortcutWheelStep.isOpen) return;
    shortcutWheelStep = { ...shortcutWheelStep, isOpen: false, openedScreenKind: undefined, pickedIndex: undefined };
    isShortcutWheelOpen.value = false;
    shortcutWheelPickedIndex.value = undefined;
  };
  const start = (inputState: InputState): void => {
    register(WorldFrameSlot.ShortcutWheel, () => {
      if (checkIsWorldInPlay())
        stepShortcutWheel(
          inputState.heldActions.has(InputAction.OpenShortcutWheel),
          inputState.moveRight,
          -inputState.moveForward,
        );
      else if (worldScreenStore.screenKind !== ScreenKind.World) closeShortcutWheel();
    });
  };
  // The session's end shuts the wheel and forgets the stick's last move, so the next session's first step reads none
  const stop = (): void => {
    closeShortcutWheel();
    shortcutWheelStep = { ...shortcutWheelStep, move: { x: 0, y: 0 } };
  };
  return { isShortcutWheelOpen, shortcutWheelDirectionCount, shortcutWheelPickedIndex, start, stop };
});
