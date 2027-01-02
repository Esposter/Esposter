import type { ClearedCamp } from "#src/models/exploration/ClearedCamp";
import type { GenshinSave } from "#src/models/save/GenshinSave";

import { useWorldSaveStore } from "#src/store/session/save";
import { useWorldSessionStore } from "#src/store/session/session";
import { defineStore } from "pinia";
import { shallowRef } from "vue";

// The camps the player has cleared, each once, kept with the save. A camp whose last enemy falls is recorded here, and
// One cleared again is not added twice. The session's events deliver the clears, which the start registers, since the
// Session clears its events as it starts and stops
export const useWorldCampsStore = defineStore("world/camps", () => {
  const worldSaveStore = useWorldSaveStore();
  const { register } = worldSaveStore;
  const worldSessionStore = useWorldSessionStore();
  const { events } = worldSessionStore;
  const clearedCamps = shallowRef<readonly ClearedCamp[]>([]);
  const clearCamp = (camp: ClearedCamp) => {
    if (clearedCamps.value.some(({ id }) => id === camp.id)) return;
    clearedCamps.value = [...clearedCamps.value, camp];
  };
  const start = (savedClearedCamps: readonly ClearedCamp[]) => {
    clearedCamps.value = savedClearedCamps;
    events.on("clearCamp", clearCamp);
  };
  const stop = () => {
    clearedCamps.value = [];
  };
  const toSave = (): Pick<GenshinSave, "clearedCamps"> => ({ clearedCamps: [...clearedCamps.value] });
  register(toSave, clearedCamps);
  return { clearedCamps, start, stop };
});
