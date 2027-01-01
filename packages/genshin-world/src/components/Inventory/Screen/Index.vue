<script setup lang="ts">
import type { ArtifactMainAffixCurve } from "#src/models/artifact/ArtifactMainAffixCurve";
import type { CookingProgress } from "#src/models/cooking/CookingProgress";
import type { CookingRecipe } from "#src/models/cooking/CookingRecipe";
import type { DishUse } from "#src/models/cooking/DishUse";
import type { CraftingProgress } from "#src/models/crafting/CraftingProgress";
import type { CraftingRecipe } from "#src/models/crafting/CraftingRecipe";
import type { ForgeProgress } from "#src/models/forging/ForgeProgress";
import type { ForgeRecipe } from "#src/models/forging/ForgeRecipe";
import type { GadgetRow } from "#src/models/gadget/GadgetRow";
import type { HomeBlueprint } from "#src/models/home/HomeBlueprint";
import type { HomeProgress } from "#src/models/home/HomeProgress";
import type { Inventory } from "#src/models/inventory/Inventory";
import type { InventoryDestruction } from "#src/models/inventory/InventoryDestruction";
import type { InventoryUseContext } from "#src/models/inventory/InventoryUseContext";
import type { ItemCategoryRoomMap } from "#src/models/inventory/ItemCategoryRoomMap";
import type { MaterialData } from "#src/models/inventory/MaterialData";
import type { Wallet } from "#src/models/inventory/Wallet";
import type { Party } from "#src/models/party/Party";
import type { InventoryCell, InventoryWeaponDetails, ItemArtRegion } from "genshin-interface";
import type { GameText } from "genshin-text";

import { useInventoryDestroy } from "#src/composables/useInventoryDestroy";
import { DishTarget } from "#src/models/cooking/DishTarget";
import { Currency } from "#src/models/inventory/Currency";
import { ArtifactSlotGameTextKeyMap } from "#src/services/artifact/ArtifactSlotGameTextKeyMap";
import { getArtifactDetailStats } from "#src/services/artifact/getArtifactDetailStats";
import { checkIsDishRecipient } from "#src/services/cooking/checkIsDishRecipient";
import { equipGadget } from "#src/services/gadget/equipGadget";
import { checkIsInventoryItemAmountable } from "#src/services/inventory/checkIsInventoryItemAmountable";
import { checkIsInventoryItemDestroyable } from "#src/services/inventory/checkIsInventoryItemDestroyable";
import { checkIsInventoryItemUsable } from "#src/services/inventory/checkIsInventoryItemUsable";
import { computeInventoryTab } from "#src/services/inventory/computeInventoryTab";
import { EQUIPMENT_CATEGORIES, INVENTORY_CURRENCIES, PRECIOUS_CURRENCIES } from "#src/services/inventory/constants";
import { countCategoryPieces } from "#src/services/inventory/countCategoryPieces";
import { CurrencyGameTextKeyMap } from "#src/services/inventory/CurrencyGameTextKeyMap";
import { CurrencyRarityMap } from "#src/services/inventory/CurrencyRarityMap";
import { InventorySortGameTextKeyMap } from "#src/services/inventory/InventorySortGameTextKeyMap";
import { ItemCategoryGameTextKeyMap } from "#src/services/inventory/ItemCategoryGameTextKeyMap";
import { toggleInventoryArtifactLock } from "#src/services/inventory/toggleInventoryArtifactLock";
import { getDeployedCharacterIds } from "#src/services/party/getDeployedCharacterIds";
import { getPartyMember } from "#src/services/party/getPartyMember";
import { GameScreen, InventoryScreen, InventorySort, ItemCategories, ItemCategory } from "genshin-interface";
import { fillGameTextValues, GameTextKey } from "genshin-text";
import { computed, ref } from "vue";

