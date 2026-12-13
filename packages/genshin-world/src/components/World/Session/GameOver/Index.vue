<script setup lang="ts">
import GameOverScreen from "#src/components/GameOver/Index.vue";
import { ScreenKind } from "#src/models/screen/ScreenKind";
import { useWorldCombatStore } from "#src/store/encounters/combat";
import { useWorldScreenStore } from "#src/store/session/screen";
import { useWorldTablesStore } from "#src/store/session/tables";
import { storeToRefs } from "pinia";

const worldCombatStore = useWorldCombatStore();
const { reviveFallenParty } = worldCombatStore;
const worldScreenStore = useWorldScreenStore();
const { screenKind } = storeToRefs(worldScreenStore);
const { closeScreen } = worldScreenStore;
const worldTablesStore = useWorldTablesStore();
const { gameText } = storeToRefs(worldTablesStore);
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
