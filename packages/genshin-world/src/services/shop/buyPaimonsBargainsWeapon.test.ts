import type { ItemDefinition } from "#src/models/inventory/ItemDefinition";
import type { PaimonsBargainsGood } from "#src/models/shop/PaimonsBargainsRotation";

import { Currency } from "#src/models/inventory/Currency";
import { ShopRefresh } from "#src/models/shop/ShopRefresh";
import {
  CurrencyItemIdMap,
  EMPTY_INVENTORY,
  EMPTY_WALLET,
  WEAPON_START_ASCENSION,
  WEAPON_START_EXPERIENCE,
  WEAPON_START_REFINEMENT,
} from "#src/services/inventory/constants";
import { buyPaimonsBargainsWeapon } from "#src/services/shop/buyPaimonsBargainsWeapon";
import { MONTHLY_NOW } from "#src/services/shop/constants.test";
import { itemRooms } from "#src/store/session/itemRooms.fixture";
import { ItemCategory } from "genshin-interface";
import { assert, describe, expect, test } from "vitest";

describe(buyPaimonsBargainsWeapon, () => {
  const WEAPON_ID = 13_502;
  const WEAPON_PRICE = 4;
  const definition: ItemDefinition = {
    category: ItemCategory.Weapon,
    id: WEAPON_ID,
    name: "a",
    rank: 1,
    rarity: 3,
    stackLimit: 1,
  };
  const getWeaponDefinition = () => definition;
  const good: PaimonsBargainsGood = {
    buyLimit: 3,
    costs: [{ count: WEAPON_PRICE, itemId: CurrencyItemIdMap[Currency.MasterlessStarglitter] }],
    goodsId: 102_007,
    itemCount: 1,
    itemId: WEAPON_ID,
    refresh: ShopRefresh.Monthly,
  };
  const wallet = { ...EMPTY_WALLET, [Currency.MasterlessStarglitter]: WEAPON_PRICE * 2 };

  test("a weapon is put in the bag and its price is taken", () => {
    expect.hasAssertions();

    const result = buyPaimonsBargainsWeapon(
      wallet,
      EMPTY_INVENTORY,
      [],
      good,
      getWeaponDefinition,
      MONTHLY_NOW,
      itemRooms,
    );

    expect(result).toStrictEqual({
      inventory: {
        items: [
          {
            ascension: WEAPON_START_ASCENSION,
            definition,
            experience: WEAPON_START_EXPERIENCE,
            id: 0,
            level: 1,
            quantity: 1,
            refinement: WEAPON_START_REFINEMENT,
          },
        ],
        nextId: 1,
        quickSwapItemIds: [],
      },
      purchases: [{ count: 1, goodsId: good.goodsId, lastPurchasedAt: MONTHLY_NOW }],
      wallet: { ...wallet, [Currency.MasterlessStarglitter]: WEAPON_PRICE },
    });
  });

  test("a weapon is refused once its limit is spent this month", () => {
    expect.hasAssertions();

    const limited = { ...good, buyLimit: 1 };
    const first = buyPaimonsBargainsWeapon(
      wallet,
      EMPTY_INVENTORY,
      [],
      limited,
      getWeaponDefinition,
      MONTHLY_NOW,
      itemRooms,
    );

    assert.exists(first);

    expect(
      buyPaimonsBargainsWeapon(
        first.wallet,
        first.inventory,
        first.purchases,
        limited,
        getWeaponDefinition,
        MONTHLY_NOW,
        itemRooms,
      ),
    ).toBeUndefined();
  });

  test("a weapon is refused when its price is unaffordable", () => {
    expect.hasAssertions();

    const poor = { ...EMPTY_WALLET, [Currency.MasterlessStarglitter]: WEAPON_PRICE - 1 };

    expect(
      buyPaimonsBargainsWeapon(poor, EMPTY_INVENTORY, [], good, getWeaponDefinition, MONTHLY_NOW, itemRooms),
    ).toBeUndefined();
  });
});
