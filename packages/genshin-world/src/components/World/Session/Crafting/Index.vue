<script setup lang="ts">
import CraftingScreen from "#src/components/Crafting/Screen/Index.vue";
import { useWorldScreenContext } from "#src/composables/world/session/useWorldScreenContext";
import { ScreenKind } from "#src/models/screen/ScreenKind";
import { computeCraftingCrafters } from "#src/services/crafting/computeCraftingCrafters";
import { useWorldCraftingStore } from "#src/store/economy/crafting";
import { useWorldCombatStore } from "#src/store/encounters/combat";
import { useWorldAdventureRankStore } from "#src/store/progression/adventureRank";
import { useWorldPartyStore } from "#src/store/progression/party";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldTablesStore } from "#src/store/session/tables";
import { storeToRefs } from "pinia";
import { computed } from "vue";

interface Props {
  // A character's name in the reader's language, which each crafter is named by
  getCharacterName: (characterId: number) => string;
}

const { getCharacterName } = defineProps<Props>();
// The world's seeded random source, which each craft's talent draws from, is the combat kit's random
const worldCombatStore = useWorldCombatStore();
const { kitContext } = worldCombatStore;
// The bench's progress and its counts are the crafting store's, the party's crafters are the party's, and the rank, the
// Recipes and the bag are read as the bench opens
const worldCraftingStore = useWorldCraftingStore();
const { craftedCountMap, craftingProgress } = storeToRefs(worldCraftingStore);
const worldAdventureRankStore = useWorldAdventureRankStore();
const { rank } = storeToRefs(worldAdventureRankStore);
const worldPartyStore = useWorldPartyStore();
const { activeCharacterId, deployedCharacterIds } = storeToRefs(worldPartyStore);
const { closeScreen, records, screenKind } = useWorldScreenContext();
const worldSessionStore = useWorldSessionStore();
const worldTablesStore = useWorldTablesStore();
const { events, getWorldNow, setInventory, setWallet } = worldSessionStore;
const {
  artifactMainAffixPools,
  artifactRarityDataMap,
  gameText,
  itemRooms,
  materialDataMap,
  nameText,
  reliquaryPieceEntryMap,
  reliquarySets,
  resinParam,
  statTables,
} = storeToRefs(worldTablesStore);
// The tables the Mystic Offering rolls its strongbox's artifact from, the same ones the chests draw from
const artifactDropTables = {
  artifactMainAffixPools: artifactMainAffixPools.value,
  artifactRarityDataMap: artifactRarityDataMap.value,
  reliquarySets: reliquarySets.value,
};
const { inventory, wallet, worldNow } = storeToRefs(worldSessionStore);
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
    :artifact-drop-tables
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
    :random="kitContext.random"
    :recipes="records.craftingRecipes"
    :reliquary-piece-entry-map
    :resin-param
    :strongboxes="records.craftingStrongboxes"
    :wallet
    :weapon-data-map="statTables.weaponDataMap"
    @achievement-events="(achievementEvents) => events.emit('achievementEvents', achievementEvents)"
    @close="closeScreen()"
    @update:inventory="(nextInventory) => setInventory(nextInventory)"
    @update:wallet="(nextWallet) => setWallet(nextWallet)"
  />
</template>
