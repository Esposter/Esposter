import type { GenshinSave } from "#src/models/save/GenshinSave";
import type { ShopPurchase } from "#src/models/shop/ShopPurchase";

import { toShopPurchaseSaves } from "#src/services/save/toShopPurchaseSaves";
import { useWorldSaveStore } from "#src/store/session/save";
import { defineStore } from "pinia";
import { shallowRef } from "vue";

// The vendor the shop screen sells from, which the talk or the Tubby that opens the shop sets, and the purchases the
// Player has made at each shop the save holds. The session starts it with the saved purchases and stops it as it
// Unmounts
export const useWorldShopStore = defineStore("world/shop", () => {
  const worldSaveStore = useWorldSaveStore();
  const { register } = worldSaveStore;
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
  // The purchases made at each shop, as the save holds them
  const toSave = (): Pick<GenshinSave, "shopPurchases"> => ({
    shopPurchases: toShopPurchaseSaves(shopPurchases.value),
  });

  register(toSave);
  return { setShopId, shopId, shopPurchases, start, stop };
});
