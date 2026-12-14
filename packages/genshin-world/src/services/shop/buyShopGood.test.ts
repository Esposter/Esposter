import type { Inventory } from "#src/models/inventory/Inventory";
import type { ItemDefinition } from "#src/models/inventory/ItemDefinition";
import type { MaterialData } from "#src/models/inventory/MaterialData";
import type { Wallet } from "#src/models/inventory/Wallet";
import type { ShopGood } from "#src/models/shop/ShopGood";
import type { ShopPurchase } from "#src/models/shop/ShopPurchase";

import { Currency } from "#src/models/inventory/Currency";
import { MaterialType } from "#src/models/inventory/MaterialType";
import { ShopRefresh } from "#src/models/shop/ShopRefresh";
import {
  CurrencyItemIdMap,
  EMPTY_INVENTORY,
  EMPTY_WALLET,
  INVENTORY_KIND_LIMIT,
  MORA_ITEM_ID,
} from "#src/services/inventory/constants";
import { getItemDefinition } from "#src/services/inventory/getItemDefinition";
import { buyShopGood } from "#src/services/shop/buyShopGood";
import { MONTHLY_NOW } from "#src/services/shop/constants.test";
import { getFishDefinition } from "#src/services/shop/getFishDefinition.test";
import { getNoItemDefinition } from "#src/services/shop/getNoItemDefinition.test";
import { itemRooms } from "#src/store/session/itemRooms.fixture";
import { ItemCategory } from "genshin-interface";
import { describe, expect, test } from "vitest";

// The game's rooms are the same in every case, so a case names only the arguments it varies
const buy = (
  wallet: Wallet,
  inventory: Inventory,
  getGoodItemDefinition: (itemId: number) => ItemDefinition,
  purchases: ShopPurchase[],
  good: ShopGood,
  adventureRank: number,
  now: Temporal.Instant,
) => buyShopGood(wallet, inventory, getGoodItemDefinition, purchases, good, adventureRank, now, itemRooms);

