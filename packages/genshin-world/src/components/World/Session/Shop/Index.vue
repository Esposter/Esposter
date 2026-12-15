<script setup lang="ts">
import ShopScreen from "#src/components/Shop/Screen/Index.vue";
import { useWorldScreenContext } from "#src/composables/world/session/useWorldScreenContext";
import { ScreenKind } from "#src/models/screen/ScreenKind";
import { useWorldShopStore } from "#src/store/economy/shop";
import { useWorldAdventureRankStore } from "#src/store/progression/adventureRank";
import { useWorldReputationStore } from "#src/store/progression/reputation";
import { storeToRefs } from "pinia";

// The vendor's shop, opened over the world by a talk with a vendor or the Tubby. Its goods are the records, the vendor
// And the purchases are the shop's, and the bag and the wallet are the session's
const worldShopStore = useWorldShopStore();
const { shopId, shopPurchases } = storeToRefs(worldShopStore);
const worldAdventureRankStore = useWorldAdventureRankStore();
const { rank } = storeToRefs(worldAdventureRankStore);
const worldReputationStore = useWorldReputationStore();
const { reputation } = storeToRefs(worldReputationStore);
const {
  closeScreen,
  gameText,
  getWorldNow,
  inventory,
  itemRooms,
  materialDataMap,
  nameText,
  records,
  screenKind,
  setInventory,
  setWallet,
  wallet,
  worldNow,
} = useWorldScreenContext();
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
