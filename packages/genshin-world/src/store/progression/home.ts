import type { HomeProgress } from "#src/models/home/HomeProgress";
import type { GenshinSave } from "#src/models/save/GenshinSave";
import type { GenshinSaveState } from "#src/models/save/GenshinSaveState";

import { EMPTY_GENSHIN_SAVE } from "#src/services/save/constants";
import { toHomeProgress } from "#src/services/save/toHomeProgress";
import { toHomeProgressSave } from "#src/services/save/toHomeProgressSave";
import { useWorldSaveStore } from "#src/store/session/save";
import { defineStore } from "pinia";
import { shallowRef } from "vue";

// The realm's progress the player holds: its trust, favours, bounty, blueprints and orders. The session starts it with
// The save's and stops it as it unmounts, and the save collects it as it changes
export const useWorldHomeStore = defineStore("world/home", () => {
  const worldSaveStore = useWorldSaveStore();
  const { register } = worldSaveStore;
  const homeProgress = shallowRef<HomeProgress>(toHomeProgress(EMPTY_GENSHIN_SAVE.homeProgress));
  const start = (savedState: Pick<GenshinSaveState, "homeProgress">) => {
    homeProgress.value = savedState.homeProgress;
  };
  const stop = () => {
    homeProgress.value = toHomeProgress(EMPTY_GENSHIN_SAVE.homeProgress);
  };
  const toSave = (): Pick<GenshinSave, "homeProgress"> => ({ homeProgress: toHomeProgressSave(homeProgress.value) });
  register(toSave, homeProgress);
  return { homeProgress, start, stop };
});
