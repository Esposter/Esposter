import type { ShopGood } from "#src/models/shop/ShopGood";

import { Currency } from "#src/models/inventory/Currency";
import { ShopRefresh } from "#src/models/shop/ShopRefresh";
import { buyHomeDepotGood } from "#src/services/home/buyHomeDepotGood";
import { EMPTY_INVENTORY, EMPTY_WALLET } from "#src/services/inventory/constants";
import { countInventoryItem } from "#src/services/inventory/countInventoryItem";
import { itemRooms } from "#src/store/session/itemRooms.fixture";
import { ItemCategory } from "genshin-interface";
import { assert, describe, expect, test } from "vitest";

describe(buyHomeDepotGood, () => {
  const ADVENTURE_RANK = 1;
  const EPOCH = Temporal.Instant.fromEpochMilliseconds(0);
  // The Monday at four in the morning of the game's time, UTC+8, after the epoch's Thursday, a week's refresh
  const WEEKLY_REFRESH = EPOCH.add({ hours: 24 * 4 - 4 });
  const FURNISHING_ID = 360_101;
  const PRICE_COUNT = 10;
  const furnishingDefinition = {
    category: ItemCategory.Furnishing,
    id: FURNISHING_ID,
    name: "",
    rank: 0,
    rarity: 0,
    stackLimit: 1,
  };
  const good: ShopGood = {
    beginTime: EPOCH.toString(),
    buyLimit: 1,
    costs: [{ count: PRICE_COUNT, itemId: 204 }],
    endTime: EPOCH.add({ hours: 24 * 365 }).toString(),
    goodsId: 213_001,
    itemCount: 1,
    itemId: FURNISHING_ID,
    minPlayerLevel: ADVENTURE_RANK,
    refresh: ShopRefresh.None,
  };

  test("buying a furnishing from the depot takes Realm Currency", () => {
    expect.hasAssertions();

    const wallet = { ...EMPTY_WALLET, [Currency.RealmCurrency]: PRICE_COUNT * 2 };
    const result = buyHomeDepotGood(
      good,
      {
        adventureRank: ADVENTURE_RANK,
        inventory: EMPTY_INVENTORY,
        itemDefinition: furnishingDefinition,
        now: EPOCH,
        purchases: [],
        wallet,
      },
      itemRooms,
    );

    assert.exists(result);

    expect(result.wallet[Currency.RealmCurrency]).toBe(PRICE_COUNT);
    expect(countInventoryItem(result.inventory.items, FURNISHING_ID)).toBe(1);
  });

  test("a purchase the wallet cannot cover is refused", () => {
    expect.hasAssertions();

    const wallet = { ...EMPTY_WALLET, [Currency.RealmCurrency]: PRICE_COUNT - 1 };

    expect(
      buyHomeDepotGood(
        good,
        {
          adventureRank: ADVENTURE_RANK,
          inventory: EMPTY_INVENTORY,
          itemDefinition: furnishingDefinition,
          now: EPOCH,
          purchases: [],
          wallet,
        },
        itemRooms,
      ),
    ).toBeUndefined();
  });

  test("a weekly good's limit returns at its weekly refresh", () => {
    expect.hasAssertions();

    const weeklyGood = { ...good, refresh: ShopRefresh.Weekly };
    const wallet = { ...EMPTY_WALLET, [Currency.RealmCurrency]: PRICE_COUNT * 2 };
    const boughtLastWeek = [
      { count: 1, goodsId: weeklyGood.goodsId, lastPurchasedAt: WEEKLY_REFRESH.subtract({ hours: 1 }) },
    ];
    const boughtThisWeek = [
      { count: 1, goodsId: weeklyGood.goodsId, lastPurchasedAt: WEEKLY_REFRESH.add({ hours: 1 }) },
    ];
    const buy = (purchases: typeof boughtLastWeek, now: Temporal.Instant) =>
      buyHomeDepotGood(
        weeklyGood,
        {
          adventureRank: ADVENTURE_RANK,
          inventory: EMPTY_INVENTORY,
          itemDefinition: furnishingDefinition,
          now,
          purchases,
          wallet,
        },
        itemRooms,
      );

    expect(buy(boughtLastWeek, WEEKLY_REFRESH.add({ hours: 2 }))?.wallet[Currency.RealmCurrency]).toBe(PRICE_COUNT);
    expect(buy(boughtThisWeek, WEEKLY_REFRESH.add({ hours: 2 }))).toBeUndefined();
  });
});
