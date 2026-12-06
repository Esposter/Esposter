<script setup lang="ts">
import type { AchievementEvent } from "#src/models/achievement/AchievementEvent";
import type { ForgeProgress } from "#src/models/forging/ForgeProgress";
import type { ForgeQueueSlot } from "#src/models/forging/ForgeQueueSlot";
import type { ForgeRecipe } from "#src/models/forging/ForgeRecipe";
import type { ForgeTalent } from "#src/models/forging/ForgeTalent";
import type { Inventory } from "#src/models/inventory/Inventory";
import type { ItemCategoryRoomMap } from "#src/models/inventory/ItemCategoryRoomMap";
import type { ItemDefinition } from "#src/models/inventory/ItemDefinition";
import type { MaterialData } from "#src/models/inventory/MaterialData";
import type { Wallet } from "#src/models/inventory/Wallet";
import type { ResinParam } from "#src/models/originalResin/ResinParam";
import type { WeaponData } from "#src/models/weapon/WeaponData";
import type { ForgeQueueCell, ForgeRecipeCell, ForgeTab } from "genshin-interface";
import type { GameText } from "genshin-text";

import { AchievementEventKind } from "#src/models/achievement/AchievementEventKind";
import { Currency } from "#src/models/inventory/Currency";
import { checkIsForgeRecipeOpen } from "#src/services/forging/checkIsForgeRecipeOpen";
import { collectForgeOrder } from "#src/services/forging/collectForgeOrder";
import { computeForgeQueueSlots } from "#src/services/forging/computeForgeQueueSlots";
import { computeForgeRefusalLabel } from "#src/services/forging/computeForgeRefusalLabel";
import { computeForgeTalents } from "#src/services/forging/computeForgeTalents";
import { formatForgeTime } from "#src/services/forging/formatForgeTime";
import { startForge } from "#src/services/forging/startForge";
import { countInventoryItem } from "#src/services/inventory/countInventoryItem";
import { takeOne } from "@esposter/shared";
import { ForgeQueueState, ForgeScreen, GameScreen, ItemCategory } from "genshin-interface";
import { fillGameTextValues, GameTextKey } from "genshin-text";
import { computed } from "vue";

interface Props {
  adventureRank: number;
  // The most forge points a game day holds, which an order past it is refused for
  dailyPointCap: number;
  // The items the forge yields and refunds, by their item ids
  definitions: Map<number, ItemDefinition>;
  // The Adventure Rank each queue at the blacksmith opens at, the first queue's at rank one, as the game's forge update
  // Table holds them
  forgeQueuePlayerLevels: readonly number[];
  // The forging talent each party character's passive gives, by the character's id, which the orders are priced by
  forgeTalents: Readonly<Record<number, ForgeTalent>>;
  gameText: GameText;
  // Whether the player is in the Serenitea Pot's realm, which refuses a recipe that takes a Magical Crystal Chunk
  isInRealm: boolean;
  itemRooms: ItemCategoryRoomMap;
  // The material table the items a queue yields are granted from, by their item ids
  materialDataMap: ReadonlyMap<number, MaterialData>;
  // The names of the items, by their text ids, in the reader's language
  names: Readonly<Record<string, string>>;
  // The moment the queues are read at, so a queue's time left and its units done are of this moment
  now: Temporal.Instant;
  // The party's characters, whose forging talents apply to the orders started and obtained here
  partyCharacterIds: number[];
  // The world's seeded random source, which each unit's result is drawn from
  random: () => number;
  // Every recipe the forge holds, in the game's order; the ones the player has not opened are shown disabled
  recipes: ForgeRecipe[];
  // The Original Resin constants of the game, which the cap, the regeneration and the refills are read by
  resinParam: ResinParam;
  // The four-star weapons by their item ids, which a weapon recipe yields as a weapon
  weapons: Map<number, Pick<ItemDefinition, "name"> & WeaponData>;
}

const amount = defineModel<number>("amount", { required: true });
const inventory = defineModel<Inventory>("inventory", { required: true });
const progress = defineModel<ForgeProgress>("progress", { required: true });
const recipeId = defineModel<number>("recipeId", { required: true });
const tab = defineModel<ForgeTab>("tab", { required: true });
const wallet = defineModel<Wallet>("wallet", { required: true });
const { adventureRank, dailyPointCap, definitions, forgeQueuePlayerLevels, gameText, now, recipes, weapons } =
  defineProps<Props>();
