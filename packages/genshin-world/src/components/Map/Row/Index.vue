<script setup lang="ts">
import { GameButton, GameButtonKind } from "genshin-interface";

interface Props {
  // What the row's second line says of the place, such as the kind of landmark it is
  detail?: string | undefined;
  // The place the row is of
  name: string;
}

defineProps<Props>();
const emit = defineEmits<{ select: [] }>();
</script>

<template>
  <!-- One place in a list of the map's: a landmark in the jump list or under a press, or a region -->
  <GameButton class="row" :kind="GameButtonKind.Row" tip="" @click="emit('select')">
    <span>{{ name }}</span>
    <span v-if="detail" class="detail">{{ detail }}</span>
  </GameButton>
</template>

<style scoped>
.row {
  display: flex;
  width: 100%;
  flex-direction: column;
  padding: calc(var(--unit) * 12) calc(var(--unit) * 16);
  border-radius: calc(var(--unit) * 8);
  background: rgb(255 255 255 / 0.08);
  color: inherit;
  font-size: calc(var(--unit) * 24);
  text-align: start;
}

.detail {
  font-size: calc(var(--unit) * 18);
  opacity: 0.7;
}
</style>