interface Props {
  artifactMainAffixCurves: readonly ArtifactMainAffixCurve[];
  // The blueprint each diagram item opens in the realm, by the item's id, and the progress each recipe and blueprint is
  // Learned in, which a diagram's or an instruction's Use is offered from
  blueprintMap: ReadonlyMap<number, HomeBlueprint>;
  // The cook's progress, which decides whether an instruction the bag holds is still to be used
  cookingProgress: CookingProgress;
  craftingProgress: CraftingProgress;
  craftingRecipeMap: ReadonlyMap<number, CraftingRecipe>;
  forgeProgress: ForgeProgress;
  forgeRecipeMap: ReadonlyMap<number, ForgeRecipe>;
  // The widget config's gadgets, whose equipable ones the gadget tab offers to equip to the quick-use slot
  gadgetRows: readonly GadgetRow[];
  gameText: GameText;
  getCharacterName: (characterId: number) => string;
  homeProgress: HomeProgress;
  // The tab the bag opens on
  initialCategory: ItemCategory;
  // The entry the detail panel opens on, by its id, the tab's first entry while none is named ("")
  initialSelectedId: string;
  // The sort the bag opens on, by level or by quality as the tab's sort offers them
  initialSort: InventorySort;
  // The dish each instruction item teaches, by the item's id, which an instruction's Use is offered from
  instructionRecipeMap: ReadonlyMap<number, CookingRecipe>;
  inventory: Inventory;
  // The dishes' uses by the item id each is eaten from, which decides the entries the bag offers a Use
  itemIdDishUseMap: ReadonlyMap<number, DishUse>;
  // The tabs' rooms the game gives each tab it counts on its own, by the tab's category, which a tab's capacity is read
  // From
  itemRooms: ItemCategoryRoomMap;
  // The game's material table by item id, which a destroy's returned materials are defined from
  materialDataMap: ReadonlyMap<number, MaterialData>;
  // The game's names in the reader's language, by their text ids, for the materials a destroy returns
  names: Readonly<Record<string, string>>;
  party: Party;
  wallet: Wallet;
  // The weapons' details by the entry's id, for the entries whose weapon the bag can already read, the detail panel's
  // Stats
  weaponDetails?: Record<string, InventoryWeaponDetails> | undefined;
  // The art read so far of each weapon the bag holds, by the weapon's id, each drawn on its tiles
  weaponIdArtMap: ReadonlyMap<number, readonly ItemArtRegion[]>;
}

