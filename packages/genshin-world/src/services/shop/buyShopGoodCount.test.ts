import type { ShopGood } from "#src/models/shop/ShopGood";

import { Currency } from "#src/models/inventory/Currency";
import { ShopRefresh } from "#src/models/shop/ShopRefresh";
import { CurrencyItemIdMap, EMPTY_INVENTORY, EMPTY_WALLET, MORA_ITEM_ID } from "#src/services/inventory/constants";
import { buyShopGoodCount } from "#src/services/shop/buyShopGoodCount";
import { MONTHLY_NOW } from "#src/services/shop/constants.test";
import { getNoItemDefinition } from "#src/services/shop/getNoItemDefinition.test";
import { itemRooms } from "#src/store/session/itemRooms.fixture";
import { describe, expect, test } from "vitest";

describe(buyShopGoodCount, () => {
  const ADVENTURE_RANK = 4;
  const MORA_PRICE = 3;
  const EPOCH = Temporal.Instant.fromEpochMilliseconds(0);
  const GOOD: ShopGood = {
    beginTime: EPOCH.toString(),
    buyLimit: 0,
    costs: [{ count: MORA_PRICE, itemId: MORA_ITEM_ID }],
    endTime: EPOCH.add({ hours: 876_000 }).toString(),
    goodsId: 1,
    itemCount: 1,
    itemId: CurrencyItemIdMap[Currency.AnemoSigil],
    minPlayerLevel: 1,
    refresh: ShopRefresh.None,
  };

  test("buying a good from the screen spends its costs and gives the good", () => {
    expect.hasAssertions();

    const { purchases, wallet } = buyShopGoodCount(
      { ...EMPTY_WALLET, [Currency.Mora]: 100 },
      EMPTY_INVENTORY,
      getNoItemDefinition,
      [],
      { ...GOOD, buyLimit: 2 },
      2,
      ADVENTURE_RANK,
      MONTHLY_NOW,
      itemRooms,
    );

    expect(wallet[Currency.Mora]).toBe(100 - MORA_PRICE * 2);
    expect(wallet[Currency.AnemoSigil]).toBe(2);
    expect(purchases).toStrictEqual([{ count: 2, goodsId: GOOD.goodsId, lastPurchasedAt: MONTHLY_NOW }]);
  });

  test("a count past what the player can pay buys what it can", () => {
    expect.hasAssertions();

    const { wallet } = buyShopGoodCount(
      { ...EMPTY_WALLET, [Currency.Mora]: 7 },
      EMPTY_INVENTORY,
      getNoItemDefinition,
      [],
      GOOD,
      5,
      ADVENTURE_RANK,
      MONTHLY_NOW,
      itemRooms,
    );

    expect(wallet[Currency.Mora]).toBe(1);
    expect(wallet[Currency.AnemoSigil]).toBe(2);
  });
});
