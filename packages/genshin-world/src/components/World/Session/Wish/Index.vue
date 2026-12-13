<script setup lang="ts">
import WishScreen from "#src/components/Wish/Screen/Index.vue";
import { useWorldScreenContext } from "#src/composables/useWorldScreenContext";
import { useWorldWishStore } from "#src/store/economy/wish";
import { useWorldTrialsStore } from "#src/store/encounters/trials";
import { useWorldConstellationsStore } from "#src/store/progression/constellations";
import { useWorldPartyStore } from "#src/store/progression/party";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldTablesStore } from "#src/store/session/tables";
import { storeToRefs } from "pinia";

// The wish counters are the wish store's, the roster the party's, and the bag and the wallet the session's. The wish
// Schedule and the trials are read as the screen opens, and the
// Stella Fortuna each character holds is the constellations'
const worldWishStore = useWorldWishStore();
const { characterCopyCountMap, wishHistory, wishPityMap } = storeToRefs(worldWishStore);
const worldPartyStore = useWorldPartyStore();
const { characters } = storeToRefs(worldPartyStore);
const worldConstellationsStore = useWorldConstellationsStore();
const { characterIdStellaFortunaNameTextIdMap } = storeToRefs(worldConstellationsStore);
// The character trials, each offered on the banner whose featured five-star is its character
const worldTrialsStore = useWorldTrialsStore();
const { trials } = storeToRefs(worldTrialsStore);
const { openTrial } = worldTrialsStore;
const { closeScreen, records } = useWorldScreenContext();
const worldSessionStore = useWorldSessionStore();
const worldTablesStore = useWorldTablesStore();
const { getWorldNow, setInventory } = worldSessionStore;
const { gameText, itemRooms, nameText, statTables } = storeToRefs(worldTablesStore);
const { inventory, wallet, worldNow } = storeToRefs(worldSessionStore);
</script>

<template>
  <WishScreen
    v-if="records.wishSchedule && records.characterTrials"
    v-model:character-copy-count-map="characterCopyCountMap"
    v-model:characters="characters"
    v-model:pity-map="wishPityMap"
    v-model:wish-history="wishHistory"
    v-model:wallet="wallet"
    :character-id-stella-fortuna-name-text-id-map
    :game-text
    :get-world-now
    :inventory
    :item-rooms
    :name-text
    :now="worldNow"
    :stat-tables
    :trials
    :wish-schedule="records.wishSchedule"
    @close="closeScreen()"
    @start-trial="(trial) => openTrial(trial)"
    @update:inventory="(nextInventory) => setInventory(nextInventory)"
  />
</template>
