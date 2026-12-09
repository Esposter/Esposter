import { defineStore } from "pinia";
import { shallowRef } from "vue";

// Whether the Time screen's weather control restores the Inazuma storms, which the world starts with lifted. The session
// Stops it as it unmounts, so a second session starts with the storms lifted again
export const useWorldWeatherStore = defineStore("world/weather", () => {
  const isStormRestored = shallowRef(false);
  const stop = () => {
    isStormRestored.value = false;
  };

  return { isStormRestored, stop };
});
