import type { Types } from "phaser";

import { defineStore } from "pinia";
import { ref } from "vue";

export const useTextStore = defineStore("phaser/text", () => {
  const defaultTextStyle = ref<Types.GameObjects.Text.TextStyle>();
  return { defaultTextStyle };
});
