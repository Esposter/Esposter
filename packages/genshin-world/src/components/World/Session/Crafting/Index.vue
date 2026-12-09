<script setup lang="ts">
import type { WorldTables } from "#src/models/world/WorldTables";

import CraftingScreen from "#src/components/Crafting/Screen/Index.vue";
import { ScreenKind } from "#src/models/screen/ScreenKind";
import { computeCraftingCrafters } from "#src/services/crafting/computeCraftingCrafters";
import { useWorldAdventureRankStore } from "#src/store/adventureRank";
import { useWorldCraftingStore } from "#src/store/crafting";
import { useWorldPartyStore } from "#src/store/party";
import { useWorldRecordsStore } from "#src/store/records";
import { useWorldScreenStore } from "#src/store/screen";
import { useWorldSessionStore } from "#src/store/session";
import { storeToRefs } from "pinia";
import { computed } from "vue";

interface Props extends Pick<
  WorldTables,
  | "artifactMainAffixPools"
  | "artifactRarityDataMap"
  | "reliquaryPieceEntryMap"
  | "reliquarySets"
  | "resinParam"
  | "statTables"
> {
  // A character's name in the reader's language, which each crafter is named by
  getCharacterName: (characterId: number) => string;
  // The world's seeded random source, which each craft's talent draws from
  random: () => number;
}

const {
  artifactMainAffixPools,
  artifactRarityDataMap,
  getCharacterName,
  random,
  reliquaryPieceEntryMap,
  reliquarySets,
  resinParam,
  statTables,
} = defineProps<Props>();
// The tables the Mystic Offering rolls its strongbox's artifact from, the same ones the chests draw from
const artifactDropTables = { artifactMainAffixPools, artifactRarityDataMap, reliquarySets };
// The bench's progress and its counts are the crafting store's, the party's crafters are the party's, and the rank, the
// Recipes and the bag are read as the bench opens
const worldCraftingStore = useWorldCraftingStore();
const { craftedCountMap, craftingProgress } = storeToRefs(worldCraftingStore);
const worldAdventureRankStore = useWorldAdventureRankStore();
const { rank } = storeToRefs(worldAdventureRankStore);
const worldPartyStore = useWorldPartyStore();
const { activeCharacterId, deployedCharacterIds } = storeToRefs(worldPartyStore);
const worldRecordsStore = useWorldRecordsStore();
const { records } = storeToRefs(worldRecordsStore);
const worldScreenStore = useWorldScreenStore();
const { closeScreen } = worldScreenStore;
const { screenKind } = storeToRefs(worldScreenStore);
const worldSessionStore = useWorldSessionStore();
const { events, getWorldNow, setInventory, setWallet } = worldSessionStore;
const { gameText, inventory, itemRooms, materialDataMap, nameText, wallet, worldNow } = storeToRefs(worldSessionStore);
// The party's crafters, each named by the game's text, and the one on the field, who is picked as the bench opens
const crafting = computed(() =>
  computeCraftingCrafters(deployedCharacterIds.value, activeCharacterId.value, getCharacterName),
);
</script>

<template>
  <CraftingScreen
    v-if="screenKind === ScreenKind.Crafting && records.craftingRecipes && records.craftingStrongboxes"
    v-model:crafted-count-map="craftedCountMap"
    :adventure-rank="rank"
    :artifact-drop-tables="artifactDropTables"
    :crafters="crafting.crafters"
    :game-text
    :get-world-now
    :initial-crafter-id="crafting.crafterId"
    :inventory
    :item-rooms
    :material-data-map
    :name-text
    :now="worldNow"
    :progress="craftingProgress"
    :random
    :recipes="records.craftingRecipes"
    :reliquary-piece-entry-map="reliquaryPieceEntryMap"
    :resin-param="resinParam"
    :strongboxes="records.craftingStrongboxes"
    :wallet
    :weapon-data-map="statTables.weaponDataMap"
    @achievement-events="(achievementEvents) => events.emit('achievementEvents', achievementEvents)"
    @close="closeScreen()"
    @update:inventory="(nextInventory) => setInventory(nextInventory)"
    @update:wallet="(nextWallet) => setWallet(nextWallet)"
  />
</template>
