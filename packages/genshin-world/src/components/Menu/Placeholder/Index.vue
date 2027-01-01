<script setup lang="ts">
import type { GameText } from "genshin-text";

import { GameButton, GameButtonKind, GameScreen, LoadingSpinner } from "genshin-interface";
import { GAME_CREAM } from "genshin-interface/constants";
import { GameTextKey } from "genshin-text";
import { onMounted, useTemplateRef } from "vue";

interface Props {
  gameText: GameText;
  // An unbuilt screen shows its title. A screen waiting on data shows the loading mark instead.
  title?: string;
}

defineProps<Props>();
const emit = defineEmits<{ close: [] }>();
const backButton = useTemplateRef("backButton");
// The screen is a dialog over the world, so focus starts inside it
onMounted(() => {
  backButton.value?.focus();
});
</script>

<template>
  <GameScreen
    class="menu-placeholder"
    role="dialog"
    aria-modal="true"
    :aria-label="title ?? gameText[GameTextKey.Loading]"
  >
    <LoadingSpinner v-if="title === undefined" :label="gameText[GameTextKey.Loading]" />
    <p v-else class="title" role="heading" aria-level="2">{{ title }}</p>
    <GameButton ref="backButton" class="back" :kind="GameButtonKind.Pill" tip="" @click="emit('close')">
      {{ gameText[GameTextKey.Back] }}
    </GameButton>
  </GameScreen>
</template>

<style scoped>
/* Provisional: a placeholder has no screen of the game's to be measured against, so its veil and sizes are the Paimon
   Menu's own provisional ones, and its back is the game's cream pill */
.menu-placeholder {
  display: grid;
  align-content: center;
  justify-items: center;
  gap: calc(var(--unit) * 32);
  background: rgb(20 24 36 / 0.7);
  color: v-bind(GAME_CREAM);
}

.title {
  margin: 0;
  font-size: calc(var(--unit) * 48);
}

.back {
  padding: calc(var(--unit) * 12) calc(var(--unit) * 40);
  font-size: calc(var(--unit) * 26);
}
</style>
