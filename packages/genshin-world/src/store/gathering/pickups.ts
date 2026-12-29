import type { DroppedItem } from "#src/models/enemy/DroppedItem";
import type { GatheringItem } from "#src/models/gathering/GatheringItem";
import type { GatheringPlace } from "#src/models/gathering/GatheringPlace";
import type { OreHit } from "#src/models/gathering/OreHit";
import type { Interactable } from "#src/models/interaction/Interactable";
import type { KitBody } from "#src/models/kit/KitBody";
import type { RegionId } from "#src/models/shared/RegionId";
import type { MaterialSourcePlace } from "#src/models/wildlife/MaterialSourcePlace";
import type { WorldDrop } from "#src/models/world/WorldDrop";

import { AchievementEventKind } from "#src/models/achievement/AchievementEventKind";
import { InteractionDispatchOrder } from "#src/models/interaction/InteractionDispatchOrder";
import { QuestObjectiveKind } from "#src/models/quest/QuestObjectiveKind";
import { checkIsGatheringPlaceStanding } from "#src/services/gathering/checkIsGatheringPlaceStanding";
import { OreItemIdBreakPoiseMap } from "#src/services/gathering/OreItemIdBreakPoiseMap";
import { readGatheringItems } from "#src/services/gathering/readGatheringItems";
import { readMondstadtGatheringPlaces } from "#src/services/gathering/readMondstadtGatheringPlaces";
import { rollOreDropCount } from "#src/services/gathering/rollOreDropCount";
import { strikeOre } from "#src/services/gathering/strikeOre";
import { pickUpDroppedItem } from "#src/services/interaction/pickUpDroppedItem";
import { placeDroppedItems } from "#src/services/interaction/placeDroppedItems";
import { addInventoryItem } from "#src/services/inventory/addInventoryItem";
import { MORA_ITEM_ID } from "#src/services/inventory/constants";
import { getDroppedItemDefinition } from "#src/services/inventory/getDroppedItemDefinition";
import { getItemDefinition } from "#src/services/inventory/getItemDefinition";
import { toItemDefinition } from "#src/services/inventory/toItemDefinition";
import { checkIsInAttackArea } from "#src/services/kit/checkIsInAttackArea";
import { pickUpMaterialSource } from "#src/services/wildlife/pickUpMaterialSource";
import { useWorldArchiveStore } from "#src/store/progression/archive";
import { useWorldInteractionStore } from "#src/store/session/interaction";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldTablesStore } from "#src/store/session/tables";
import { useWorldGroundStore } from "#src/store/world/ground";
import { getSynchronizedFunction } from "@esposter/shared";
import { InteractionKind } from "genshin-interface";
import { GameTextKey } from "genshin-text";
import { defineStore } from "pinia";
import { computed, ref, shallowRef } from "vue";

