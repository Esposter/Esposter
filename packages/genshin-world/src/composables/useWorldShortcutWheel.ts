import type { ShortcutWheelStep } from "#src/models/shortcutWheel/ShortcutWheelStep";
import type { InputState } from "genshin-engine";

import { ScreenKind } from "#src/models/screen/ScreenKind";
import { ShortcutWheelDirectionCount } from "#src/models/shortcutWheel/ShortcutWheelDirectionCount";
import { WorldFrameSlot } from "#src/models/world/WorldFrameSlot";
import { getShortcutWheelStep } from "#src/services/shortcutWheel/getShortcutWheelStep";
import { useWorldFrameStore } from "#src/store/session/frame";
import { useWorldScreenStore } from "#src/store/session/screen";
import { InputAction } from "genshin-engine";
import { storeToRefs } from "pinia";
import { ref } from "vue";

export const useWorldShortcutWheel = ({ inputState }: { inputState: InputState }) => {
  const worldFrameStore = useWorldFrameStore();
  const { register } = worldFrameStore;
  const worldScreenStore = useWorldScreenStore();
  const { screenKind } = storeToRefs(worldScreenStore);
  const { checkIsWorldInPlay } = worldScreenStore;
  // The shortcut wheel is open while its key is held in the world: the move points at an entry, and letting the key go
  // Opens that entry's screen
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
    if (shortcutWheelStep.openedScreenKind !== undefined) screenKind.value = shortcutWheelStep.openedScreenKind;
  };
  // A screen that takes the world closes the wheel without opening the entry its key was let go on, so the wheel does
  // Not open on the world's first frame after the screen
  const closeShortcutWheel = (): void => {
    if (!shortcutWheelStep.isOpen) return;
    shortcutWheelStep = {
      isOpen: false,
      move: shortcutWheelStep.move,
      openedScreenKind: undefined,
      pickedIndex: undefined,
    };
    isShortcutWheelOpen.value = false;
    shortcutWheelPickedIndex.value = undefined;
  };
  register(WorldFrameSlot.ShortcutWheel, () => {
    if (checkIsWorldInPlay())
      stepShortcutWheel(
        inputState.heldActions.has(InputAction.OpenShortcutWheel),
        inputState.moveRight,
        -inputState.moveForward,
      );
    else if (screenKind.value !== ScreenKind.World) closeShortcutWheel();
  });

  return { isShortcutWheelOpen, shortcutWheelDirectionCount, shortcutWheelPickedIndex };
};
