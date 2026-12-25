<script setup lang="ts">
import PaimonsBargainsScreen from "#src/components/PaimonsBargains/Screen/Index.vue";
import { useWorldScreenContext } from "#src/composables/world/session/useWorldScreenContext";
import { PAIMON_BARGAINS_SHOP_ID } from "#src/services/shop/constants";
import { useWorldShopStore } from "#src/store/economy/shop";
import { useWorldAdventureRankStore } from "#src/store/progression/adventureRank";
import { useWorldPartyStore } from "#src/store/progression/party";
import { useWorldTablesStore } from "#src/store/session/tables";
import { useWorldWeaponArtStore } from "#src/store/session/weaponArt";
import { storeToRefs } from "pinia";

// Paimon's Bargains, the one shop the menu opens. Its purchases are the shop's, its characters the party's, and the
// Bag and the wallet are the session's
const worldShopStore = useWorldShopStore();
const { shopPurchases } = storeToRefs(worldShopStore);
const worldAdventureRankStore = useWorldAdventureRankStore();
const { rank } = storeToRefs(worldAdventureRankStore);
const worldPartyStore = useWorldPartyStore();
const { characters } = storeToRefs(worldPartyStore);
const worldTablesStore = useWorldTablesStore();
const { statTables } = storeToRefs(worldTablesStore);
const worldWeaponArtStore = useWorldWeaponArtStore();
const { weaponIdArtMap } = storeToRefs(worldWeaponArtStore);
const {
  closeScreen,
  gameText,
  getWorldNow,
  inventory,
  itemRooms,
  materialDataMap,
  nameText,
  records,
  setInventory,
  setWallet,
  wallet,
  worldNow,
} = useWorldScreenContext();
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
    :weapon-id-art-map
    @close="closeScreen()"
    @update:inventory="(nextInventory) => setInventory(nextInventory)"
    @update:wallet="(nextWallet) => setWallet(nextWallet)"
  />
</template>
