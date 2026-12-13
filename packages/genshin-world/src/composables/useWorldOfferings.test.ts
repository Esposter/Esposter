import type { AchievementEvent } from "#src/models/achievement/AchievementEvent";
import type { DroppedItem } from "#src/models/enemy/DroppedItem";
import type { FrostbearingTreePlace } from "#src/models/offering/FrostbearingTreePlace";
import type { OfferingProgressSave } from "#src/models/offering/OfferingProgressSave";
import type { OfferingLandmark } from "#src/models/world/OfferingLandmark";

import { englishNameText } from "#parity/englishNameText";
import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { useWorldOfferings } from "#src/composables/useWorldOfferings";
import { AchievementEventKind } from "#src/models/achievement/AchievementEventKind";
import { OfferingKind } from "#src/models/offering/OfferingKind";
import { computeBagObtainEvents } from "#src/services/achievement/computeBagObtainEvents";
import { EMPTY_WALLET } from "#src/services/inventory/constants";
import { getItemDefinition } from "#src/services/inventory/getItemDefinition";
import { readMaterialDataMap } from "#src/services/inventory/readMaterialDataMap";
import { FROSTBEARING_TREE_OFFERING_ID } from "#src/services/offering/constants";
import { offerBagItems } from "#src/services/offering/offerBagItems";
import { readFrostbearingTreeLevels } from "#src/services/offering/readFrostbearingTreeLevels";
import { useWorldPickupsStore } from "#src/store/gathering/pickups";
import { useWorldAdventureRankStore } from "#src/store/progression/adventureRank";
import { itemRooms } from "#src/store/session/itemRooms.fixture";
import { startTestWorldSession } from "#src/store/session/session.fixture";
import { QualityTier } from "genshin-engine";
import { storeToRefs } from "pinia";
import { assert, describe, expect, test, vi } from "vitest";
import { shallowRef } from "vue";

const materialDataMap = await readMaterialDataMap(GAME_DATA_LOCAL_BASE_URL);
const levels = await readFrostbearingTreeLevels(GAME_DATA_LOCAL_BASE_URL);

describe(useWorldOfferings, () => {
  test("offers the bag as it stands once the tree's levels arrive, gains the levels' Adventure EXP and drops what the bag has no room for at the tree", async () => {
    expect.hasAssertions();

    const offeringLevel = levels.find(({ items }) => items.length > 0);
    assert.exists(offeringLevel);
    const offeringItem = offeringLevel.items[0];
    assert.exists(offeringItem);
    const definition = getItemDefinition(offeringItem.itemId, englishNameText, materialDataMap);
    const worldSessionStore = startTestWorldSession(
      { gameDataBaseUrl: GAME_DATA_LOCAL_BASE_URL, materialDataMap, nameText: englishNameText },
      { inventory: { items: [], nextId: 0, quickSwapItemIds: [] }, wallet: EMPTY_WALLET },
    );
    const { events } = worldSessionStore;
    const { inventory, wallet } = storeToRefs(worldSessionStore);
    const offeringProgressMap = shallowRef<ReadonlyMap<string, OfferingProgressSave>>(
      new Map([[OfferingKind.FrostbearingTree, { heldCounts: {}, level: 1 }]]),
    );
    const gainedAdventureExps: number[] = [];
    const frostbearingTreePlace: FrostbearingTreePlace = { id: "id", position: { x: 1, z: 2 } };
    const placedDrops: [FrostbearingTreePlace, DroppedItem[]][] = [];
    const achievementEvents: AchievementEvent[][] = [];
    events.on("achievementEvents", (emitted) => {
      achievementEvents.push(emitted);
    });
    const worldAdventureRankStore = useWorldAdventureRankStore();
    vi.spyOn(worldAdventureRankStore, "gainWorldAdventureExp").mockImplementation((amount) => {
      gainedAdventureExps.push(amount);
    });
    const worldPickupsStore = useWorldPickupsStore();
    vi.spyOn(worldPickupsStore, "placeWorldDrops").mockImplementation((source, droppedItems) => {
      placedDrops.push([source, droppedItems]);
    });
    const { offerOffering } = useWorldOfferings({
      offeringLandmarks: shallowRef<OfferingLandmark[]>([]),
      offeringProgressMap,
    });
    const offer = offerOffering(OfferingKind.FrostbearingTree, frostbearingTreePlace);
    const offeredBag = {
      items: [{ definition, id: 0, quantity: offeringItem.itemCount }],
      nextId: 1,
      quickSwapItemIds: [],
    };
    inventory.value = offeredBag;
    const {
      adventureExp,
      inventory: offeredInventory,
      overflowItems,
      progress,
      wallet: paidWallet,
    } = offerBagItems(
      inventory.value,
      wallet.value,
      { heldCounts: {}, level: 1, levels },
      englishNameText,
      materialDataMap,
      itemRooms,
    );
    await offer;

    expect(inventory.value).toStrictEqual(offeredInventory);
    expect(wallet.value).toStrictEqual(paidWallet);
    expect(gainedAdventureExps).toStrictEqual([adventureExp]);
    expect(placedDrops).toStrictEqual([[frostbearingTreePlace, overflowItems]]);
    expect(offeringProgressMap.value.get(OfferingKind.FrostbearingTree)).toStrictEqual({
      heldCounts: progress.heldCounts,
      level: progress.level,
    });
    expect(achievementEvents).toStrictEqual([
      computeBagObtainEvents(offeredBag.items, offeredInventory.items),
      [
        {
          kind: AchievementEventKind.OfferingLevelReached,
          quantity: progress.level,
          targetId: String(FROSTBEARING_TREE_OFFERING_ID),
        },
      ],
    ]);
  });

  test("an offer whose levels arrive after its session has stopped offers nothing into the next session's bag", async () => {
    expect.hasAssertions();

    const offeringLevel = levels.find(({ items }) => items.length > 0);
    assert.exists(offeringLevel);
    const offeringItem = offeringLevel.items[0];
    assert.exists(offeringItem);
    const definition = getItemDefinition(offeringItem.itemId, englishNameText, materialDataMap);
    const worldSessionStore = startTestWorldSession({
      gameDataBaseUrl: GAME_DATA_LOCAL_BASE_URL,
      materialDataMap,
      nameText: englishNameText,
    });
    const { inventory } = storeToRefs(worldSessionStore);
    const offeringProgressMap = shallowRef<ReadonlyMap<string, OfferingProgressSave>>(new Map());
    const { offerOffering } = useWorldOfferings({
      offeringLandmarks: shallowRef<OfferingLandmark[]>([]),
      offeringProgressMap,
    });
    const frostbearingTreePlace: FrostbearingTreePlace = { id: "id", position: { x: 1, z: 2 } };
    const offer = offerOffering(OfferingKind.FrostbearingTree, frostbearingTreePlace);
    const worldNow = shallowRef(Temporal.Instant.fromEpochMilliseconds(0));
    const nextOfferedBag = {
      items: [{ definition, id: 0, quantity: offeringItem.itemCount }],
      nextId: 1,
      quickSwapItemIds: [],
    };
    worldSessionStore.stop();
    worldSessionStore.start(
      { getWorldNow: () => worldNow.value, qualityTier: QualityTier.High, worldNow },
      { inventory: nextOfferedBag, wallet: EMPTY_WALLET },
    );
    await offer;

    expect(inventory.value).toStrictEqual(nextOfferedBag);
    expect(offeringProgressMap.value).toStrictEqual(new Map());
  });
});
