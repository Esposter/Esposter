import type { ChestLockSource } from "#src/models/chest/ChestLockSource";
import type { ChestPlace } from "#src/models/chest/ChestPlace";
import type { DroppedItem } from "#src/models/enemy/DroppedItem";
import type { Interactable } from "#src/models/interaction/Interactable";
import type { GenshinSave } from "#src/models/save/GenshinSave";
import type { RegionId } from "#src/models/shared/RegionId";

import { AchievementEventKind } from "#src/models/achievement/AchievementEventKind";
import { InteractionDispatchOrder } from "#src/models/interaction/InteractionDispatchOrder";
import { Currency } from "#src/models/inventory/Currency";
import { computeChestInteractables } from "#src/services/chest/computeChestInteractables";
import { openChest } from "#src/services/chest/openChest";
import { checkIsDropFallingAway } from "#src/services/interaction/checkIsDropFallingAway";
import { addDroppedItem } from "#src/services/inventory/addDroppedItem";
import { getDroppedItemDefinition } from "#src/services/inventory/getDroppedItemDefinition";
import { useWorldPickupsStore } from "#src/store/gathering/pickups";
import { useWorldAdventureRankStore } from "#src/store/progression/adventureRank";
import { useWorldInteractionStore } from "#src/store/session/interaction";
import { useWorldSaveStore } from "#src/store/session/save";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldTablesStore } from "#src/store/session/tables";
import { useWorldGroundStore } from "#src/store/world/ground";
import { useWorldPuzzlesStore } from "#src/store/world/puzzles";
import { useWorldReachStore } from "#src/store/world/reach";
import { InteractionKind } from "genshin-interface";
import { defineStore } from "pinia";
import { computed, shallowRef } from "vue";

/**
 * Each region's chests in reach, read from the scene's region chest map as each record arrives, and each one offered on
 * the ground beneath its point: an unopened chest to open, and a buried one to dig up. Digging a buried chest holds it
 * dug for the session only, and a dug chest is offered to open, paying nothing until its tier is measured. Opening a
 * chest rolls its Primogems, Mora and Anemo Sigils into the wallet, pays its Adventure EXP to the Adventure Rank and
 * pours its drops out where it stands, or sends them to the bag where a drop would fall away there, and the chest is
 * kept as opened. The chests the puzzles spawn are offered and opened the same way. A load that fails is logged and
 * left off, so no chest is offered rather than a wrong one. A chest within reach of a camp or puzzle not yet done is
 * offered nothing to open until it is done. The chests opened are the save's, and the session starts it with them and
 * the water's level, and stops it as it unmounts
 */
