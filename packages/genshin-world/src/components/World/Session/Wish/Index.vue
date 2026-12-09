<script setup lang="ts">
import type { StatTables } from "#src/models/character/StatTables";
import type { Trial } from "#src/models/trial/Trial";

import WishScreen from "#src/components/Wish/Screen/Index.vue";
import { useWorldPartyStore } from "#src/store/party";
import { useWorldRecordsStore } from "#src/store/records";
import { useWorldScreenStore } from "#src/store/screen";
import { useWorldSessionStore } from "#src/store/session";
import { useWorldWishStore } from "#src/store/wish";
import { storeToRefs } from "pinia";

interface Props {
  // The Stella Fortuna each character holds, by the character's id
  characterIdStellaFortunaNameTextIdMap: ReadonlyMap<number, string>;
  statTables: StatTables;
  // The character trials, each offered on the banner whose featured five-star is its character
  trials: readonly Trial[];
}

const { characterIdStellaFortunaNameTextIdMap, statTables, trials } = defineProps<Props>();
const emit = defineEmits<{ "start-trial": [trial: Trial] }>();
// The wish counters are the wish store's, the roster the party's, and the bag and the wallet the session's. The wish
// Schedule and the trials are read as the screen opens
const worldWishStore = useWorldWishStore();
const { characterCopyCountMap, wishHistory, wishPityMap } = storeToRefs(worldWishStore);
const worldPartyStore = useWorldPartyStore();
const { characters } = storeToRefs(worldPartyStore);
const worldRecordsStore = useWorldRecordsStore();
const { records } = storeToRefs(worldRecordsStore);
const worldScreenStore = useWorldScreenStore();
const { closeScreen } = worldScreenStore;
const worldSessionStore = useWorldSessionStore();
const { getWorldNow, setInventory } = worldSessionStore;
const { gameText, inventory, itemRooms, nameText, wallet, worldNow } = storeToRefs(worldSessionStore);
</script>

<template>
  <WishScreen
    v-if="records.wishSchedule && records.characterTrials"
    v-model:character-copy-count-map="characterCopyCountMap"
    v-model:characters="characters"
    v-model:pity-map="wishPityMap"
    v-model:wish-history="wishHistory"
    v-model:wallet="wallet"
    :character-id-stella-fortuna-name-text-id-map="characterIdStellaFortunaNameTextIdMap"
    :game-text
    :get-world-now
    :inventory
    :item-rooms
    :name-text="nameText"
    :now="worldNow"
    :stat-tables="statTables"
    :trials
    :wish-schedule="records.wishSchedule"
    @close="closeScreen()"
    @start-trial="(trial) => emit('start-trial', trial)"
    @update:inventory="(nextInventory) => setInventory(nextInventory)"
  />
</template>
