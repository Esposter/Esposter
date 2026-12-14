<script setup lang="ts">
import { useWorldPickupsStore } from "#src/store/gathering/pickups";
import { GAME_CREAM } from "genshin-interface/constants";
import { storeToRefs } from "pinia";

const worldPickupsStore = useWorldPickupsStore();
const { bagFullHint } = storeToRefs(worldPickupsStore);
</script>

<template>
  <p v-if="bagFullHint" class="bag-full-hint">{{ bagFullHint }}</p>
</template>

<style scoped>
/* Provisional: where the game's hint sits and how long it stays wait on the bag-full hint clip in the roadmap's
   References sought list, of the English client at 1080 high */
.bag-full-hint {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  margin: 0;
  color: v-bind(GAME_CREAM);
  text-shadow: 0 0 0.25rem rgb(0 0 0 / 0.8);
}
</style>