const emit = defineEmits<{
  achievementEvents: [achievementEvents: AchievementEvent[]];
  close: [];
  gainAdventureExp: [amount: number];
}>();
// A recipe is named by the item it yields first: a weapon by its weapon, and the rest by their item
const getRecipeName = ({ results }: ForgeRecipe) => {
  const { itemId } = takeOne(results, 0);
  return definitions.get(itemId)?.name ?? weapons.get(itemId)?.name ?? "";
};
const recipeNameMap = computed(
  () => new Map(recipes.map((recipe): [number, string] => [recipe.id, getRecipeName(recipe)])),
);
const recipeCells = computed<ForgeRecipeCell[]>(() =>
  recipes.map((recipe) => ({
    forgeTimeLabel: fillGameTextValues(gameText[GameTextKey.ForgeItemTime], formatForgeTime(gameText, recipe.seconds)),
    id: recipe.id,
    isOpen: checkIsForgeRecipeOpen(recipe, progress.value, adventureRank),
    name: recipeNameMap.value.get(recipe.id) ?? "",
  })),
);
const findRecipe = (id: number) => recipes.find((recipe) => recipe.id === id);
const pickedRecipe = computed(() => findRecipe(recipeId.value));
// The most a recipe's queue holds, the one ceiling the amount is kept under
const getAmountMaximum = (recipe: ForgeRecipe | undefined) => recipe?.queueSize ?? 1;
// The Materials box's count under the first material the picked recipe takes: the bag's count of it over what one unit
// Takes
const materialCountLabel = computed(() => {
  if (!pickedRecipe.value) return "";
  const { count, id } = takeOne(pickedRecipe.value.materials, 0);
  return `${countInventoryItem(inventory.value.items, id)} / ${count}`;
});
// The words shown in place of Start when the day's forge points would be passed by the picked order
const refusalLabel = computed(() =>
  pickedRecipe.value
    ? computeForgeRefusalLabel(pickedRecipe.value, amount.value, progress.value, now, dailyPointCap, gameText)
    : "",
);
const queueSlots = computed(() =>
  computeForgeQueueSlots(progress.value.orders, adventureRank, now, forgeQueuePlayerLevels),
);
// A queue holds an order while it forges, or once the order is done and waits to be obtained
const isQueueOccupied = ({ state }: ForgeQueueSlot) =>
  state === ForgeQueueState.Forging || state === ForgeQueueState.Complete;
// Each queue's words in the reader's language, from the order it holds in the forge state
const queueCells = computed<ForgeQueueCell[]>(() =>
  queueSlots.value.map(({ forged, id, recipeId: queueRecipeId, state, unlockRank }) => {
    const name = queueRecipeId === undefined ? "" : (recipeNameMap.value.get(queueRecipeId) ?? "");
    // Each state gives its own words over this blank cell, so a state that gives none shows none
    const cell: ForgeQueueCell = { id, name: "", progressLabel: "", readyLabel: "", state, timeLabel: "" };
    switch (state) {
      case ForgeQueueState.Complete:
      case ForgeQueueState.Forging: {
        const progressKey =
          state === ForgeQueueState.Complete ? GameTextKey.ForgeQueueCompleted : GameTextKey.ForgeQueueForging;
        return {
          ...cell,
          name,
          progressLabel: gameText[progressKey],
          readyLabel: fillGameTextValues(gameText[GameTextKey.ForgeQueueReadyCount], forged),
        };
      }
      case ForgeQueueState.Idle: {
        return { ...cell, progressLabel: gameText[GameTextKey.ForgeQueueIdle] };
      }
      default: {
        return { ...cell, timeLabel: fillGameTextValues(gameText[GameTextKey.ForgeQueueLockLevel], unlockRank) };
      }
    }
  }),
);
// The Queues button's words: the queues holding an order over the queues that are not locked
const queuesLabel = computed(() =>
  fillGameTextValues(
    gameText[GameTextKey.ForgeQueueButton],
    queueSlots.value.filter((queueSlot) => isQueueOccupied(queueSlot)).length,
    queueSlots.value.filter(({ state }) => state !== ForgeQueueState.Locked).length,
  ),
);
// The queue the Queues tab's detail shows, the first holding an order: its units done, the words over its ring (its
// Time left, or Complete once every unit is done) and the share of the unit being forged, which a complete queue shows
// Full
const queueDetail = computed(() => {
  const slot = queueSlots.value.find((queueSlot) => isQueueOccupied(queueSlot));
  const order = progress.value.orders.find(({ queueId }) => queueId === slot?.id);
  if (!slot || !order) return undefined;
  const isComplete = slot.state === ForgeQueueState.Complete;
  const elapsedSeconds = now.since(order.startedAt).total({ unit: "second" });
  return {
    forgedLabel: fillGameTextValues(gameText[GameTextKey.ForgeQueueProgress], `${slot.forged}/${order.count}`),
    headingLabel: isComplete
      ? gameText[GameTextKey.ForgeComplete]
      : fillGameTextValues(gameText[GameTextKey.ForgeTimeRemaining], formatForgeTime(gameText, slot.remainingSeconds)),
    id: slot.id,
    isObtainable: slot.forged > 0,
    progress: isComplete ? 1 : (elapsedSeconds - slot.forged * order.unitSeconds) / order.unitSeconds,
  };
});
// Picks a recipe and brings the amount under the most the picked recipe's queue holds, read from the pick itself: the
// Parent's recipe is still the old one until it re-renders
const pickRecipe = (id: number) => {
  recipeId.value = id;
  amount.value = Math.min(amount.value, getAmountMaximum(findRecipe(id)));
};
</script>

