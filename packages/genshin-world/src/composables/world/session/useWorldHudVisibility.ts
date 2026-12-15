import type { ScreenBehaviour } from "#src/models/screen/ScreenBehaviour";
import type { InputState } from "genshin-engine";
import type { Ref } from "vue";

import { WorldFrameSlot } from "#src/models/world/WorldFrameSlot";
import { useWorldFrameStore } from "#src/store/session/frame";
import { useWorldScreenStore } from "#src/store/session/screen";
import { InputAction } from "genshin-engine";
import { computed, ref } from "vue";

// Whether the backslash has hidden the HUD, as the game's Hide UI does, apart from the screens that hide it, and
// Whether the HUD is drawn over the world, which a reference's held camera, a witness render, the pause and the screens
// That hide it all keep off
export const useWorldHudVisibility = ({
  checkIsCameraHeld,
  checkIsPaused,
  checkIsWitnessed,
  inputState,
  screenBehaviour,
}: {
  checkIsCameraHeld: () => boolean;
  checkIsPaused: () => boolean;
  checkIsWitnessed: () => boolean;
  inputState: InputState;
  screenBehaviour: Readonly<Ref<ScreenBehaviour>>;
}) => {
  const worldFrameStore = useWorldFrameStore();
  const { register } = worldFrameStore;
  const worldScreenStore = useWorldScreenStore();
  const { checkIsWorldInPlay } = worldScreenStore;
  const isHudHidden = ref(false);
  const isHudShown = computed(
    () =>
      !checkIsCameraHeld() &&
      !checkIsWitnessed() &&
      !checkIsPaused() &&
      !isHudHidden.value &&
      !screenBehaviour.value.isHudHidden,
  );
  register(WorldFrameSlot.HudHidden, () => {
    if (checkIsWorldInPlay() && inputState.pressedActions.has(InputAction.HideInterface))
      isHudHidden.value = !isHudHidden.value;
  });
  return { isHudHidden, isHudShown };
};
