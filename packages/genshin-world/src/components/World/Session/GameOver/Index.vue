<script setup lang="ts">
import GameOverScreen from "#src/components/GameOver/Index.vue";
import { useWorldScreenContext } from "#src/composables/world/session/useWorldScreenContext";
import { ScreenKind } from "#src/models/screen/ScreenKind";
import { useWorldCombatStore } from "#src/store/encounters/combat";

const worldCombatStore = useWorldCombatStore();
const { reviveFallenParty } = worldCombatStore;
const { closeScreen, gameText, screenKind } = useWorldScreenContext();
</script>

<template>
  <GameOverScreen
    v-if="screenKind === ScreenKind.GameOver"
    :game-text
    @revive="
      reviveFallenParty();
      closeScreen();
    "
  />
</template>
