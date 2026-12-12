<script setup lang="ts">
import ShopScreen from "#src/components/Shop/Screen/Index.vue";
import { ScreenKind } from "#src/models/screen/ScreenKind";
import { useWorldShopStore } from "#src/store/economy/shop";
import { useWorldAdventureRankStore } from "#src/store/progression/adventureRank";
import { useWorldReputationStore } from "#src/store/progression/reputation";
import { useWorldRecordsStore } from "#src/store/session/records";
import { useWorldScreenStore } from "#src/store/session/screen";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldTablesStore } from "#src/store/session/tables";
import { storeToRefs } from "pinia";

// The vendor's shop, opened over the world by a talk with a vendor or the Tubby. Its goods are the records, the vendor
// And the purchases are the shop's, and the bag and the wallet are the session's
const worldShopStore = useWorldShopStore();
const { shopId, shopPurchases } = storeToRefs(worldShopStore);
const worldAdventureRankStore = useWorldAdventureRankStore();
const { rank } = storeToRefs(worldAdventureRankStore);
const worldRecordsStore = useWorldRecordsStore();
const { records } = storeToRefs(worldRecordsStore);
const worldReputationStore = useWorldReputationStore();
const { reputation } = storeToRefs(worldReputationStore);
const worldScreenStore = useWorldScreenStore();
const { closeScreen } = worldScreenStore;
const { screenKind } = storeToRefs(worldScreenStore);
const worldSessionStore = useWorldSessionStore();
const worldTablesStore = useWorldTablesStore();
const { getWorldNow, setInventory, setWallet } = worldSessionStore;
const { gameText, itemRooms, materialDataMap, nameText } = storeToRefs(worldTablesStore);
const { inventory, wallet, worldNow } = storeToRefs(worldSessionStore);
</script>

<template>
  <ShopScreen
    v-if="screenKind === ScreenKind.Shop && records.shopIdShopGoodMap"
    v-model:purchases="shopPurchases"
    :adventure-rank="rank"
    :game-text
    :get-world-now
    :goods="records.shopIdShopGoodMap.get(shopId) ?? []"
    :inventory
    :item-rooms
    :material-data-map
    :name-text
    :now="worldNow"
    :reputation-level="reputation.level"
    :shop-id
    :wallet
    @close="closeScreen()"
    @update:inventory="(nextInventory) => setInventory(nextInventory)"
    @update:wallet="(nextWallet) => setWallet(nextWallet)"
  />
</template>
