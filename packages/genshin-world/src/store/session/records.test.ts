import type { CraftingRecipe } from "#src/models/crafting/CraftingRecipe";
import type { PaimonsBargainsRotation } from "#src/models/shop/PaimonsBargainsRotation";
import type { readCookingTalents as readCookingTalentsFn } from "#src/services/cooking/readCookingTalents";
import type { readDishes as readDishesFn } from "#src/services/cooking/readDishes";
import type { readProcessingRecipes as readProcessingRecipesFn } from "#src/services/cooking/readProcessingRecipes";
import type { readCraftingRecipes as readCraftingRecipesFn } from "#src/services/crafting/readCraftingRecipes";
import type { readCraftingStrongboxes as readCraftingStrongboxesFn } from "#src/services/crafting/readCraftingStrongboxes";
import type { readDomainChallengeLevels as readDomainChallengeLevelsFn } from "#src/services/domains/readDomainChallengeLevels";
import type { readForgeRecipes as readForgeRecipesFn } from "#src/services/forging/readForgeRecipes";
import type { readHomeBlueprints as readHomeBlueprintsFn } from "#src/services/home/readHomeBlueprints";
import type { readPaimonsBargainsRotation as readPaimonsBargainsRotationFn } from "#src/services/shop/readPaimonsBargainsRotation";
import type { readShopGoodMap as readShopGoodMapFn } from "#src/services/shop/readShopGoodMap";
import type { readCharacterTrials as readCharacterTrialsFn } from "#src/services/trial/readCharacterTrials";
import type { readWishSchedule as readWishScheduleFn } from "#src/services/wish/readWishSchedule";

import { ScreenKind } from "#src/models/screen/ScreenKind";
import { ShopRefresh } from "#src/models/shop/ShopRefresh";
import { readCookingTalents } from "#src/services/cooking/readCookingTalents";
import { readDishes } from "#src/services/cooking/readDishes";
import { readProcessingRecipes } from "#src/services/cooking/readProcessingRecipes";
import { readCraftingRecipes } from "#src/services/crafting/readCraftingRecipes";
import { readCraftingStrongboxes } from "#src/services/crafting/readCraftingStrongboxes";
import { readDomainChallengeLevels } from "#src/services/domains/readDomainChallengeLevels";
import { readForgeRecipes } from "#src/services/forging/readForgeRecipes";
import { readHomeBlueprints } from "#src/services/home/readHomeBlueprints";
import { flushReads } from "#src/services/shared/flushReads.test";
import { readPaimonsBargainsRotation } from "#src/services/shop/readPaimonsBargainsRotation";
import { readShopGoodMap } from "#src/services/shop/readShopGoodMap";
import { readCharacterTrials } from "#src/services/trial/readCharacterTrials";
import { readWishSchedule } from "#src/services/wish/readWishSchedule";
import { useWorldRecordsStore } from "#src/store/session/records";
import { useWorldScreenStore } from "#src/store/session/screen";
import { startTestWorldSession } from "#src/store/session/session.fixture";
import { storeToRefs } from "pinia";
import { afterEach, describe, expect, test, vi } from "vitest";
import { nextTick } from "vue";