<template>
  <!-- The forge, the blacksmith's screen: its title and two tabs across the head with the coins and the way out, the
       recipes on the left with the chosen one's amount and cost beside them, or the queues each holding an order that
       forges over real time and is obtained when it is done -->
  <GameScreen class="forge-screen" role="dialog" aria-modal="true" :aria-label="gameText[GameTextKey.ForgeTitle]">
    <!-- Starts the picked order in a free queue, its materials, Mora and talents taken, and leaves the forge as it was
         where the forge refuses it. Obtains a finished queue: the units done are taken into the bag, the Adventure EXP
         gained, and the queue freed unless units are still left in it -->
    <ForgeScreen
      v-model:amount="amount"
      v-model:tab="tab"
      :recipe-id
      :amount-label="fillGameTextValues(gameText[GameTextKey.ForgeAmount], amount)"
      :amount-maximum="getAmountMaximum(pickedRecipe)"
      :close-label="gameText[GameTextKey.Back]"
      :coins="wallet[Currency.Mora]"
      :material-count-label
      :materials-box-label="gameText[GameTextKey.ForgeMaterials]"
      :materials-label="gameText[GameTextKey.ForgeMaterialsTab]"
      :obtain-label="gameText[GameTextKey.ForgeObtain]"
      :queue-detail
      :queues="queueCells"
      :queues-label
      :recipes="recipeCells"
      :refusal-label
      :required-coins="(pickedRecipe?.mora ?? 0) * amount"
      :required-label="gameText[GameTextKey.CraftingRequired]"
      :start-label="gameText[GameTextKey.ForgeStart]"
      :support-label="gameText[GameTextKey.ForgeSupportCharacter]"
      :yield-count="pickedRecipe ? takeOne(pickedRecipe.results, 0).count : 0"
      :title="gameText[GameTextKey.ForgeTitle]"
      :total-time-label="
        fillGameTextValues(
          gameText[GameTextKey.ForgeTotalTime],
          formatForgeTime(gameText, (pickedRecipe?.seconds ?? 0) * amount),
        )
      "
      @close="emit('close')"
      @obtain="(queueId) => {
        const order = progress.orders.find((queueOrder) => queueOrder.queueId === queueId);
        const recipe = recipes.find(({ id }) => id === order?.recipeId);
        if (!order || !recipe) return;
        const collected = collectForgeOrder(recipe, order, {
          inventory,
          itemRooms,
          materialDataMap,
          names,
          now,
          random,
          talents: computeForgeTalents(partyCharacterIds, forgeTalents),
          wallet,
          weapons,
        });
        const forgedWeapons = collected.inventory.items.filter(
          ({ definition, id }) => id >= inventory.nextId && definition.category === ItemCategory.Weapon,
        );
        if (forgedWeapons.length > 0)
          emit(
            'achievementEvents',
            forgedWeapons.map(({ definition }) => ({
              kind: AchievementEventKind.WeaponForged,
              quantity: 1,
              targetId: String(definition.rarity),
            })),
          );
        inventory = collected.inventory;
        wallet = collected.wallet;
        if (collected.adventureExp > 0) emit('gainAdventureExp', collected.adventureExp);
        const otherOrders = progress.orders.filter((queueOrder) => queueOrder.queueId !== queueId);
        progress = { ...progress, orders: collected.order ? [...otherOrders, collected.order] : otherOrders };
      }"
      @start="() => {
        const recipe = pickedRecipe;
        if (!recipe) return;
        const started = startForge(recipe, amount, {
          adventureRank,
          dailyPointCap,
          definitions,
          forgeQueuePlayerLevels,
          forgeTalents,
          inventory,
          isInRealm,
          itemRooms,
          now,
          partyCharacterIds,
          progress,
          resinParam,
          wallet,
        });
        if (!started) return;
        inventory = started.inventory;
        progress = started.progress;
        wallet = started.wallet;
      }"
      @update:recipe-id="(recipeId) => pickRecipe(recipeId)"
    />
  </GameScreen>
</template>

<style scoped>
/* The still is 1920 by 886, so its frame spans 2340.4 units at the height's unit, rounded up to the width the unit
   fits */
.forge-screen {
  --game-design-width: 2341;
}
</style>
