<script setup lang="ts">
import type { WorldTables } from "#src/models/world/WorldTables";

import PaimonsBargainsScreen from "#src/components/PaimonsBargains/Screen/Index.vue";
import { useWorldScreenContext } from "#src/composables/useWorldScreenContext";
import { PAIMON_BARGAINS_SHOP_ID } from "#src/services/shop/constants";
import { useWorldShopStore } from "#src/store/economy/shop";
import { useWorldAdventureRankStore } from "#src/store/progression/adventureRank";
import { useWorldPartyStore } from "#src/store/progression/party";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldTablesStore } from "#src/store/session/tables";
import { storeToRefs } from "pinia";

interface Props {
  // The game's stat tables, which the screen reads the characters' and the weapons' data from
  statTables: WorldTables["statTables"];
}

defineProps<Props>();
// Paimon's Bargains, the one shop the menu opens. Its purchases are the shop's, its characters the party's, and the
// Bag and the wallet are the session's
const worldShopStore = useWorldShopStore();
const { shopPurchases } = storeToRefs(worldShopStore);
const worldAdventureRankStore = useWorldAdventureRankStore();
const { rank } = storeToRefs(worldAdventureRankStore);
const worldPartyStore = useWorldPartyStore();
const { characters } = storeToRefs(worldPartyStore);
const { closeScreen, records } = useWorldScreenContext();
const worldSessionStore = useWorldSessionStore();
const worldTablesStore = useWorldTablesStore();
const { getWorldNow, setInventory, setWallet } = worldSessionStore;
const { gameText, itemRooms, materialDataMap, nameText } = storeToRefs(worldTablesStore);
const { inventory, wallet, worldNow } = storeToRefs(worldSessionStore);
</script>

<template>
  <PaimonsBargainsScreen
    v-if="records.shopIdShopGoodMap && records.paimonsBargainsRotation"
    v-model:characters="characters"
    v-model:purchases="shopPurchases"
    :adventure-rank="rank"
    :character-data-map="statTables.characterDataMap"
    :game-text
    :get-world-now
    :goods="records.shopIdShopGoodMap?.get(PAIMON_BARGAINS_SHOP_ID) ?? []"
    :inventory
    :item-rooms
    :material-data-map
    :name-text
    :now="worldNow"
    :rotation="records.paimonsBargainsRotation"
    :wallet
    :weapon-data-map="statTables.weaponDataMap"
    @close="closeScreen()"
    @update:inventory="(nextInventory) => setInventory(nextInventory)"
    @update:wallet="(nextWallet) => setWallet(nextWallet)"
  />
</template>