vi.mock(import("#src/services/crafting/readCraftingRecipes"), () => ({
  readCraftingRecipes: vi.fn<typeof readCraftingRecipesFn>(() => Promise.resolve([])),
}));
vi.mock(import("#src/services/crafting/readCraftingStrongboxes"), () => ({
  readCraftingStrongboxes: vi.fn<typeof readCraftingStrongboxesFn>(() => Promise.resolve([])),
}));
vi.mock(import("#src/services/domains/readDomainChallengeLevels"), () => ({
  readDomainChallengeLevels: vi.fn<typeof readDomainChallengeLevelsFn>(() => Promise.resolve({})),
}));
vi.mock(import("#src/services/cooking/readCookingTalents"), () => ({
  readCookingTalents: vi.fn<typeof readCookingTalentsFn>(() => Promise.resolve({})),
}));
vi.mock(import("#src/services/cooking/readDishes"), () => ({
  readDishes: vi.fn<typeof readDishesFn>(() => Promise.resolve({})),
}));
vi.mock(import("#src/services/forging/readForgeRecipes"), () => ({
  readForgeRecipes: vi.fn<typeof readForgeRecipesFn>(() => Promise.resolve([])),
}));
vi.mock(import("#src/services/cooking/readProcessingRecipes"), () => ({
  readProcessingRecipes: vi.fn<typeof readProcessingRecipesFn>(() => Promise.resolve([])),
}));
vi.mock(import("#src/services/home/readHomeBlueprints"), () => ({
  readHomeBlueprints: vi.fn<typeof readHomeBlueprintsFn>(() => Promise.resolve([])),
}));
vi.mock(import("#src/services/shop/readPaimonsBargainsRotation"), () => ({
  readPaimonsBargainsRotation: vi.fn<typeof readPaimonsBargainsRotationFn>(),
}));
vi.mock(import("#src/services/shop/readShopGoodMap"), () => ({
  readShopGoodMap: vi.fn<typeof readShopGoodMapFn>(() => Promise.resolve(new Map())),
}));
vi.mock(import("#src/services/trial/readCharacterTrials"), () => ({
  readCharacterTrials: vi.fn<typeof readCharacterTrialsFn>(() =>
    Promise.resolve({ avatars: {}, builds: {}, reliquaries: {}, rewards: {}, stages: {}, templates: [] }),
  ),
}));
vi.mock(import("#src/services/wish/readWishSchedule"), () => ({
  readWishSchedule: vi.fn<typeof readWishScheduleFn>(() => Promise.resolve([])),
}));

// The records, started as a session starts them, and read through the store that holds them
const startRecords = () => {
  const worldRecordsStore = useWorldRecordsStore();
  const { start } = worldRecordsStore;
  const { records } = storeToRefs(worldRecordsStore);
  start();

  return records;
};