describe(buyShopGood, () => {
  const ADVENTURE_RANK = 4;
  const STARGLITTER_PRICE = 5;
  const STARGLITTER_WALLET = { ...EMPTY_WALLET, [Currency.MasterlessStarglitter]: STARGLITTER_PRICE * 2 };
  const STARGLITTER_WALLET_AFTER_FATE = {
    ...STARGLITTER_WALLET,
    [Currency.IntertwinedFate]: 1,
    [Currency.MasterlessStarglitter]: STARGLITTER_PRICE,
  };
  const EPOCH = Temporal.Instant.fromEpochMilliseconds(0);
  // Today's refresh, four hours before the moment
  const DAILY_REFRESH = MONTHLY_NOW.subtract({ hours: 4 });
  const fateGood: ShopGood = {
    beginTime: EPOCH.toString(),
    buyLimit: 0,
    costs: [{ count: STARGLITTER_PRICE, itemId: CurrencyItemIdMap[Currency.MasterlessStarglitter] }],
    endTime: EPOCH.add({ hours: 24 * 365 }).toString(),
    goodsId: 102_003,
    itemCount: 1,
    itemId: CurrencyItemIdMap[Currency.IntertwinedFate],
    minPlayerLevel: ADVENTURE_RANK,
    refresh: ShopRefresh.Monthly,
  };
  const limitedGood: ShopGood = { ...fateGood, buyLimit: 1 };

  const GROCERY_ITEM_ID = 3000;
  const GROCERY_NAME_TEXT_ID = "1";
  const GROCERY_NAME = "a";
  const MORA_PRICE = 3;
  // A Souvenir Shop's goods are paid in its region's Sigil, here Mondstadt's Anemo Sigil, and give Mora or an item
  const SIGIL_PRICE = 2;
  const SIGIL_MORA_COUNT = 5;
  const groceryMaterial: MaterialData = {
    id: GROCERY_ITEM_ID,
    materialType: MaterialType.Exchange,
    nameTextId: GROCERY_NAME_TEXT_ID,
    rank: 1,
    rarity: 1,
    stackLimit: 99,
  };
  const getGroceryItemDefinition = (itemId: number) =>
    getItemDefinition(itemId, { [GROCERY_NAME_TEXT_ID]: GROCERY_NAME }, new Map([[GROCERY_ITEM_ID, groceryMaterial]]));
  const groceryGood: ShopGood = {
    beginTime: EPOCH.toString(),
    buyLimit: 0,
    costs: [{ count: MORA_PRICE, itemId: MORA_ITEM_ID }],
    endTime: EPOCH.add({ hours: 24 * 365 }).toString(),
    goodsId: 3001,
    itemCount: 1,
    itemId: GROCERY_ITEM_ID,
    minPlayerLevel: ADVENTURE_RANK,
    refresh: ShopRefresh.None,
  };

  test("should take the price and give the item's currency, keeping no purchase of a good with no limit", () => {
    expect.hasAssertions();

    const result = buy(
      STARGLITTER_WALLET,
      EMPTY_INVENTORY,
      getNoItemDefinition,
      [],
      fateGood,
      ADVENTURE_RANK,
      MONTHLY_NOW,
    );

    expect(result?.wallet[Currency.MasterlessStarglitter]).toBe(STARGLITTER_PRICE);
    expect(result?.wallet[Currency.IntertwinedFate]).toBe(1);
    expect(result?.inventory).toStrictEqual(EMPTY_INVENTORY);
    expect(result?.purchases).toStrictEqual([]);
  });

  test("should refuse a good the wallet cannot pay for", () => {
    expect.hasAssertions();

    const wallet = { ...EMPTY_WALLET, [Currency.MasterlessStarglitter]: STARGLITTER_PRICE - 1 };

    expect(
      buy(wallet, EMPTY_INVENTORY, getNoItemDefinition, [], fateGood, ADVENTURE_RANK, MONTHLY_NOW),
    ).toBeUndefined();
  });

  test("should refuse a good below the Adventure Rank it shows from", () => {
    expect.hasAssertions();

    const wallet = { ...EMPTY_WALLET, [Currency.MasterlessStarglitter]: STARGLITTER_PRICE };

    expect(
      buy(wallet, EMPTY_INVENTORY, getNoItemDefinition, [], fateGood, ADVENTURE_RANK - 1, MONTHLY_NOW),
    ).toBeUndefined();
  });

  test("a purchase past the limit is refused", () => {
    expect.hasAssertions();

    const boughtThisMonth = [
      { count: 1, goodsId: limitedGood.goodsId, lastPurchasedAt: MONTHLY_NOW.subtract({ hours: 24 }) },
    ];
    const boughtLastMonth = [
      { count: 1, goodsId: limitedGood.goodsId, lastPurchasedAt: MONTHLY_NOW.subtract({ hours: 24 * 10 }) },
    ];

    expect(
      buy(
        STARGLITTER_WALLET,
        EMPTY_INVENTORY,
        getNoItemDefinition,
        boughtThisMonth,
        limitedGood,
        ADVENTURE_RANK,
        MONTHLY_NOW,
      ),
    ).toBeUndefined();
    expect(
      buy(
        STARGLITTER_WALLET,
        EMPTY_INVENTORY,
        getNoItemDefinition,
        boughtLastMonth,
        limitedGood,
        ADVENTURE_RANK,
        MONTHLY_NOW,
      ),
    ).toStrictEqual({
      inventory: EMPTY_INVENTORY,
      purchases: [{ count: 1, goodsId: limitedGood.goodsId, lastPurchasedAt: MONTHLY_NOW }],
      wallet: STARGLITTER_WALLET_AFTER_FATE,
    });
  });

  test("a daily good's limit returns at the daily refresh", () => {
    expect.hasAssertions();

    const dailyGood = { ...limitedGood, refresh: ShopRefresh.Daily };
    const boughtBeforeRefresh = [
      { count: 1, goodsId: dailyGood.goodsId, lastPurchasedAt: DAILY_REFRESH.subtract({ hours: 1 }) },
    ];
    const boughtAfterRefresh = [
      { count: 1, goodsId: dailyGood.goodsId, lastPurchasedAt: DAILY_REFRESH.add({ hours: 1 }) },
    ];

    expect(
      buy(
        STARGLITTER_WALLET,
        EMPTY_INVENTORY,
        getNoItemDefinition,
        boughtBeforeRefresh,
        dailyGood,
        ADVENTURE_RANK,
        MONTHLY_NOW,
      ),
    ).toStrictEqual({
      inventory: EMPTY_INVENTORY,
      purchases: [{ count: 1, goodsId: dailyGood.goodsId, lastPurchasedAt: MONTHLY_NOW }],
      wallet: STARGLITTER_WALLET_AFTER_FATE,
    });
    expect(
      buy(
        STARGLITTER_WALLET,
        EMPTY_INVENTORY,
        getNoItemDefinition,
        boughtAfterRefresh,
        dailyGood,
        ADVENTURE_RANK,
        MONTHLY_NOW,
      ),
    ).toBeUndefined();
  });

  test("a good with no refresh stays bought", () => {
    expect.hasAssertions();

    const unrefreshedGood = { ...limitedGood, refresh: ShopRefresh.None };
    const bought = [
      { count: 1, goodsId: unrefreshedGood.goodsId, lastPurchasedAt: MONTHLY_NOW.subtract({ hours: 24 * 5 }) },
    ];

    expect(
      buy(
        STARGLITTER_WALLET,
        EMPTY_INVENTORY,
        getNoItemDefinition,
        bought,
        unrefreshedGood,
        ADVENTURE_RANK,
        MONTHLY_NOW,
      ),
    ).toBeUndefined();
    expect(
      buy(
        STARGLITTER_WALLET,
        EMPTY_INVENTORY,
        getNoItemDefinition,
        bought,
        unrefreshedGood,
        ADVENTURE_RANK,
        MONTHLY_NOW.add({ hours: 24 }),
      ),
    ).toBeUndefined();
  });

  test("a good is not offered outside its sale dates", () => {
    expect.hasAssertions();

    const wallet = { ...EMPTY_WALLET, [Currency.MasterlessStarglitter]: STARGLITTER_PRICE };
    const notYetBegun = { ...fateGood, beginTime: MONTHLY_NOW.add({ hours: 1 }).toString() };
    const ended = { ...fateGood, endTime: MONTHLY_NOW.subtract({ hours: 1 }).toString() };

    expect(
      buy(wallet, EMPTY_INVENTORY, getNoItemDefinition, [], notYetBegun, ADVENTURE_RANK, MONTHLY_NOW),
    ).toBeUndefined();
    expect(buy(wallet, EMPTY_INVENTORY, getNoItemDefinition, [], ended, ADVENTURE_RANK, MONTHLY_NOW)).toBeUndefined();
  });

  test("buying a grocery ingredient into an empty bag adds it to the bag", () => {
    expect.hasAssertions();

    const wallet = { ...EMPTY_WALLET, [Currency.Mora]: MORA_PRICE * 2 };
    const result = buy(wallet, EMPTY_INVENTORY, getGroceryItemDefinition, [], groceryGood, ADVENTURE_RANK, MONTHLY_NOW);

    expect(result?.wallet[Currency.Mora]).toBe(MORA_PRICE);
    expect(result?.inventory.items).toStrictEqual([
      {
        definition: {
          category: ItemCategory.Material,
          id: GROCERY_ITEM_ID,
          name: GROCERY_NAME,
          rank: groceryMaterial.rank,
          rarity: groceryMaterial.rarity,
          stackLimit: groceryMaterial.stackLimit,
        },
        id: 0,
        quantity: 1,
      },
    ]);
  });

  test("sigils are traded for Mora or a material", () => {
    expect.hasAssertions();

    const wallet = { ...EMPTY_WALLET, [Currency.AnemoSigil]: SIGIL_PRICE * 2 };
    const moraGood: ShopGood = {
      ...groceryGood,
      costs: [{ count: SIGIL_PRICE, itemId: CurrencyItemIdMap[Currency.AnemoSigil] }],
      goodsId: 3002,
      itemCount: SIGIL_MORA_COUNT,
      itemId: MORA_ITEM_ID,
    };
    const moraResult = buy(
      wallet,
      EMPTY_INVENTORY,
      getGroceryItemDefinition,
      [],
      moraGood,
      ADVENTURE_RANK,
      MONTHLY_NOW,
    );

    expect(moraResult?.wallet[Currency.AnemoSigil]).toBe(SIGIL_PRICE);
    expect(moraResult?.wallet[Currency.Mora]).toBe(SIGIL_MORA_COUNT);

    const materialGood: ShopGood = {
      ...groceryGood,
      costs: [{ count: SIGIL_PRICE, itemId: CurrencyItemIdMap[Currency.AnemoSigil] }],
      goodsId: 3003,
    };
    const materialResult = buy(
      wallet,
      EMPTY_INVENTORY,
      getGroceryItemDefinition,
      [],
      materialGood,
      ADVENTURE_RANK,
      MONTHLY_NOW,
    );

    expect(materialResult?.wallet[Currency.AnemoSigil]).toBe(SIGIL_PRICE);
    expect(materialResult?.inventory.items).toStrictEqual([
      { definition: getGroceryItemDefinition(GROCERY_ITEM_ID), id: 0, quantity: 1 },
    ]);
  });

  test("a purchase the bag cannot hold whole is refused", () => {
    expect.hasAssertions();

    const wallet = { ...EMPTY_WALLET, [Currency.Mora]: MORA_PRICE * 2 };
    const fullBag: Inventory = {
      items: Array.from({ length: INVENTORY_KIND_LIMIT }, (_value, index) => ({
        definition: {
          category: ItemCategory.Material,
          id: index + 1,
          name: GROCERY_NAME,
          rank: groceryMaterial.rank,
          rarity: groceryMaterial.rarity,
          stackLimit: groceryMaterial.stackLimit,
        },
        id: index,
        quantity: 1,
      })),
      nextId: INVENTORY_KIND_LIMIT,
      quickSwapItemIds: [],
    };

    expect(
      buy(wallet, fullBag, getGroceryItemDefinition, [], groceryGood, ADVENTURE_RANK, MONTHLY_NOW),
    ).toBeUndefined();
  });

  const FISH_ITEM_ID = 9001;
  // A good a player buys with fish from the bag, as a Fishing Association's bait is bought with Medaka
  const fishPricedGood: ShopGood = { ...groceryGood, costs: [{ count: 2, itemId: FISH_ITEM_ID }], goodsId: 3002 };

  test("a good priced in a fish is paid from the bag and gives its item", () => {
    expect.hasAssertions();

    const inventory = {
      items: [{ definition: getFishDefinition(FISH_ITEM_ID), id: 0, quantity: 2 }],
      nextId: 1,
      quickSwapItemIds: [],
    };
    const result = buy(
      EMPTY_WALLET,
      inventory,
      getGroceryItemDefinition,
      [],
      fishPricedGood,
      ADVENTURE_RANK,
      MONTHLY_NOW,
    );

    expect(result?.inventory.items).toStrictEqual([
      { definition: getGroceryItemDefinition(GROCERY_ITEM_ID), id: 1, quantity: 1 },
    ]);
  });

  test("a good priced in a fish the bag lacks is refused", () => {
    expect.hasAssertions();

    const inventory = {
      items: [{ definition: getFishDefinition(FISH_ITEM_ID), id: 0, quantity: 1 }],
      nextId: 1,
      quickSwapItemIds: [],
    };

    expect(
      buy(EMPTY_WALLET, inventory, getGroceryItemDefinition, [], fishPricedGood, ADVENTURE_RANK, MONTHLY_NOW),
    ).toBeUndefined();
  });

  // A good bought with several fish at once, as a Windtangler is bought with four kinds, made up here in that shape
  const SECOND_FISH_ITEM_ID = 9002;
  const THIRD_FISH_ITEM_ID = 9003;
  const FOURTH_FISH_ITEM_ID = 9004;
  const multiFishGood: ShopGood = {
    ...groceryGood,
    costs: [
      { count: 2, itemId: FISH_ITEM_ID },
      { count: 1, itemId: SECOND_FISH_ITEM_ID },
      { count: 1, itemId: THIRD_FISH_ITEM_ID },
      { count: 1, itemId: FOURTH_FISH_ITEM_ID },
    ],
    goodsId: 3003,
  };

  test("a good priced in several fish is paid from the bag only when the bag holds every fish", () => {
    expect.hasAssertions();

    const inventory = {
      items: [
        { definition: getFishDefinition(FISH_ITEM_ID), id: 0, quantity: 2 },
        { definition: getFishDefinition(SECOND_FISH_ITEM_ID), id: 1, quantity: 1 },
        { definition: getFishDefinition(THIRD_FISH_ITEM_ID), id: 2, quantity: 1 },
        { definition: getFishDefinition(FOURTH_FISH_ITEM_ID), id: 3, quantity: 1 },
      ],
      nextId: 4,
      quickSwapItemIds: [],
    };
    const result = buy(
      EMPTY_WALLET,
      inventory,
      getGroceryItemDefinition,
      [],
      multiFishGood,
      ADVENTURE_RANK,
      MONTHLY_NOW,
    );

    expect(result?.inventory.items).toStrictEqual([
      { definition: getGroceryItemDefinition(GROCERY_ITEM_ID), id: 4, quantity: 1 },
    ]);
  });

  test("a good priced in several fish is refused when the bag lacks one of them", () => {
    expect.hasAssertions();

    const inventory = {
      items: [
        { definition: getFishDefinition(FISH_ITEM_ID), id: 0, quantity: 2 },
        { definition: getFishDefinition(SECOND_FISH_ITEM_ID), id: 1, quantity: 1 },
        { definition: getFishDefinition(THIRD_FISH_ITEM_ID), id: 2, quantity: 1 },
      ],
      nextId: 3,
      quickSwapItemIds: [],
    };

    expect(
      buy(EMPTY_WALLET, inventory, getGroceryItemDefinition, [], multiFishGood, ADVENTURE_RANK, MONTHLY_NOW),
    ).toBeUndefined();
  });

  // The Card Shop sells its cards for Lucky Coins, a material the bag holds.
  // Here it is made up in the same shape as the Grocery shop's.
  const LUCKY_COIN_ITEM_ID = 3200;
  const CARD_ITEM_ID = 3300;
  const CARD_NAME_TEXT_ID = "2";
  const CARD_NAME = "b";
  const luckyCoinMaterial: MaterialData = { ...groceryMaterial, id: LUCKY_COIN_ITEM_ID };
  const cardMaterial: MaterialData = { ...groceryMaterial, id: CARD_ITEM_ID };
  const getCardShopItemDefinition = (itemId: number) =>
    getItemDefinition(
      itemId,
      { [CARD_NAME_TEXT_ID]: CARD_NAME, [GROCERY_NAME_TEXT_ID]: GROCERY_NAME },
      new Map([
        [CARD_ITEM_ID, cardMaterial],
        [LUCKY_COIN_ITEM_ID, luckyCoinMaterial],
      ]),
    );
  const cardShopGood: ShopGood = {
    ...groceryGood,
    costs: [{ count: 2, itemId: LUCKY_COIN_ITEM_ID }],
    goodsId: 9001,
    itemId: CARD_ITEM_ID,
  };

  test("a card the player cannot afford is not sold", () => {
    expect.hasAssertions();

    const inventory = {
      items: [{ definition: getCardShopItemDefinition(LUCKY_COIN_ITEM_ID), id: 0, quantity: 1 }],
      nextId: 1,
      quickSwapItemIds: [],
    };

    expect(
      buy(EMPTY_WALLET, inventory, getCardShopItemDefinition, [], cardShopGood, ADVENTURE_RANK, MONTHLY_NOW),
    ).toBeUndefined();
  });

  test("a card is bought with Lucky Coins", () => {
    expect.hasAssertions();

    const inventory = {
      items: [{ definition: getCardShopItemDefinition(LUCKY_COIN_ITEM_ID), id: 0, quantity: 3 }],
      nextId: 1,
      quickSwapItemIds: [],
    };
    const result = buy(
      EMPTY_WALLET,
      inventory,
      getCardShopItemDefinition,
      [],
      cardShopGood,
      ADVENTURE_RANK,
      MONTHLY_NOW,
    );

    expect(result?.inventory.items).toStrictEqual([
      { definition: getCardShopItemDefinition(LUCKY_COIN_ITEM_ID), id: 0, quantity: 1 },
      { definition: getCardShopItemDefinition(CARD_ITEM_ID), id: 1, quantity: 1 },
    ]);
  });
});
