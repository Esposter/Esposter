<script setup lang="ts">
import type { WorldTables } from "#src/models/world/WorldTables";

import ForgeScreen from "#src/components/Forge/Screen/Index.vue";
import { useWorldScreenContext } from "#src/composables/useWorldScreenContext";
import { ScreenKind } from "#src/models/screen/ScreenKind";
import { useWorldForgeStore } from "#src/store/economy/forge";
import { useWorldAdventureRankStore } from "#src/store/progression/adventureRank";
import { useWorldPartyStore } from "#src/store/progression/party";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldTablesStore } from "#src/store/session/tables";
import { storeToRefs } from "pinia";

interface Props extends Pick<WorldTables, "resinParam" | "statTables"> {
  // The world's seeded random source, which each forged item's talent draws from
  random: () => number;
}

defineProps<Props>();
const worldForgeStore = useWorldForgeStore();
const { forgeAmount, forgeDefinitions, forgeNow, forgeProgress, forgeRecipeId, forgeRecipes, forgeTab, forgeWeapons } =
  storeToRefs(worldForgeStore);
const worldAdventureRankStore = useWorldAdventureRankStore();
const { rank } = storeToRefs(worldAdventureRankStore);
const { gainWorldAdventureExp } = worldAdventureRankStore;
const worldPartyStore = useWorldPartyStore();
const { deployedCharacterIds } = storeToRefs(worldPartyStore);
const { closeScreen, records, screenKind } = useWorldScreenContext();
const worldSessionStore = useWorldSessionStore();
const worldTablesStore = useWorldTablesStore();
const { events, setInventory, setWallet } = worldSessionStore;
const { gameText, itemRooms, materialDataMap, nameText } = storeToRefs(worldTablesStore);
const { inventory, wallet } = storeToRefs(worldSessionStore);
</script>

<template>
  <ForgeScreen
    v-if="screenKind === ScreenKind.Forge && records.forgeDailyPointCap && records.forgeRecipes && records.forgeTalents"
    v-model:amount="forgeAmount"
    v-model:progress="forgeProgress"
    v-model:recipe-id="forgeRecipeId"
    v-model:tab="forgeTab"
    :adventure-rank="rank"
    :daily-point-cap="records.forgeDailyPointCap"
    :definitions="forgeDefinitions"
    :forge-queue-player-levels="statTables.forgeQueuePlayerLevels"
    :forge-talents="records.forgeTalents"
    :game-text
    :inventory
    :is-in-realm="false"
    :item-rooms
    :material-data-map
    :names="nameText"
    :now="forgeNow"
    :party-character-ids="deployedCharacterIds"
    :random
    :recipes="forgeRecipes"
    :resin-param
    :wallet
    :weapons="forgeWeapons"
    @achievement-events="(achievementEvents) => events.emit('achievementEvents', achievementEvents)"
    @close="closeScreen()"
    @gain-adventure-exp="(amount) => gainWorldAdventureExp(amount)"
    @update:inventory="(nextInventory) => setInventory(nextInventory)"
    @update:wallet="(nextWallet) => setWallet(nextWallet)"
  />
</template>
