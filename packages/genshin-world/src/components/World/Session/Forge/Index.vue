<script setup lang="ts">
import type { WorldTables } from "#src/models/world/WorldTables";

import ForgeScreen from "#src/components/Forge/Screen/Index.vue";
import { ScreenKind } from "#src/models/screen/ScreenKind";
import { FORGE_CLOCK_INTERVAL_MS } from "#src/services/forging/constants";
import { useWorldAdventureRankStore } from "#src/store/adventureRank";
import { useWorldForgeStore } from "#src/store/forge";
import { useWorldPartyStore } from "#src/store/party";
import { useWorldRecordsStore } from "#src/store/records";
import { useWorldScreenStore } from "#src/store/screen";
import { useWorldSessionStore } from "#src/store/session";
import { useIntervalFn } from "@vueuse/core";
import { storeToRefs } from "pinia";

interface Props extends Pick<WorldTables, "resinParam" | "statTables"> {
  // The world's seeded random source, which each forged item's talent draws from
  random: () => number;
}

const { random, resinParam, statTables } = defineProps<Props>();
const worldForgeStore = useWorldForgeStore();
const { forgeAmount, forgeDefinitions, forgeNow, forgeProgress, forgeRecipeId, forgeRecipes, forgeTab, forgeWeapons } =
  storeToRefs(worldForgeStore);
const { setForgeNow } = worldForgeStore;
const worldAdventureRankStore = useWorldAdventureRankStore();
const { rank } = storeToRefs(worldAdventureRankStore);
const { gainWorldAdventureExp } = worldAdventureRankStore;
const worldPartyStore = useWorldPartyStore();
const { deployedCharacterIds } = storeToRefs(worldPartyStore);
const worldRecordsStore = useWorldRecordsStore();
const { records } = storeToRefs(worldRecordsStore);
const worldScreenStore = useWorldScreenStore();
const { closeScreen } = worldScreenStore;
const { screenKind } = storeToRefs(worldScreenStore);
const worldSessionStore = useWorldSessionStore();
const { events, getWorldNow, setInventory, setWallet } = worldSessionStore;
const { gameText, inventory, itemRooms, materialDataMap, nameText, wallet } = storeToRefs(worldSessionStore);
// The forge's clock is read again each interval while the forge screen is open, so its queues' time left moves
useIntervalFn(() => {
  if (screenKind.value === ScreenKind.Forge) setForgeNow(getWorldNow());
}, FORGE_CLOCK_INTERVAL_MS);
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
    :resin-param="resinParam"
    :wallet
    :weapons="forgeWeapons"
    @achievement-events="(achievementEvents) => events.emit('achievementEvents', achievementEvents)"
    @close="closeScreen()"
    @gain-adventure-exp="(amount) => gainWorldAdventureExp(amount)"
    @update:inventory="(nextInventory) => setInventory(nextInventory)"
    @update:wallet="(nextWallet) => setWallet(nextWallet)"
  />
</template>
