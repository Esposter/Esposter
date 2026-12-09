import type { ShopPurchase } from "#src/models/shop/ShopPurchase";

import { defineStore } from "pinia";
import { shallowRef } from "vue";

// The vendor the shop screen sells from, which the talk or the Tubby that opens the shop sets, and the purchases the
// Player has made at each shop the save holds. The session starts it with the saved purchases and stops it as it
// Unmounts
export const useWorldShopStore = defineStore("world/shop", () => {
  const shopId = shallowRef(0);
  const shopPurchases = shallowRef<ShopPurchase[]>([]);
  const setShopId = (nextShopId: number) => {
    shopId.value = nextShopId;
  };
  const start = (savedShopPurchases: ShopPurchase[]) => {
    shopPurchases.value = savedShopPurchases;
  };
  const stop = () => {
    shopId.value = 0;
    shopPurchases.value = [];
  };

  return { setShopId, shopId, shopPurchases, start, stop };
});
