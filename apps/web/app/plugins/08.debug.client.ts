import { parseDebugChannels } from "#src/services/debug/parseDebugChannels";
import { useDebugStore } from "#src/store/debug";

// A `?debug=` on the address replaces the channels switched on, and the store keeps them for the reloads after it
export default defineNuxtPlugin(() => {
  const debugParameter = useRequestURL().searchParams.get("debug");
  if (debugParameter === null) return;

  const debugStore = useDebugStore();
  const { setChannels } = debugStore;
  setChannels(parseDebugChannels(debugParameter.split(",")));
});