// The drops lying in the world and the gathering points, each drawn as a row the character can pick up. A drop or a
// Point taken goes into the bag or the wallet, and what the bag has no room for stays on the ground, so a grant is
// Saved at once. The session starts it with the tables a drop is named from, and stops it as it unmounts
export const useWorldPickupsStore = defineStore("world/pickups", () => {
  const worldArchiveStore = useWorldArchiveStore();
  const worldGroundStore = useWorldGroundStore();
  const worldInteractionStore = useWorldInteractionStore();
  const { register: registerInteraction } = worldInteractionStore;
  const worldSessionStore = useWorldSessionStore();
  const worldTablesStore = useWorldTablesStore();
  const { events, getWorldNow, runInSession, setInventory, setWallet } = worldSessionStore;
  // The drops lying in the world, which each defeated enemy's are placed among, and how many drops the page has placed,
  // Which numbers the next ones
  const worldDrops = shallowRef<WorldDrop[]>([]);
  let placedDropCount = 0;
  // Mondstadt's gathering points and the items they give, read once the world is ready. A point picked is kept with the
  // Instant it was picked, and stands again once its respawn has come, read each time the clock is looked at. A load
  // That fails is logged and left off, so no point is offered rather than a wrong one
  const gatheringItems = shallowRef<GatheringItem[]>([]);
  const gatheringPlaces = shallowRef<GatheringPlace[]>([]);
  const idGatheringItemMap = computed(() => new Map(gatheringItems.value.map((item) => [item.id, item] as const)));
  const gatheringPlaceIdPickedAtMap = shallowRef<ReadonlyMap<string, Temporal.Instant>>(new Map());
  const getStandingItem = ({ id, kind }: GatheringPlace, now: Temporal.Instant) => {
    const item = idGatheringItemMap.value.get(kind);
    return item && checkIsGatheringPlaceStanding(gatheringPlaceIdPickedAtMap.value.get(id), item.respawn, now)
      ? item
      : undefined;
  };
  // The scene's region material source map, read where the sources are derived, since the scene mounts after the
  // Session starts
  const getRegionMaterialSourceMap = shallowRef<() => ReadonlyMap<RegionId, MaterialSourcePlace[]> | undefined>();
  // The material sources picked up this session, which the save does not hold, so a reload places them again
  const pickedMaterialSourceIds = shallowRef<ReadonlySet<string>>(new Set());
  // The material sources of every region loaded so far, which stay once loaded, the crystalflies picked up whole and
  // Each picked one left out
  const materialSources = computed(() =>
    [...(getRegionMaterialSourceMap.value?.()?.values() ?? [])]
      .flat()
      .filter(({ id }) => !pickedMaterialSourceIds.value.has(id)),
  );
  // The broken share of each ore struck and not yet broken, by its point, which the ore breaking takes out
  const oreIdBrokenShareMap = shallowRef<ReadonlyMap<string, number>>(new Map());
  // Each drop, named by its item, and each gathering point that stands now, named by its item, each standing on the
  // Ground beneath its point
  const pickUpInteractables = computed<Interactable[]>(() => {
    const drops = worldDrops.value.map(({ id, itemId, position: { x, z } }) => ({
      id,
      kind: InteractionKind.PickUp,
      name:
        itemId === MORA_ITEM_ID
          ? worldTablesStore.gameText[GameTextKey.Mora]
          : getDroppedItemDefinition(
              itemId,
              worldTablesStore.nameText,
              worldTablesStore.statTables.weaponDataMap,
              worldTablesStore.materialDataMap,
              worldTablesStore.reliquaryPieceEntryMap,
            ).name,
      position: { x, y: worldGroundStore.getGroundHeight(x, z), z },
    }));
    const now = worldSessionStore.worldNow;
    // An ore is struck until it breaks rather than picked up, so its points are left out of the pick ups
    const gatherings = gatheringPlaces.value.flatMap((place) => {
      const {
        id,
        kind,
        position: { x, z },
      } = place;
      if (kind in OreItemIdBreakPoiseMap) return [];
      const item = getStandingItem(place, now);
      if (!item) return [];
      return [
        {
          id,
          kind: InteractionKind.PickUp,
          name: toItemDefinition(item, worldTablesStore.nameText).name,
          position: { x, y: worldGroundStore.getGroundHeight(x, z), z },
        },
      ];
    });
    const sources = materialSources.value.map(({ id, kind, position: { x, z } }) => ({
      id,
      kind: InteractionKind.PickUp,
      name: getItemDefinition(kind.itemId, worldTablesStore.nameText, worldTablesStore.materialDataMap).name,
      position: { x, y: worldGroundStore.getGroundHeight(x, z), z },
    }));
    return [...drops, ...gatherings, ...sources];
  });
  // The items a source drops lie at its point, numbered on from the drops placed before them
  const placeWorldDrops = (source: Pick<WorldDrop, "id" | "position">, droppedItems: DroppedItem[]) => {
    const drops = placeDroppedItems(source, droppedItems, placedDropCount);
    placedDropCount += drops.length;
    worldDrops.value = [...worldDrops.value, ...drops];
  };
  // The game's hint over the world for a pick up the bag had no room for, cleared by the next pick up that fits
  const bagFullHint = ref("");
  const setBagFullHint = (overflow: number) => {
    bagFullHint.value = overflow > 0 ? worldTablesStore.gameText[GameTextKey.BagFull] : "";
  };
  const recordCollection = (itemId: number, quantity = 1) => {
    events.emit("questEvent", { kind: QuestObjectiveKind.Collect, quantity, targetId: String(itemId) });
  };
  // A pick up takes the drop's Mora or item into the wallet or the bag, and what the bag has no room for stays on the
  // Ground as a smaller drop. Mora picked up is told to the team's kits, which an artifact set answers
  const pickUpWorldDrop = (worldDrop: WorldDrop) => {
    const dropIndex = worldDrops.value.indexOf(worldDrop);
    if (dropIndex === -1) return;
    // A volume is taken straight into the Archive, which opens its entry, and never into the bag
    if (worldArchiveStore.takeBook(worldDrop.itemId)) {
      worldDrops.value = worldDrops.value.toSpliced(dropIndex, 1);
      return;
    }
    const pickUp = pickUpDroppedItem(
      worldDrop,
      worldSessionStore.inventory,
      worldSessionStore.wallet,
      worldTablesStore.nameText,
      worldTablesStore.materialDataMap,
      worldTablesStore.itemRooms,
      worldTablesStore.reliquaryPieceEntryMap,
      worldTablesStore.statTables.weaponDataMap,
    );
    setInventory(pickUp.inventory);
    setWallet(pickUp.wallet);
    setBagFullHint(pickUp.overflow);
    if (pickUp.overflow === worldDrop.count) return;
    worldDrops.value =
      pickUp.overflow > 0
        ? worldDrops.value.with(dropIndex, { ...worldDrop, count: pickUp.overflow })
        : worldDrops.value.toSpliced(dropIndex, 1);
    if (worldDrop.itemId === MORA_ITEM_ID) events.emit("pickUpMora");
    recordCollection(worldDrop.itemId, worldDrop.count - pickUp.overflow);
  };
  // A gathering point is picked into the bag as one of its item, and is kept as picked only once the bag has taken it
  const pickUpGatheringPlace = (placeId: string) => {
    const place = gatheringPlaces.value.find(({ id }) => id === placeId);
    if (!place || place.kind in OreItemIdBreakPoiseMap) return;
    const now = getWorldNow();
    const item = getStandingItem(place, now);
    if (!item) return;
    const addition = addInventoryItem(
      worldSessionStore.inventory,
      toItemDefinition(item, worldTablesStore.nameText),
      1,
      worldTablesStore.itemRooms,
    );
    setInventory(addition.inventory);
    setBagFullHint(addition.overflow);
    if (addition.overflow === 0) {
      gatheringPlaceIdPickedAtMap.value = new Map([...gatheringPlaceIdPickedAtMap.value, [placeId, now]]);
      recordCollection(item.id);
      events.emit("gatheringPickedUp", String(item.id));
    }
  };
  // A material source is picked into the bag as its item and taken out of the world, which keeps it where it lies when
  // The bag has no room for it
  const pickUpMaterialSourcePlace = (placeId: string) => {
    const pickUp = pickUpMaterialSource(
      materialSources.value,
      placeId,
      worldSessionStore.inventory,
      worldTablesStore.nameText,
      worldTablesStore.materialDataMap,
      worldTablesStore.itemRooms,
    );
    setInventory(pickUp.inventory);
    setBagFullHint(pickUp.overflow);
    if (pickUp.pickedItemId === undefined) return;
    pickedMaterialSourceIds.value = new Set([...pickedMaterialSourceIds.value, placeId]);
    recordCollection(pickUp.pickedItemId);
  };
  // An ore's break: its drops are placed where it stood and counted as obtained. The gathering ores and the mining
  // Outcrops break alike
  const breakOre = ({ id, kind, position }: Pick<GatheringPlace, "id" | "kind" | "position">, random: () => number) => {
    const dropCount = rollOreDropCount(random);
    placeWorldDrops(
      { id, position },
      Array.from({ length: dropCount }, () => ({ count: 1, itemId: kind })),
    );
    events.emit("achievementEvents", [
      { kind: AchievementEventKind.MaterialObtained, quantity: dropCount, targetId: String(kind) },
    ]);
  };
  // The ores a character's hit reaches are struck: each standing ore in the hit's area takes the hit's share, and one
  // That breaks drops its pieces where it lies and is kept as picked at the instant it broke
  const strikeGatheringOres = (body: KitBody, hit: OreHit, random: () => number) => {
    const now = getWorldNow();
    for (const place of gatheringPlaces.value) {
      const { id, kind, position } = place;
      const requirement = OreItemIdBreakPoiseMap[kind];
      if (!requirement || !getStandingItem(place, now) || !checkIsInAttackArea(hit.hitArea, body, { position }))
        continue;
      const brokenShare = strikeOre(oreIdBrokenShareMap.value.get(id) ?? 0, hit, requirement);
      if (brokenShare < 1) {
        oreIdBrokenShareMap.value = new Map([...oreIdBrokenShareMap.value, [id, brokenShare]]);
        continue;
      }
      gatheringPlaceIdPickedAtMap.value = new Map([...gatheringPlaceIdPickedAtMap.value, [id, now]]);
      oreIdBrokenShareMap.value = new Map([...oreIdBrokenShareMap.value].filter(([oreId]) => oreId !== id));
      breakOre(place, random);
    }
  };
  const start = (starting: {
    getRegionMaterialSourceMap: () => ReadonlyMap<RegionId, MaterialSourcePlace[]> | undefined;
  }) => {
    getRegionMaterialSourceMap.value = starting.getRegionMaterialSourceMap;
    // A drop is taken first, then a material source, and a gathering point is the general case of a pick up
    registerInteraction({
      kind: InteractionKind.PickUp,
      matches: ({ id }) => worldDrops.value.find((worldDrop) => worldDrop.id === id),
      order: InteractionDispatchOrder.PickUpWorldDrop,
      run: (_interactable, worldDrop) => {
        pickUpWorldDrop(worldDrop);
      },
    });
    registerInteraction({
      kind: InteractionKind.PickUp,
      matches: ({ id }) => materialSources.value.some((materialSource) => materialSource.id === id),
      order: InteractionDispatchOrder.PickUpMaterialSource,
      run: ({ id }) => {
        pickUpMaterialSourcePlace(id);
      },
    });
    registerInteraction({
      kind: InteractionKind.PickUp,
      matches: () => true,
      order: InteractionDispatchOrder.PickUpGatheringPlace,
      run: ({ id }) => {
        pickUpGatheringPlace(id);
      },
    });
    worldSessionStore.onWorldReady(() => {
      getSynchronizedFunction(() =>
        runInSession(
          () =>
            Promise.all([
              readMondstadtGatheringPlaces(worldTablesStore.gameDataBaseUrl),
              readGatheringItems(worldTablesStore.gameDataBaseUrl),
            ]),
          ([places, items]) => {
            gatheringItems.value = items;
            gatheringPlaces.value = places;
          },
        ),
      )();
    });
  };
  const stop = () => {
    bagFullHint.value = "";
    gatheringItems.value = [];
    gatheringPlaceIdPickedAtMap.value = new Map();
    gatheringPlaces.value = [];
    getRegionMaterialSourceMap.value = undefined;
    oreIdBrokenShareMap.value = new Map();
    pickedMaterialSourceIds.value = new Set();
    placedDropCount = 0;
    worldDrops.value = [];
  };
  return {
    bagFullHint,
    breakOre,
    materialSources,
    pickUpGatheringPlace,
    pickUpInteractables,
    pickUpMaterialSourcePlace,
    pickUpWorldDrop,
    placeWorldDrops,
    recordCollection,
    start,
    stop,
    strikeGatheringOres,
    worldDrops,
  };
});
