import type { MaterialRow } from "#src/models/genshinAssets/shared/MaterialRow";
import type { ExcelShopGoodsRow } from "#src/models/genshinAssets/shops/ExcelShopGoodsRow";
import type { CookingRecipe, EnemyDropFamilyRow } from "genshin-world";

import { readPublishedGameData } from "#src/services/gameData/readPublishedGameData";
import { WEAPON_TABLE_NAME } from "#src/services/genshinAssets/archive/constants";
import { readCookingRecipes } from "#src/services/genshinAssets/cooking/readCookingRecipes";
import { buildItems } from "#src/services/genshinAssets/items/buildItems";
import { MATERIAL_TABLE_NAME, UNLOCK_GADGET_APPEARANCE_USE_OP } from "#src/services/genshinAssets/items/constants";
import { FISHING_ASSOCIATION_SHOPS, GOOD_HUNTER_SHOP_TYPE } from "#src/services/genshinAssets/shops/constants";
import { SHOP_GOODS_TABLE_NAME } from "#src/services/genshinText/constants";
import { readExcelTable } from "#src/services/genshinText/readExcelTable";
import { takeOne } from "@esposter/shared";
import {
  CookingFoodType,
  CookingQuality,
  DestroyRule,
  GadgetKind,
  GameDataset,
  MAX_ITEM_QUANTITY,
} from "genshin-world/definitions";
import { beforeEach, describe, expect, test, vi } from "vitest";

vi.mock(import("#src/services/gameData/readPublishedGameData"), () => ({
  readPublishedGameData: vi.fn<(...args: unknown[]) => Promise<never>>(),
}));
vi.mock(import("#src/services/genshinAssets/expeditions/readMondstadtExpeditionPlaces"), () => ({
  readMondstadtExpeditionPlaces: vi.fn<() => never[]>(() => []),
}));
vi.mock(import("#src/services/genshinAssets/cooking/readCookingRecipes"), () => ({
  readCookingRecipes: vi.fn<() => CookingRecipe[]>(() => []),
}));
vi.mock(import("#src/services/genshinText/readExcelTable"), () => ({ readExcelTable: vi.fn<() => never[]>(() => []) }));