describe(useWorldRecordsStore, () => {
  const gameDataBaseUrl = " ";
  // The recipes the crafting screen and the bag both read, held as the one array the reader resolved
  const recipes: CraftingRecipe[] = [];
  const price: PaimonsBargainsRotation["characterPrice"] = { buyLimit: 1, costs: [], refresh: ShopRefresh.Monthly };
  // A rotation with nothing in it, which the test only needs the read of
  const rotation: PaimonsBargainsRotation = {
    blackcliffWeaponIds: [],
    characterGoodIds: [],
    characterPairs: [],
    characterPrice: price,
    royalWeaponIds: [],
    weaponGoodIds: [],
    weaponPrice: price,
  };

  afterEach(() => {
    vi.restoreAllMocks();
  });

  test("reads every record a screen lists as the screen opens, not as the world starts", async () => {
    expect.hasAssertions();

    startTestWorldSession({ gameDataBaseUrl });
    startRecords();
    const worldScreenStore = useWorldScreenStore();
    await flushReads();

    expect(readCraftingRecipes).not.toHaveBeenCalled();
    expect(readCraftingStrongboxes).not.toHaveBeenCalled();

    worldScreenStore.screenKind = ScreenKind.Crafting;
    await nextTick();
    await flushReads();

    expect(readCraftingRecipes).toHaveBeenCalledExactlyOnceWith(gameDataBaseUrl);
    expect(readCraftingStrongboxes).toHaveBeenCalledExactlyOnceWith(gameDataBaseUrl);
  });

  test("holds a read record, so a screen that shares it does not read it again", async () => {
    expect.hasAssertions();

    startTestWorldSession({ gameDataBaseUrl });
    vi.mocked(readCraftingRecipes).mockResolvedValueOnce(recipes);
    const records = startRecords();
    const worldScreenStore = useWorldScreenStore();
    worldScreenStore.screenKind = ScreenKind.Crafting;
    await nextTick();
    await flushReads();
    worldScreenStore.screenKind = ScreenKind.World;
    await nextTick();
    worldScreenStore.screenKind = ScreenKind.Inventory;
    await nextTick();
    await flushReads();

    expect(readCraftingRecipes).toHaveBeenCalledExactlyOnceWith(gameDataBaseUrl);
    expect(readHomeBlueprints).toHaveBeenCalledExactlyOnceWith(gameDataBaseUrl);
    expect(records.value.craftingRecipes).toBe(recipes);
  });

  test("drops a read that settles after its session stops, so the next session reads its own", async () => {
    expect.hasAssertions();

    const worldSessionStore = startTestWorldSession({ gameDataBaseUrl });
    const pendingRead = Promise.withResolvers<CraftingRecipe[]>();
    vi.mocked(readCraftingRecipes).mockReturnValueOnce(pendingRead.promise);
    const worldRecordsStore = useWorldRecordsStore();
    const { records } = storeToRefs(worldRecordsStore);
    worldRecordsStore.start();
    const worldScreenStore = useWorldScreenStore();
    worldScreenStore.screenKind = ScreenKind.Crafting;
    await nextTick();
    worldSessionStore.stop();
    worldRecordsStore.stop();
    pendingRead.resolve(recipes);
    await flushReads();

    expect(records.value.craftingRecipes).toBeUndefined();

    worldRecordsStore.start();
    worldScreenStore.screenKind = ScreenKind.World;
    await nextTick();
    worldScreenStore.screenKind = ScreenKind.Crafting;
    await nextTick();
    await flushReads();

    expect(readCraftingRecipes).toHaveBeenCalledTimes(2);
    expect(records.value.craftingRecipes).not.toBe(recipes);
  });

  test.each([
    { read: readDishes, screenKind: ScreenKind.Inventory, title: "reads the dishes as the bag opens" },
    {
      read: readForgeRecipes,
      screenKind: ScreenKind.Forge,
      title: "reads the blacksmith's recipes as the forge opens",
    },
    {
      read: readCookingTalents,
      screenKind: ScreenKind.Cooking,
      title: "reads the cooks' talents as the cooking screen opens",
    },
    {
      read: readProcessingRecipes,
      screenKind: ScreenKind.Processing,
      title: "reads the processings as the processing screen opens",
    },
    { read: readShopGoodMap, screenKind: ScreenKind.Shop, title: "reads the shop goods as a shop opens" },
    {
      read: readDomainChallengeLevels,
      screenKind: ScreenKind.Domain,
      title: "reads the domains' challenge levels as the domain screen opens",
    },
  ])("$title", async ({ read, screenKind }) => {
    expect.hasAssertions();

    startTestWorldSession({ gameDataBaseUrl });
    startRecords();
    const worldScreenStore = useWorldScreenStore();
    worldScreenStore.screenKind = screenKind;
    await nextTick();
    await flushReads();

    expect(read).toHaveBeenCalledExactlyOnceWith(gameDataBaseUrl);
  });

  test("reads the wish schedule and the character trials as the wish screen opens", async () => {
    expect.hasAssertions();

    startTestWorldSession({ gameDataBaseUrl });
    startRecords();
    const worldScreenStore = useWorldScreenStore();
    worldScreenStore.screenKind = ScreenKind.Wish;
    await nextTick();
    await flushReads();

    expect(readWishSchedule).toHaveBeenCalledExactlyOnceWith(gameDataBaseUrl);
    expect(readCharacterTrials).toHaveBeenCalledExactlyOnceWith(gameDataBaseUrl);
  });

  test("reads Paimon's Bargains' rotation as its screen opens", async () => {
    expect.hasAssertions();

    startTestWorldSession({ gameDataBaseUrl });
    vi.mocked(readPaimonsBargainsRotation).mockResolvedValueOnce(rotation);
    startRecords();
    const worldScreenStore = useWorldScreenStore();
    worldScreenStore.screenKind = ScreenKind.PaimonsBargains;
    await nextTick();
    await flushReads();

    expect(readPaimonsBargainsRotation).toHaveBeenCalledExactlyOnceWith(gameDataBaseUrl);
  });

  test("back leaves a loading bench and the bag can use its recipes when they arrive", async () => {
    expect.hasAssertions();

    startTestWorldSession({ gameDataBaseUrl });
    const pendingRead = Promise.withResolvers<CraftingRecipe[]>();
    vi.mocked(readCraftingRecipes).mockReturnValueOnce(pendingRead.promise);
    const records = startRecords();
    const worldRecordsStore = useWorldRecordsStore();
    const worldScreenStore = useWorldScreenStore();
    worldScreenStore.screenKind = ScreenKind.Crafting;
    await nextTick();
    await flushReads();

    expect(worldRecordsStore.isWaitingForRecords).toBe(true);

    worldScreenStore.closeScreen();

    expect(worldRecordsStore.isWaitingForRecords).toBe(false);

    await nextTick();
    worldScreenStore.screenKind = ScreenKind.Inventory;
    await nextTick();

    expect(worldRecordsStore.isWaitingForRecords).toBe(false);

    pendingRead.resolve(recipes);
    await flushReads();

    expect(records.value.craftingRecipes).toBe(recipes);
    expect(worldScreenStore.screenKind).toBe(ScreenKind.Inventory);
    expect(readCraftingRecipes).toHaveBeenCalledTimes(1);
  });

  test("a failed recipe read leaves the bag open and retries on the next visit", async () => {
    expect.hasAssertions();

    startTestWorldSession({ gameDataBaseUrl });
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(readCraftingRecipes).mockRejectedValueOnce(new Error(" "));
    const records = startRecords();
    const worldScreenStore = useWorldScreenStore();
    worldScreenStore.screenKind = ScreenKind.Inventory;
    await nextTick();
    await flushReads();

    expect(worldScreenStore.screenKind).toBe(ScreenKind.Inventory);
    expect(records.value.craftingRecipes).toBeUndefined();
    expect(records.value.homeBlueprints).toBeDefined();

    worldScreenStore.closeScreen();
    await nextTick();
    worldScreenStore.screenKind = ScreenKind.Inventory;
    await nextTick();
    await flushReads();

    expect(records.value.craftingRecipes).toStrictEqual([]);
    expect(readHomeBlueprints).toHaveBeenCalledTimes(1);
  });

  test("a failed read started by the bag closes a bench that needs the same recipes", async () => {
    expect.hasAssertions();

    startTestWorldSession({ gameDataBaseUrl });
    vi.spyOn(console, "error").mockImplementation(() => {});
    const pendingRead = Promise.withResolvers<CraftingRecipe[]>();
    vi.mocked(readCraftingRecipes).mockReturnValueOnce(pendingRead.promise);
    startRecords();
    const worldScreenStore = useWorldScreenStore();
    worldScreenStore.screenKind = ScreenKind.Inventory;
    await nextTick();
    worldScreenStore.screenKind = ScreenKind.World;
    await nextTick();
    worldScreenStore.screenKind = ScreenKind.Crafting;
    await nextTick();
    pendingRead.reject(new Error(" "));
    await flushReads();

    expect(worldScreenStore.screenKind).toBe(ScreenKind.World);
  });

  test("closes a screen whose record fails to read, and reads it again on the next open", async () => {
    expect.hasAssertions();

    startTestWorldSession({ gameDataBaseUrl });
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(readCraftingRecipes).mockRejectedValueOnce(new Error(" "));
    const records = startRecords();
    const worldScreenStore = useWorldScreenStore();
    worldScreenStore.screenKind = ScreenKind.Crafting;
    await nextTick();
    await flushReads();

    expect(worldScreenStore.screenKind).toBe(ScreenKind.World);
    expect(records.value.craftingRecipes).toBeUndefined();

    worldScreenStore.screenKind = ScreenKind.Crafting;
    await nextTick();
    await flushReads();

    expect(readCraftingRecipes).toHaveBeenCalledTimes(2);
    expect(records.value.craftingRecipes).toStrictEqual([]);
  });
});
