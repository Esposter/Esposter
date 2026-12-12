<script setup lang="ts">
import type { StatTables } from "#src/models/character/StatTables";
import type { Trial } from "#src/models/trial/Trial";

import WishScreen from "#src/components/Wish/Screen/Index.vue";
import { useWorldScreenContext } from "#src/composables/useWorldScreenContext";
import { useWorldWishStore } from "#src/store/economy/wish";
import { useWorldPartyStore } from "#src/store/progression/party";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldTablesStore } from "#src/store/session/tables";
import { storeToRefs } from "pinia";

interface Props {
  // The Stella Fortuna each character holds, by the character's id
  characterIdStellaFortunaNameTextIdMap: ReadonlyMap<number, string>;
  statTables: StatTables;
  // The character trials, each offered on the banner whose featured five-star is its character
  trials: readonly Trial[];
}

defineProps<Props>();
const emit = defineEmits<{ startTrial: [trial: Trial] }>();
// The wish counters are the wish store's, the roster the party's, and the bag and the wallet the session's. The wish
// Schedule and the trials are read as the screen opens
const worldWishStore = useWorldWishStore();
const { characterCopyCountMap, wishHistory, wishPityMap } = storeToRefs(worldWishStore);
const worldPartyStore = useWorldPartyStore();
const { characters } = storeToRefs(worldPartyStore);
const { closeScreen, records } = useWorldScreenContext();
const worldSessionStore = useWorldSessionStore();
const worldTablesStore = useWorldTablesStore();
const { getWorldNow, setInventory } = worldSessionStore;
const { gameText, itemRooms, nameText } = storeToRefs(worldTablesStore);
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
    @start-trial="(trial) => emit('startTrial', trial)"
    @update:inventory="(nextInventory) => setInventory(nextInventory)"
  />
</template>