describe(buildItems, () => {
  const TREE_ITEM_ID = 107010;

  const TREE_REWARD_ITEM_ID = 2000;

  const REPUTATION_REWARD_ITEM_ID = 140004;

  const GADGET_ITEM_ID = 1001;
  const GROCERY_ITEM_ID = 3000;

  const ADVENTURE_EXP_ID = 102;

  const DISH_ITEM_ID = 108_011;
  const INSTRUCTION_ITEM_ID = 109_101;

  const BATCH_CONSUMABLE_ITEM_ID = 7001;
  const QUEST_CONSUMABLE_ITEM_ID = 7002;

  const DESTROYABLE_ITEM_ID = 100_001;

  const FISH_ITEM_ID = 3001;
  const FONTAINE_FISHING_SHOP_TYPE = takeOne(
    FISHING_ASSOCIATION_SHOPS.filter(({ stem }) => stem === "fontaineFishing"),
    0,
  ).shopType;
  const UNKNOWN_ITEM_ID = 99_999;
  const WEAPON_ITEM_ID = 11_426;

  const OFFERING_TAKEN_ITEM_ID = 110_001;
  const OFFERING_PAID_ITEM_ID = 110_002;
  const POOL_PAID_ITEM_ID = 110_003;

  const createShopGood = (shopType: number, itemId: number): ExcelShopGoodsRow => ({
    beginTime: "1970-01-01 00:00:00",
    buyLimit: 0,
    costHcoin: 0,
    costItems: [{ count: 1, id: FISH_ITEM_ID }],
    costMcoin: 0,
    costScoin: 0,
    endTime: "1970-01-01 00:00:00",
    goodsId: 1,
    itemCount: 1,
    itemId,
    minPlayerLevel: 0,
    rotateId: 0,
    shopType,
    subTabId: 0,
  });

  const materialRows = [
    {
      foodQuality: "",
      id: ADVENTURE_EXP_ID,
      itemUse: [],
      materialType: "MATERIAL_EXP_FRUIT",
      nameTextMapHash: 1,
      rank: 1,
      rankLevel: 1,
      stackLimit: 99,
    },
    {
      foodQuality: "",
      id: TREE_ITEM_ID,
      itemUse: [],
      materialType: "MATERIAL_ELEC_CRYSTAL",
      nameTextMapHash: 2,
      rank: 1,
      rankLevel: 2,
      stackLimit: 99,
    },
    {
      foodQuality: "",
      id: TREE_REWARD_ITEM_ID,
      itemUse: [],
      materialType: "MATERIAL_ADSORBATE",
      nameTextMapHash: 3,
      rank: 1,
      rankLevel: 3,
      stackLimit: 99,
    },
    {
      foodQuality: "FOOD_QUALITY_STRANGE",
      id: DISH_ITEM_ID,
      itemUse: [],
      materialType: "MATERIAL_FOOD",
      nameTextMapHash: 5,
      rank: 1,
      rankLevel: 1,
      stackLimit: 99,
    },
    {
      id: INSTRUCTION_ITEM_ID,
      itemUse: [],
      materialType: "MATERIAL_CONSUME",
      nameTextMapHash: 6,
      rank: 1,
      rankLevel: 1,
      stackLimit: 99,
    },
    {
      foodQuality: "",
      id: REPUTATION_REWARD_ITEM_ID,
      itemUse: [],
      materialType: "MATERIAL_FLYCLOAK",
      nameTextMapHash: 4,
      rank: 1,
      rankLevel: 4,
      stackLimit: 1,
    },
    {
      foodQuality: "",
      id: GADGET_ITEM_ID,
      itemUse: [],
      materialType: "MATERIAL_WIDGET",
      nameTextMapHash: 5,
      rank: 1,
      rankLevel: 1,
      stackLimit: 1,
    },
    {
      foodQuality: "",
      id: GROCERY_ITEM_ID,
      itemUse: [],
      materialType: "MATERIAL_ADSORBATE",
      nameTextMapHash: 5,
      rank: 1,
      rankLevel: 1,
      stackLimit: 99,
    },
    {
      foodQuality: "",
      id: OFFERING_TAKEN_ITEM_ID,
      itemUse: [],
      materialType: "MATERIAL_ELEC_CRYSTAL",
      nameTextMapHash: 7,
      rank: 1,
      rankLevel: 2,
      stackLimit: 99,
    },
    {
      foodQuality: "",
      id: OFFERING_PAID_ITEM_ID,
      itemUse: [],
      materialType: "MATERIAL_ADSORBATE",
      nameTextMapHash: 8,
      rank: 1,
      rankLevel: 3,
      stackLimit: 99,
    },
    {
      foodQuality: "",
      id: POOL_PAID_ITEM_ID,
      itemUse: [],
      materialType: "MATERIAL_ADSORBATE",
      nameTextMapHash: 9,
      rank: 1,
      rankLevel: 3,
      stackLimit: 99,
    },
  ] satisfies MaterialRow[];

  // The published drop families whose materials the items table takes, the Hilichurls' among them
  const dropFamilies = [
    {
      family: "Hilichurls",
      materials: [
        { expectedCount: 0.4202, itemId: 112005, tier: 0 },
        { expectedCount: 0.112, itemId: 112006, tier: 1 },
        { expectedCount: 0.028, itemId: 112007, tier: 2 },
      ],
      mora: 32,
    },
  ] satisfies EnemyDropFamilyRow[];
  let materialTable: MaterialRow[] = [];
  let itemTables: Record<string, unknown[]> = {};

  beforeEach(() => {
    const dropItemRows = dropFamilies.flatMap(({ materials }) =>
      materials.map(({ itemId }) => ({ ...takeOne(materialRows, 0), id: itemId, nameTextMapHash: itemId })),
    );
    materialTable = [...materialRows, ...dropItemRows];
    itemTables = { [MATERIAL_TABLE_NAME]: materialTable };
    vi.mocked(readExcelTable).mockImplementation((tableName) => itemTables[tableName] ?? []);
    vi.mocked(readPublishedGameData).mockImplementation((key) => {
      if (key === "enemies/dropFamilies") return Promise.resolve(dropFamilies);
      if (key === "offerings/frostbearingTree")
        return Promise.resolve([
          {
            items: [{ itemCount: 1, itemId: TREE_ITEM_ID }],
            level: 1,
            reward: { kind: "fixed", rewards: [{ itemCount: 1, itemId: ADVENTURE_EXP_ID }] },
          },
          {
            items: [{ itemCount: 10, itemId: TREE_ITEM_ID }],
            level: 2,
            reward: { kind: "fixed", rewards: [{ itemCount: 5, itemId: TREE_REWARD_ITEM_ID }] },
          },
        ]);
      if (key === "offerings/nordkalaiOffering01")
        return Promise.resolve([
          {
            items: [{ itemCount: 2, itemId: OFFERING_TAKEN_ITEM_ID }],
            level: 1,
            reward: { kind: "fixed", rewards: [{ itemCount: 1, itemId: OFFERING_PAID_ITEM_ID }] },
          },
        ]);
      if (key === "offerings/amritaPool")
        return Promise.resolve([
          { items: [], level: 1, reward: { kind: "pool", sets: [[{ itemCount: 1, itemId: POOL_PAID_ITEM_ID }]] } },
        ]);
      if (key === "gadgets/gadgets")
        return Promise.resolve([
          {
            cooldownGroup: 0,
            cooldownOnFailSeconds: 0,
            cooldownSeconds: 0,
            gatherItemId: 0,
            id: GADGET_ITEM_ID,
            isEquipable: true,
            kind: GadgetKind.Detector,
            maxCountByPlayer: 0,
            maxCountInScene: 0,
            maxPoints: 0,
            region: "",
          },
        ]);
      if (key === "shops/mondstadtGeneralGoods") return Promise.resolve([{ itemId: GROCERY_ITEM_ID }]);
      if (key === "reputation/mondstadt")
        return Promise.resolve({
          bounties: [],
          bountyTargets: [],
          explores: [],
          huntingRegions: [],
          levels: [
            {
              functionIds: [],
              goodsIds: [],
              level: 8,
              nextLevelExp: 0,
              requestGroupId: 1,
              reward: { exp: 0, items: [{ count: 1, id: REPUTATION_REWARD_ITEM_ID }] },
            },
          ],
          quests: [],
          requests: [],
        });
      return Promise.resolve([]);
    });
  });

  test("publishes every item the sources name, less the wallet's", async () => {
    expect.hasAssertions();

    const built = await buildItems();

    const items = built[`${GameDataset.Items}/materials`] as { id: number }[];

    expect(items.map(({ id }) => id)).toMatchInlineSnapshot(`
      [
        1001,
        2000,
        3000,
        107010,
        108011,
        109101,
        110001,
        110002,
        110003,
        112005,
        112006,
        112007,
        140004,
      ]
    `);
  });

  test("publishes the items every offering's levels take or pay, not only the Frostbearing Tree's", async () => {
    expect.hasAssertions();

    const built = await buildItems();

    const itemIds = (built[`${GameDataset.Items}/materials`] as { id: number }[]).map(({ id }) => id);

    expect(itemIds).toContain(OFFERING_TAKEN_ITEM_ID);
    expect(itemIds).toContain(OFFERING_PAID_ITEM_ID);
    expect(itemIds).toContain(POOL_PAID_ITEM_ID);
  });

  test("a gadget appears in the gadget tab", async () => {
    expect.hasAssertions();

    const built = await buildItems();

    const items = built[`${GameDataset.Items}/materials`] as { id: number }[];

    expect(items.filter(({ id }) => id === GADGET_ITEM_ID)).toStrictEqual([
      { id: GADGET_ITEM_ID, materialType: "MATERIAL_WIDGET", nameTextId: "5", rank: 1, rarity: 1, stackLimit: 1 },
    ]);
  });

  test("publishes a material's destroy rule as its table gives it", async () => {
    expect.hasAssertions();

    itemTables[MATERIAL_TABLE_NAME] = [
      ...materialTable,
      {
        destroyRule: DestroyRule.ReturnMaterial,
        foodQuality: "",
        id: DESTROYABLE_ITEM_ID,
        itemUse: [],
        materialType: "MATERIAL_CONSUME",
        nameTextMapHash: 8,
        rank: 1,
        rankLevel: 1,
        stackLimit: 99,
      },
    ];

    const built = await buildItems();

    const items = built[`${GameDataset.Items}/materials`] as { id: number }[];

    expect(items.filter(({ id }) => id === DESTROYABLE_ITEM_ID)).toStrictEqual([
      {
        destroyRule: DestroyRule.ReturnMaterial,
        id: DESTROYABLE_ITEM_ID,
        materialType: "MATERIAL_CONSUME",
        nameTextId: "8",
        rank: 1,
        rarity: 1,
        stackLimit: 99,
      },
    ]);
  });

  test("publishes the dish a cook recipe yields", async () => {
    expect.hasAssertions();

    vi.mocked(readCookingRecipes).mockReturnValueOnce([
      {
        foodType: CookingFoodType.Heal,
        id: 1,
        ingredients: [],
        isDefaultUnlocked: true,
        maxProficiency: 1,
        nameTextId: "1",
        qteParam: [0, 0],
        rankLevel: 1,
        resultItemIds: {
          [CookingQuality.Delicious]: DISH_ITEM_ID,
          [CookingQuality.Regular]: DISH_ITEM_ID,
          [CookingQuality.Suspicious]: DISH_ITEM_ID,
        },
        specialties: [],
        unlockItemIds: [],
      },
    ]);

    const built = await buildItems();

    const items = built[`${GameDataset.Items}/materials`] as { id: number }[];

    expect(items.filter(({ id }) => id === DISH_ITEM_ID)).toMatchInlineSnapshot(`
      [
        {
          "id": 108011,
          "materialType": "MATERIAL_FOOD",
          "nameTextId": "5",
          "rank": 1,
          "rarity": 1,
          "stackLimit": 99,
        },
      ]
    `);
  });

  test("publishes the instruction item a cook recipe unlocks", async () => {
    expect.hasAssertions();

    vi.mocked(readCookingRecipes).mockReturnValueOnce([
      {
        foodType: CookingFoodType.Heal,
        id: 1,
        ingredients: [],
        isDefaultUnlocked: false,
        maxProficiency: 1,
        nameTextId: "1",
        qteParam: [0, 0],
        rankLevel: 1,
        resultItemIds: {
          [CookingQuality.Delicious]: DISH_ITEM_ID,
          [CookingQuality.Regular]: DISH_ITEM_ID,
          [CookingQuality.Suspicious]: DISH_ITEM_ID,
        },
        specialties: [],
        unlockItemIds: [INSTRUCTION_ITEM_ID],
      },
    ]);
    const built = await buildItems();

    const items = built[`${GameDataset.Items}/materials`] as { id: number }[];

    expect(items.filter(({ id }) => id === INSTRUCTION_ITEM_ID)).toMatchInlineSnapshot(`
      [
        {
          "id": 109101,
          "materialType": "MATERIAL_CONSUME",
          "nameTextId": "6",
          "rank": 1,
          "rarity": 1,
          "stackLimit": 99,
        },
      ]
    `);
  });

  test("publishes the item a Reputation level pays", async () => {
    expect.hasAssertions();

    const built = await buildItems();

    const items = built[`${GameDataset.Items}/materials`] as { id: number }[];

    expect(items.filter(({ id }) => id === REPUTATION_REWARD_ITEM_ID)).toMatchInlineSnapshot(`
      [
        {
          "id": 140004,
          "materialType": "MATERIAL_FLYCLOAK",
          "nameTextId": "4",
          "rank": 1,
          "rarity": 4,
          "stackLimit": 1,
        },
      ]
    `);
  });

  test("publishes the item the Mondstadt grocery sells", async () => {
    expect.hasAssertions();

    const built = await buildItems();

    const items = built[`${GameDataset.Items}/materials`] as { id: number }[];

    expect(items.filter(({ id }) => id === GROCERY_ITEM_ID)).toMatchInlineSnapshot(`
      [
        {
          "id": 3000,
          "materialType": "MATERIAL_ADSORBATE",
          "nameTextId": "5",
          "rank": 1,
          "rarity": 1,
          "stackLimit": 99,
        },
      ]
    `);
  });

  test("an appearance unlock with no type is left out of the bag", async () => {
    expect.hasAssertions();

    itemTables[MATERIAL_TABLE_NAME] = [
      ...materialTable.filter(({ id }) => id !== TREE_ITEM_ID),
      {
        ...takeOne(materialRows, 1),
        itemUse: [{ useOp: UNLOCK_GADGET_APPEARANCE_USE_OP, useParam: [] }],
        materialType: undefined,
      },
    ];

    await expect(buildItems()).resolves.toBeDefined();
  });

  test("a named item the material table gives no type fails the publish", async () => {
    expect.hasAssertions();

    itemTables[MATERIAL_TABLE_NAME] = [
      ...materialTable.filter(({ id }) => id !== TREE_ITEM_ID),
      { ...takeOne(materialRows, 1), materialType: undefined },
    ];

    await expect(buildItems()).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: 107010, has no material type in the material table, so the bag would show it in no tab]`,
    );
  });

  test("an item whose stack limit the save's ceiling does not hold fails the publish, naming the id", async () => {
    expect.hasAssertions();

    itemTables[MATERIAL_TABLE_NAME] = materialTable.map((row) =>
      row.id === TREE_ITEM_ID ? { ...row, stackLimit: MAX_ITEM_QUANTITY + 1 } : row,
    );

    await expect(buildItems()).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: 107010, has a stack limit past the save's ceiling of 99999, so a save holding it is refused]`,
    );
  });

  test("files a batch-use consumable under the consume tab", async () => {
    expect.hasAssertions();

    itemTables[MATERIAL_TABLE_NAME] = [
      ...materialTable,
      {
        foodQuality: "",
        id: BATCH_CONSUMABLE_ITEM_ID,
        itemUse: [],
        materialType: "MATERIAL_CONSUME_BATCH_USE",
        nameTextMapHash: 7,
        rank: 1,
        rankLevel: 2,
        stackLimit: 99,
      },
    ];

    const built = await buildItems();

    const items = built[`${GameDataset.Items}/materials`] as { id: number }[];

    expect(items.filter(({ id }) => id === BATCH_CONSUMABLE_ITEM_ID)).toStrictEqual([
      {
        id: BATCH_CONSUMABLE_ITEM_ID,
        materialType: "MATERIAL_CONSUME",
        nameTextId: "7",
        rank: 1,
        rarity: 2,
        stackLimit: 99,
      },
    ]);
  });

  test("a consumable of a tab the bag does not show is no bag item", async () => {
    expect.hasAssertions();

    itemTables[MATERIAL_TABLE_NAME] = [
      ...materialTable,
      {
        foodQuality: "",
        id: QUEST_CONSUMABLE_ITEM_ID,
        itemUse: [],
        materialType: "MATERIAL_QUEST",
        nameTextMapHash: 8,
        rank: 1,
        rankLevel: 1,
        stackLimit: 99,
      },
    ];

    const built = await buildItems();

    const items = built[`${GameDataset.Items}/materials`] as { id: number }[];

    expect(items.filter(({ id }) => id === QUEST_CONSUMABLE_ITEM_ID)).toStrictEqual([]);
  });

  test("a fishing good that is a weapon is held by the weapon table, so the bag holds no item for it", async () => {
    expect.hasAssertions();

    itemTables[WEAPON_TABLE_NAME] = [{ id: WEAPON_ITEM_ID }];
    itemTables[SHOP_GOODS_TABLE_NAME] = [createShopGood(FONTAINE_FISHING_SHOP_TYPE, WEAPON_ITEM_ID)];
    itemTables[MATERIAL_TABLE_NAME] = [
      ...materialTable,
      { ...takeOne(materialRows, 0), id: FISH_ITEM_ID, nameTextMapHash: 9 },
    ];

    const built = await buildItems();

    const items = built[`${GameDataset.Items}/materials`] as { id: number }[];

    expect(items.filter(({ id }) => id === WEAPON_ITEM_ID)).toStrictEqual([]);
  });

  test("a good whose item no item table holds fails the publish, naming the id", async () => {
    expect.hasAssertions();

    itemTables[SHOP_GOODS_TABLE_NAME] = [createShopGood(GOOD_HUNTER_SHOP_TYPE, UNKNOWN_ITEM_ID)];

    await expect(buildItems()).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: 99999, is in no item table]`,
    );
  });

  test("an item two item tables hold fails the publish, naming the id", async () => {
    expect.hasAssertions();

    itemTables[WEAPON_TABLE_NAME] = [{ id: TREE_ITEM_ID }];

    await expect(buildItems()).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: 107010, is in more than one item table]`,
    );
  });
});
