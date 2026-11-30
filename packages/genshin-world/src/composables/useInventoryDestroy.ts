import type { Inventory } from "#src/models/inventory/Inventory";
import type { InventoryDestruction } from "#src/models/inventory/InventoryDestruction";
import type { ItemCategoryRoomMap } from "#src/models/inventory/ItemCategoryRoomMap";
import type { MaterialData } from "#src/models/inventory/MaterialData";
import type { Wallet } from "#src/models/inventory/Wallet";
import type { InventoryCell, ItemCategory } from "genshin-interface";
import type { GameText } from "genshin-text";
import type { ComputedRef, MaybeRefOrGetter, Ref } from "vue";

import { checkIsInventoryItemDestroyable } from "#src/services/inventory/checkIsInventoryItemDestroyable";
import { CurrencyGameTextKeyMap } from "#src/services/inventory/CurrencyGameTextKeyMap";
import { destroyInventoryItems } from "#src/services/inventory/destroyInventoryItems";
import { DestroyQuickSelectGameTextKeyMap } from "#src/services/inventory/DestroyQuickSelectGameTextKeyMap";
import { getDestroyReturns } from "#src/services/inventory/getDestroyReturns";
import { getItemDefinition } from "#src/services/inventory/getItemDefinition";
import { getWalletCurrency } from "#src/services/inventory/getWalletCurrency";
import { fillGameTextValues, GameTextKey } from "genshin-text";
import { computed, ref, toValue } from "vue";

interface Options {
  // The open tab's category, which its quick selects are offered for
  category: Ref<ItemCategory>;
  // The open tab's cells, whose destroyable entries a quick select chooses by their rarity
  cells: ComputedRef<InventoryCell[]>;
  // The entries ticked for a destroy, by id, across the bag's tabs until the mode is left
  chosenIds: Ref<string[]>;
  // The game's words in the reader's language
  gameText: MaybeRefOrGetter<GameText>;
  // The bag's items, which the destroy mode counts, names and destroys
  inventory: MaybeRefOrGetter<Inventory>;
  // The rooms each tab is counted against, which a destroy checks the bag is left with room for
  itemRooms: MaybeRefOrGetter<ItemCategoryRoomMap>;
  // The game's material table by item id, which a destroy's returned materials are defined from
  materialDataMap: MaybeRefOrGetter<ReadonlyMap<number, MaterialData>>;
  // The game's names in the reader's language, by their text ids, for the materials a destroy returns
  names: MaybeRefOrGetter<Readonly<Record<string, string>>>;
  // Called with the destruction once the player confirms it
  onDestroy: (destruction: InventoryDestruction) => void;
  wallet: MaybeRefOrGetter<Wallet>;
}

// The bag's destroy mode: the entries chosen for it, the destruction they make and its confirmation
export const useInventoryDestroy = ({
  category,
  cells,
  chosenIds,
  gameText,
  inventory,
  itemRooms,
  materialDataMap,
  names,
  onDestroy,
  wallet,
}: Options) => {
  const isDestroying = ref(false);
  const isConfirming = ref(false);
  // The destroy mode's counts and names: the chosen entries across the bag, and the bag's entries it may destroy
  const destroyableCount = computed(
    () => toValue(inventory).items.filter((item) => checkIsInventoryItemDestroyable(item)).length,
  );
  const destroySelectedLabel = computed(() =>
    fillGameTextValues(
      toValue(gameText)[GameTextKey.InventoryDestroySelected],
      chosenIds.value.length,
      destroyableCount.value,
    ),
  );
  const chosenItems = computed(() => toValue(inventory).items.filter(({ id }) => chosenIds.value.includes(String(id))));
  const chosenNames = computed(() => chosenItems.value.map(({ definition: { name } }) => name));
  // The materials the chosen entries return, each named as the game names it, with its count, summed by material
  const recoveredNames = computed(() =>
    getDestroyReturns(chosenItems.value).map(({ count, id }) => {
      const currency = getWalletCurrency(id);
      const name =
        currency === undefined
          ? getItemDefinition(id, toValue(names), toValue(materialDataMap)).name
          : toValue(gameText)[CurrencyGameTextKeyMap[currency]];
      return `${name} x${count}`;
    }),
  );
  const quickSelects = computed(() =>
    (DestroyQuickSelectGameTextKeyMap[category.value] ?? []).map(({ gameTextKey, rarity }) => ({
      label: toValue(gameText)[gameTextKey],
      rarity,
    })),
  );
  const toggleDestroy = () => {
    isDestroying.value = !isDestroying.value;
    chosenIds.value = [];
  };
  const chooseCell = (id: string) => {
    chosenIds.value = chosenIds.value.includes(id)
      ? chosenIds.value.filter((chosenId) => chosenId !== id)
      : [...chosenIds.value, id];
  };
  // Chooses every entry of the rarity the bag may destroy on the open tab, and keeps what is already chosen
  const quickSelect = (rarity: number) => {
    const rarityIds = cells.value.filter((cell) => cell.isDestroyable && cell.rarity === rarity).map(({ id }) => id);
    chosenIds.value = [...new Set([...chosenIds.value, ...rarityIds])];
  };
  // The destruction the chosen entries make, undefined where the bag cannot take what they return whole
  // The dialog holds its OK off then, under the game's bag-full line
  const destruction = computed(() =>
    destroyInventoryItems(
      toValue(inventory),
      toValue(wallet),
      chosenIds.value.map(Number),
      toValue(names),
      toValue(materialDataMap),
      toValue(itemRooms),
    ),
  );
  const confirmDestroy = () => {
    if (!destruction.value) return;
    onDestroy(destruction.value);
    isConfirming.value = false;
    isDestroying.value = false;
    chosenIds.value = [];
  };

  return {
    chooseCell,
    chosenNames,
    confirmDestroy,
    destroySelectedLabel,
    destruction,
    isConfirming,
    isDestroying,
    quickSelect,
    quickSelects,
    recoveredNames,
    toggleDestroy,
  };
};