export const useWorldChestsStore = defineStore("world/chests", () => {
  const worldSaveStore = useWorldSaveStore();
  const { register } = worldSaveStore;
  const worldPuzzlesStore = useWorldPuzzlesStore();
  const worldPickupsStore = useWorldPickupsStore();
  const { placeWorldDrops, recordCollection } = worldPickupsStore;
  const worldGroundStore = useWorldGroundStore();
  const { getGroundHeight, getWaterLevel } = worldGroundStore;
  const worldReachStore = useWorldReachStore();
  const { checkIsInReach } = worldReachStore;
  const worldInteractionStore = useWorldInteractionStore();
  const { register: registerInteraction } = worldInteractionStore;
  const worldSessionStore = useWorldSessionStore();
  const worldTablesStore = useWorldTablesStore();
  const { events, setInventory, setWallet } = worldSessionStore;
  // The scene's region chest map, read where the chests are derived, since the scene mounts after the session starts
  const getRegionChestMap = shallowRef<() => ReadonlyMap<RegionId, ChestPlace[]> | undefined>();
  const openedChestIds = shallowRef<ReadonlySet<string>>(new Set());
  // The camps' chest locks as the Enemies component writes them, and each time trial's lock until it is solved
  const campLockSources = shallowRef<ChestLockSource[]>([]);
  const lockSources = computed<ChestLockSource[]>(() => [
    ...campLockSources.value,
    ...worldPuzzlesStore.timeTrialMarkers.map(({ id, position }) => ({
      isDone: worldPuzzlesStore.solvedPuzzleIds.has(id),
      positions: [position],
    })),
  ]);
  // The buried chests dug up this session, which the save does not hold yet, so a reload buries them again
  const dugChestIds = shallowRef<ReadonlySet<string>>(new Set());
  const worldChestPlaces = computed(() => [
    ...[...(getRegionChestMap.value?.()?.values() ?? [])].flat(),
    ...worldPuzzlesStore.puzzleChestPlaces,
  ]);
  const chestInteractables = computed<Interactable[]>(() =>
    computeChestInteractables(
      worldChestPlaces.value.filter(({ position }) => checkIsInReach(position)),
      openedChestIds.value,
      dugChestIds.value,
      worldTablesStore.gameText,
      lockSources.value,
    ),
  );
  const digChestById = (chestId: string) => {
    dugChestIds.value = new Set([...dugChestIds.value, chestId]);
  };
  const worldAdventureRankStore = useWorldAdventureRankStore();
  const { gainWorldAdventureExp } = worldAdventureRankStore;
  // The chest a row names is opened once: its wallet is paid, its drops are poured out or bagged, and it is kept
  // As opened. Drops that fall away go straight into the bag, and what the bag has no room for is poured out where the
  // Chest stands
  const openChestById = (chestId: string, random: () => number) => {
    const chestPlace = worldChestPlaces.value.find(({ id }) => id === chestId);
    if (!chestPlace) return;
    const previousOpenedChestIds = openedChestIds.value;
    const { x, z } = chestPlace.position;
    const opening = openChest(
      chestPlace,
      previousOpenedChestIds,
      worldSessionStore.wallet,
      random,
      Currency.AnemoSigil,
      checkIsDropFallingAway(getGroundHeight(x, z), getWaterLevel(x, z)),
      {
        artifactMainAffixPools: worldTablesStore.artifactMainAffixPools,
        artifactRarityDataMap: worldTablesStore.artifactRarityDataMap,
        reliquarySets: worldTablesStore.reliquarySets,
      },
    );
    setWallet(opening.wallet);
    gainWorldAdventureExp(opening.adventureExp);
    openedChestIds.value = opening.openedChestIds;
    let nextInventory = worldSessionStore.inventory;
    const overflowDrops: DroppedItem[] = [];
    const collected = new Map<number, number>();
    for (const dropped of opening.bagDrops) {
      const { itemId } = dropped;
      const definition = getDroppedItemDefinition(
        itemId,
        worldTablesStore.nameText,
        worldTablesStore.statTables.weaponDataMap,
        worldTablesStore.materialDataMap,
        worldTablesStore.reliquaryPieceEntryMap,
      );
      const addition = addDroppedItem(nextInventory, dropped, definition, worldTablesStore.itemRooms);
      nextInventory = addition.inventory;
      if (addition.overflow > 0) overflowDrops.push({ ...dropped, count: addition.overflow });
      const accepted = dropped.count - addition.overflow;
      if (accepted > 0) collected.set(itemId, (collected.get(itemId) ?? 0) + accepted);
    }
    setInventory(nextInventory);
    placeWorldDrops(chestPlace, [...opening.drops, ...overflowDrops]);
    // A collection can finish a quest whose reward writes to the same bag.
    for (const [itemId, quantity] of collected) recordCollection(itemId, quantity);
    // A chest left as it was, opened already or of a kind with no reward, is no opening: it counts toward no
    // Achievement and reaches no combat
    if (opening.openedChestIds.has(chestId) && !previousOpenedChestIds.has(chestId)) {
      events.emit("achievementEvents", [{ kind: AchievementEventKind.ChestOpened, quantity: 1, targetId: chestId }]);
      events.emit("chestOpened");
    }
  };
  const start = (starting: {
    getRegionChestMap: () => ReadonlyMap<RegionId, ChestPlace[]> | undefined;
    openedChestIds: ReadonlySet<string>;
    random: () => number;
  }) => {
    getRegionChestMap.value = starting.getRegionChestMap;
    openedChestIds.value = starting.openedChestIds;
    // A chest is opened from the prompt on it, and the ground over one is dug from the prompt that stands there
    registerInteraction({
      kind: InteractionKind.Open,
      matches: () => true,
      order: InteractionDispatchOrder.OpenChest,
      run: ({ id }) => {
        openChestById(id, starting.random);
      },
    });
    registerInteraction({
      kind: InteractionKind.Dig,
      matches: () => true,
      order: InteractionDispatchOrder.DigChest,
      run: ({ id }) => {
        digChestById(id);
      },
    });
  };
  const stop = () => {
    campLockSources.value = [];
    getRegionChestMap.value = undefined;
    dugChestIds.value = new Set();
    openedChestIds.value = new Set();
  };
  // The chests opened, as the save holds them
  const toSave = (): Pick<GenshinSave, "openedChests"> => ({ openedChests: [...openedChestIds.value] });
  register(toSave, openedChestIds);
  return {
    campLockSources,
    chestInteractables,
    digChestById,
    openChestById,
    openedChestIds,
    start,
    stop,
    worldChestPlaces,
  };
});
