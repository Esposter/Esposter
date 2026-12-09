<script setup lang="ts">
import type { WorldTables } from "#src/models/world/WorldTables";

import PaimonsBargainsScreen from "#src/components/PaimonsBargains/Screen/Index.vue";
import { PAIMON_BARGAINS_SHOP_ID } from "#src/services/shop/constants";
import { useWorldAdventureRankStore } from "#src/store/adventureRank";
import { useWorldPartyStore } from "#src/store/party";
import { useWorldRecordsStore } from "#src/store/records";
import { useWorldScreenStore } from "#src/store/screen";
import { useWorldSessionStore } from "#src/store/session";
import { useWorldShopStore } from "#src/store/shop";
import { storeToRefs } from "pinia";

interface Props {
  // The game's stat tables, which the screen reads the characters' and the weapons' data from
  statTables: WorldTables["statTables"];
}

const { statTables } = defineProps<Props>();
// Paimon's Bargains, the one shop the menu opens. Its purchases are the shop's, its characters the party's, and the
// Bag and the wallet are the session's
const worldShopStore = useWorldShopStore();
const { shopPurchases } = storeToRefs(worldShopStore);
const worldAdventureRankStore = useWorldAdventureRankStore();
const { rank } = storeToRefs(worldAdventureRankStore);
const worldPartyStore = useWorldPartyStore();
const { characters } = storeToRefs(worldPartyStore);
const worldRecordsStore = useWorldRecordsStore();
const { records } = storeToRefs(worldRecordsStore);
const worldScreenStore = useWorldScreenStore();
const { closeScreen } = worldScreenStore;
const worldSessionStore = useWorldSessionStore();
const { getWorldNow, setInventory, setWallet } = worldSessionStore;
const { gameText, inventory, itemRooms, materialDataMap, nameText, wallet, worldNow } = storeToRefs(worldSessionStore);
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
