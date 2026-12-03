import type { DebugChannel } from "#src/models/debug/DebugChannel";

import { IS_NUXT_DEVELOPMENT } from "#shared/util/environment/constants";
import { parseDebugChannels } from "#src/services/debug/parseDebugChannels";
import { LocalStorageKey } from "#src/services/shared/LocalStorageKey";

export const useDebugStore = defineStore("debug", () => {
  const storedChannels = useLocalStorage<string[]>(LocalStorageKey.DebugChannels, []);
  // The one place the build is asked: a build that is not Nuxt's development answers no channel, whatever is stored,
  // And a channel the set no longer declares is dropped from what is stored
  const enabledChannels = computed<DebugChannel[]>(() =>
    IS_NUXT_DEVELOPMENT ? parseDebugChannels(storedChannels.value) : [],
  );
  const setChannels = (channels: DebugChannel[]) => {
    if (IS_NUXT_DEVELOPMENT) storedChannels.value = channels;
  };
  return { enabledChannels, setChannels };
});
