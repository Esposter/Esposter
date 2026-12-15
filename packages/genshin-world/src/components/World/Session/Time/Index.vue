<script setup lang="ts">
import type WorldWindrise from "#src/components/World/Windrise/Index.vue";

import MenuTime from "#src/components/Menu/Time/Index.vue";
import { useWorldScreenContext } from "#src/composables/world/session/useWorldScreenContext";
import { useWorldWeatherStore } from "#src/store/world/weather";
import { storeToRefs } from "pinia";

interface Props {
  // The Windrise scene, whose game clock the screen shows the hour of
  windrise: InstanceType<typeof WorldWindrise>;
}

defineProps<Props>();
// The Time screen dials the hour and confirming sets the world's clock to it, from which the world runs on. The
// Confirmed minutes are the host's to set, and the screen closes once they are
const emit = defineEmits<{ confirm: [minutes: number] }>();
// Whether the weather control restores the Inazuma storms, which the world starts with lifted
const worldWeatherStore = useWorldWeatherStore();
const { isStormRestored } = storeToRefs(worldWeatherStore);
const { closeScreen, gameText } = useWorldScreenContext();
</script>

<template>
  <MenuTime
    v-model:is-storm-restored="isStormRestored"
    :clock-minutes="windrise.gameClock.minutes"
    :game-text
    @close="closeScreen()"
    @confirm="(minutes) => {
      emit('confirm', minutes);
      closeScreen();
    }"
  />
</template>
