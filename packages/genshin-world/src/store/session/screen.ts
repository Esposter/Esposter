import type { InputState } from "genshin-engine";

import { ScreenKind } from "#src/models/screen/ScreenKind";
import { WorldFrameSlot } from "#src/models/world/WorldFrameSlot";
import { checkIsSpecialStoryModeActive } from "#src/services/quest/checkIsSpecialStoryModeActive";
import { getNextScreenKind } from "#src/services/screen/getNextScreenKind";
import { ScreenKindParentMap } from "#src/services/screen/ScreenKindParentMap";
import { useWorldQuestsStore } from "#src/store/progression/quests";
import { useWorldFrameStore } from "#src/store/session/frame";
import { defineStore } from "pinia";
import { ref } from "vue";

// Until the frame starts, the world is never paused, so a screen read before then sees the world in play
const checkNeverPaused = () => false;
// The screen the world is on, the world's own until one is opened over it, and the close every screen takes back to the
// World, or to the screen it was opened from. A screen is a thing no feature owns and many read, so it is the
// Session's, and it is the world's again when the session ends. The frame moves it from the keys each frame, unless the
// World is paused
export const useWorldScreenStore = defineStore("world/screen", () => {
  const worldFrameStore = useWorldFrameStore();
  const { register } = worldFrameStore;
  const worldQuestsStore = useWorldQuestsStore();
  const screenKind = ref<ScreenKind>(ScreenKind.World);
  let checkIsPaused = checkNeverPaused;
  // Whether the world is in play: not paused and on the world's own screen, which a step changes as the frame goes on
  const checkIsWorldInPlay = () => !checkIsPaused() && screenKind.value === ScreenKind.World;
  const closeScreen = () => {
    screenKind.value = ScreenKindParentMap[screenKind.value] ?? ScreenKind.World;
  };
  const start = (nextCheckIsPaused: () => boolean, inputState: InputState) => {
    checkIsPaused = nextCheckIsPaused;
    register(WorldFrameSlot.Screen, () => {
      if (!checkIsPaused())
        screenKind.value = getNextScreenKind(screenKind.value, inputState.pressedActions, {
          isPaimonMenuLocked: checkIsSpecialStoryModeActive(
            worldQuestsStore.questsInProgress,
            worldQuestsStore.questProgressMap,
          ),
        });
    });
  };
  return { checkIsWorldInPlay, closeScreen, screenKind, start };
});