const {
  artifactMainAffixCurves,
  blueprintMap,
  cookingProgress,
  craftingProgress,
  craftingRecipeMap,
  forgeProgress,
  forgeRecipeMap,
  gadgetRows,
  gameText,
  getCharacterName,
  homeProgress,
  initialCategory,
  initialSelectedId,
  initialSort,
  instructionRecipeMap,
  inventory,
  itemIdDishUseMap,
  itemRooms,
  materialDataMap,
  names,
  party,
  wallet,
  weaponIdArtMap,
} = defineProps<Props>();
const emit = defineEmits<{
  close: [];
  destroy: [destruction: InventoryDestruction];
  details: [entryId: string];
  "update:inventory": [inventory: Inventory];
  use: [entryId: number, count: number, recipientId?: number];
}>();
const category = ref(initialCategory);
const selectedId = ref(initialSelectedId);
// The entries ticked for a destroy, by id, across the bag's tabs until the mode is left
const chosenIds = ref<string[]>([]);
// The gadgets the game lets the player equip to the quick-use slot, by their item ids
const equipableGadgetIds = computed(
  () => new Set(gadgetRows.filter(({ isEquipable }) => isEquipable).map(({ id }) => id)),
);
const sort = ref(initialSort);
const isDescending = ref(true);
const tabLabels = computed(() =>
  Object.fromEntries(
    ItemCategories.map((itemCategory) => [itemCategory, gameText[ItemCategoryGameTextKeyMap[itemCategory]]]),
  ),
);
const sortLabels = computed(() => ({
  [InventorySort.Level]: gameText[InventorySortGameTextKeyMap[InventorySort.Level]],
  [InventorySort.Quality]: gameText[InventorySortGameTextKeyMap[InventorySort.Quality]],
}));
// A tab counted on its own shows its room as the game words it, its name, its count and its limit
const capacity = computed(() => {
  const room = itemRooms[category.value];
  return room === undefined
    ? ""
    : fillGameTextValues(
        gameText[GameTextKey.InventoryCapacity],
        tabLabels.value[category.value],
        countCategoryPieces(inventory.items, category.value),
        room,
      );
});
// The team in slot order, with enough health information to choose whom to feed.
const members = computed(() =>
  getDeployedCharacterIds(party).map((id) => {
    const member = getPartyMember(party, id);
    return { id, label: `${getCharacterName(id)} · ${Math.ceil(member.healthShare * 100)}%`, member };
  }),
);
// The open tab's entries, a weapon's level as the game writes one and an artifact's as its plus, a stack's count, and
// On Precious Items the wish's currencies the player holds ahead of the bag's own
const displayCells = computed((): InventoryCell[] => {
  const bagUseContext: InventoryUseContext = {
    blueprintMap,
    cookingProgress,
    craftingProgress,
    craftingRecipeMap,
    forgeProgress,
    forgeRecipeMap,
    homeProgress,
    instructionRecipeMap,
    itemIdDishUseMap,
  };
  const itemCells = computeInventoryTab(inventory.items, category.value, {
    isDescending: isDescending.value,
    sort: sort.value,
  }).map((item): InventoryCell => {
    const {
      artifact,
      definition: { name, rarity },
      id,
      level = artifact?.level,
      quantity,
    } = item;
    const dish = category.value === ItemCategory.Food ? itemIdDishUseMap.get(item.definition.id) : undefined;
    let caption = String(quantity);
    if (level !== undefined)
      caption =
        category.value === ItemCategory.Weapon
          ? fillGameTextValues(gameText[GameTextKey.LevelFormat], level)
          : `+${level}`;
    return {
      amountMaximum: checkIsInventoryItemAmountable(item, itemIdDishUseMap) ? quantity : undefined,
      art: weaponIdArtMap.get(item.definition.id),
      caption,
      getArtifactDetails: artifact
        ? () => ({
            slotName: gameText[ArtifactSlotGameTextKeyMap[artifact.slot]],
            stats: getArtifactDetailStats(artifact, gameText, artifactMainAffixCurves),
          })
        : undefined,
      id: String(id),
      isDestroyable: checkIsInventoryItemDestroyable(item),
      isEquipable: equipableGadgetIds.value.has(item.definition.id),
      isSelected: chosenIds.value.includes(String(id)),
      isUsable: checkIsInventoryItemUsable(item, bagUseContext),
      name,
      rarity,
      recipients:
        dish?.target === DishTarget.Selected
          ? {
              label: gameText[GameTextKey.ExpeditionSelectCharacter],
              options: members.value.map(({ id: memberId, label, member }) => ({
                id: memberId,
                isDisabled: !checkIsDishRecipient(dish, member),
                label,
              })),
            }
          : undefined,
    };
  });
  if (category.value !== ItemCategory.PreciousItem) return itemCells;
  const currencyCells = PRECIOUS_CURRENCIES.filter((currency) => wallet[currency] > 0).map((currency) => ({
    caption: String(wallet[currency]),
    id: currency,
    isDestroyable: false,
    isEquipable: false,
    isSelected: false,
    isUsable: false,
    name: gameText[CurrencyGameTextKeyMap[currency]],
    rarity: CurrencyRarityMap[currency],
  }));
  return [...currencyCells, ...itemCells];
});
// The bag with the gadget of the entry equipped to the quick-use slot, where the game lets it be equipped
const quickUse = (id: string) => {
  const item = inventory.items.find((entry) => String(entry.id) === id);
  const gadget = gadgetRows.find(({ id: gadgetId }) => gadgetId === item?.definition.id);
  if (gadget) emit("update:inventory", equipGadget(inventory, gadget));
};
// The bag with the artifact of the entry locked or unlocked, which keeps it out of fodder
const toggleLock = (id: string) => emit("update:inventory", toggleInventoryArtifactLock(inventory, Number(id)));
const {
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
} = useInventoryDestroy({
  category,
  chosenIds,
  displayCells,
  gameText: () => gameText,
  inventory: () => inventory,
  itemRooms: () => itemRooms,
  materialDataMap: () => materialDataMap,
  names: () => names,
  onDestroy: (inventoryDestruction) => emit("destroy", inventoryDestruction),
  wallet: () => wallet,
});
const currencies = computed(() =>
  INVENTORY_CURRENCIES.map((currency) => ({
    id: currency,
    isTopUp: currency === Currency.Primogem,
    name: gameText[CurrencyGameTextKeyMap[currency]],
    quantity: wallet[currency],
  })),
);
</script>

