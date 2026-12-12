import type { GenshinSave } from "#src/models/save/GenshinSave";
import type { GenshinSaveState } from "#src/models/save/GenshinSaveState";

import { useWorldSaveStore } from "#src/store/session/save";
import { defineStore } from "pinia";
import { shallowRef } from "vue";

// The domains the player has cleared, each by its id, and the weekly bosses' top clears and first claims kept with them.
// The session starts them with the save's and stops them as it unmounts, and the save collects them as they change
export const useWorldDomainsStore = defineStore("world/domains", () => {
  const worldSaveStore = useWorldSaveStore();
  const { register } = worldSaveStore;
  const clearedDomainIds = shallowRef<ReadonlySet<string>>(new Set());
  const start = (savedState: Pick<GenshinSaveState, "clearedDomainIds">) => {
    clearedDomainIds.value = savedState.clearedDomainIds;
  };
  const stop = () => {
    clearedDomainIds.value = new Set();
  };
  const toSave = (): Pick<GenshinSave, "clearedDomains"> => ({ clearedDomains: [...clearedDomainIds.value] });
  register(toSave);
  return { clearedDomainIds, start, stop };
});
