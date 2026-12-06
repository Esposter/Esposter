import { defineStore } from "pinia";
import { ref } from "vue";

export const useInputStore = defineStore("phaser/input", () => {
  const isInputActive = ref(false);
  return { isInputActive };
});