<template>
  <!-- The bag, opened by B or the Paimon menu: the tab open first is the weapons', sorted by level from the highest -->
  <GameScreen role="dialog" aria-modal="true" :aria-label="gameText[GameTextKey.Inventory]">
    <InventoryScreen
      v-model:category="category"
      v-model:is-descending="isDescending"
      v-model:sort="sort"
      v-model:selected-id="selectedId"
      :amount-label="gameText[GameTextKey.InventoryUseAmount]"
      :back-label="gameText[GameTextKey.Back]"
      :cancel-label="gameText[GameTextKey.Cancel]"
      :capacity
      :cells="displayCells"
      :currencies
      :destroy-button-label="gameText[GameTextKey.InventoryDestroyButton]"
      :destroy-cannot-label="gameText[GameTextKey.InventoryDestroyCannot]"
      :destroy-confirm-button-label="gameText[GameTextKey.InventoryDestroyConfirmButton]"
      :destroy-confirm-list-label="gameText[GameTextKey.InventoryDestroyConfirmList]"
      :destroy-confirm-title="gameText[GameTextKey.InventoryDestroyConfirmTitle]"
      :destroy-confirm-warning-label="gameText[GameTextKey.InventoryDestroyConfirmWarning]"
      :destroy-full-label="gameText[GameTextKey.BagFull]"
      :destroy-label="gameText[GameTextKey.InventoryDestroy]"
      :destroy-names="chosenNames"
      :destroy-recovered-label="gameText[GameTextKey.InventoryDestroyRecovered]"
      :destroy-recovered-names="recoveredNames"
      :destroy-selected-label
      :destroy-tip-label="gameText[GameTextKey.InventoryDestroyTip]"
      :details-label="gameText[GameTextKey.BagDetails]"
      :is-confirming
      :is-destroy-full="chosenIds.length > 0 && destruction === undefined"
      :is-destroying
      :is-sortable="EQUIPMENT_CATEGORIES.includes(category)"
      :lock-label="gameText[GameTextKey.ArtifactActionLock]"
      :order-label="gameText[isDescending ? GameTextKey.SortDescending : GameTextKey.SortAscending]"
      :quick-selects
      :quick-use-label="gameText[GameTextKey.InventoryQuickUseGadget]"
      :sort-labels
      :tab-labels
      :title="gameText[GameTextKey.Inventory]"
      :unlock-label="gameText[GameTextKey.ArtifactActionUnlock]"
      :use-label="gameText[GameTextKey.InventoryUse]"
      :weapon-details
      @cancel-destroy="isConfirming = false"
      @choose="(id) => chooseCell(id)"
      @close="emit('close')"
      @confirm-destroy="confirmDestroy()"
      @destroy="isConfirming = true"
      @details="(id) => emit('details', id)"
      @lock="(id) => toggleLock(id)"
      @quick:select="(rarity) => quickSelect(rarity)"
      @quick-use="(id) => quickUse(id)"
      @toggle-destroy="toggleDestroy()"
      @use="(id, count, recipientId) => emit('use', Number(id), count, recipientId)"
    />
  </GameScreen>
</template>
