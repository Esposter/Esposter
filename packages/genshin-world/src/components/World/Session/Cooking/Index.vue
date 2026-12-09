<script setup lang="ts">
import ProcessingScreen from "#src/components/Cooking/Processing/Index.vue";
import CookingScreen from "#src/components/Cooking/Screen/Index.vue";
import { ScreenKind } from "#src/models/screen/ScreenKind";
import { useWorldCookingStore } from "#src/store/cooking";
import { useWorldPartyStore } from "#src/store/party";
import { useWorldRecordsStore } from "#src/store/records";
import { useWorldScreenStore } from "#src/store/screen";
import { useWorldSessionStore } from "#src/store/session";
import { storeToRefs } from "pinia";

interface Props {
  // The world's seeded random source, which the dish's quality and the talent's roll draw from
  random: () => number;
}

const { random } = defineProps<Props>();
// The stove's cooking screen and the processing bench's screen, opened over the world. The recipes, the progress and the
// Jobs are the cooking store's, whose recipes are read once the world is ready, the talents are the records' read as the
// Screens open, and the bag is the session's
const worldCookingStore = useWorldCookingStore();
const { cookingProgress, cookingRecipe, openCookingRecipes, processingJobs } = storeToRefs(worldCookingStore);
const worldPartyStore = useWorldPartyStore();
const { activeCharacterId } = storeToRefs(worldPartyStore);
const worldRecordsStore = useWorldRecordsStore();
const { records } = storeToRefs(worldRecordsStore);
const worldScreenStore = useWorldScreenStore();
const { closeScreen } = worldScreenStore;
const { screenKind } = storeToRefs(worldScreenStore);
const worldSessionStore = useWorldSessionStore();
const { getWorldNow, setInventory } = worldSessionStore;
const { gameText, inventory, itemRooms, materialDataMap, nameText } = storeToRefs(worldSessionStore);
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
    :random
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
