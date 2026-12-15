<script setup lang="ts">
import ProcessingScreen from "#src/components/Cooking/Processing/Index.vue";
import CookingScreen from "#src/components/Cooking/Screen/Index.vue";
import { useWorldScreenContext } from "#src/composables/world/session/useWorldScreenContext";
import { ScreenKind } from "#src/models/screen/ScreenKind";
import { useWorldCookingStore } from "#src/store/economy/cooking";
import { useWorldCombatStore } from "#src/store/encounters/combat";
import { useWorldPartyStore } from "#src/store/progression/party";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldTablesStore } from "#src/store/session/tables";
import { storeToRefs } from "pinia";

// The world's seeded random source, which the dish's quality and the talent's roll draw from, is the kit's random
const worldCombatStore = useWorldCombatStore();
const { kitContext } = worldCombatStore;
// The stove's cooking screen and the processing bench's screen, opened over the world. The recipes, the progress
// And the jobs are the cooking store's, whose recipes are read once the world is ready, the talents are the records'
// Read as the screens open, and the bag is the session's
const worldCookingStore = useWorldCookingStore();
const { cookingProgress, cookingRecipe, openCookingRecipes, processingJobs } = storeToRefs(worldCookingStore);
const worldPartyStore = useWorldPartyStore();
const { activeCharacterId } = storeToRefs(worldPartyStore);
const { closeScreen, records, screenKind } = useWorldScreenContext();
const worldSessionStore = useWorldSessionStore();
const worldTablesStore = useWorldTablesStore();
const { getWorldNow, setInventory } = worldSessionStore;
const { gameText, itemRooms, materialDataMap, nameText } = storeToRefs(worldTablesStore);
const { inventory } = storeToRefs(worldSessionStore);
</script>

<template>
  <CookingScreen
    v-if="screenKind === ScreenKind.Cooking && cookingRecipe && records.cookingTalents"
    v-model:progress="cookingProgress"
    v-model:recipe="cookingRecipe"
    :avatar-id="activeCharacterId"
    :game-text
    :inventory
    :item-rooms
    :material-data-map
    :name-text
    :random="kitContext.random"
    :recipes="openCookingRecipes"
    :talent="records.cookingTalents[activeCharacterId]"
    @close="closeScreen()"
    @update:inventory="(nextInventory) => setInventory(nextInventory)"
  />
  <ProcessingScreen
    v-if="screenKind === ScreenKind.Processing && records.processingRecipes"
    v-model:jobs="processingJobs"
    :game-text
    :inventory
    :item-rooms
    :material-data-map
    :name-text
    :now="getWorldNow"
    :recipes="records.processingRecipes"
    @close="closeScreen()"
    @update:inventory="(nextInventory) => setInventory(nextInventory)"
  />
</template>
