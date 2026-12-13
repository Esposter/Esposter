<script setup lang="ts">
import ExpeditionLoader from "#src/components/Expedition/Loader/Index.vue";
import { ScreenKind } from "#src/models/screen/ScreenKind";
import { useWorldCombatStore } from "#src/store/encounters/combat";
import { useWorldAdventureRankStore } from "#src/store/progression/adventureRank";
import { useWorldExpeditionStore } from "#src/store/progression/expedition";
import { useWorldScreenStore } from "#src/store/session/screen";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldTablesStore } from "#src/store/session/tables";
import { useWorldStatuesStore } from "#src/store/world/statues";
import { storeToRefs } from "pinia";

const worldExpeditionStore = useWorldExpeditionStore();
const { characterPassiveGroupIdMap, downCharacterIds, expeditionCharacters, expeditions } =
  storeToRefs(worldExpeditionStore);
const worldAdventureRankStore = useWorldAdventureRankStore();
const { completedMainQuestIds, rank } = storeToRefs(worldAdventureRankStore);
const worldCombatStore = useWorldCombatStore();
const { kitContext } = worldCombatStore;
const worldScreenStore = useWorldScreenStore();
const { screenKind } = storeToRefs(worldScreenStore);
const { closeScreen } = worldScreenStore;
const worldSessionStore = useWorldSessionStore();
const { inventory, wallet, worldNow } = storeToRefs(worldSessionStore);
const { setInventory, setWallet } = worldSessionStore;
const worldStatuesStore = useWorldStatuesStore();
const { regionStatueProgressMap } = storeToRefs(worldStatuesStore);
const worldTablesStore = useWorldTablesStore();
const { gameDataBaseUrl, gameText, itemRooms, materialDataMap, nameText } = storeToRefs(worldTablesStore);
</script>

<template>
  <ExpeditionLoader
    v-if="screenKind === ScreenKind.Expedition"
    v-model:expeditions="expeditions"
    :adventure-rank="rank"
    :characters="expeditionCharacters"
    :character-passive-group-id-map
    :completed-quest-ids="completedMainQuestIds"
    :down-character-ids
    :game-data-base-url
    :game-text
    :inventory
    :item-rooms
    :material-data-map
    :name-text
    :now="worldNow"
    :random="kitContext.random"
    :region-statue-progress-map
    :wallet
    @close="closeScreen()"
    @update:inventory="(nextInventory) => setInventory(nextInventory)"
    @update:wallet="(nextWallet) => setWallet(nextWallet)"
  />
</template>
