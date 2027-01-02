import type { CookingRecipe } from "#src/models/cooking/CookingRecipe";

import { DATA_FETCH_RETRY_MS } from "#src/services/constants";
import { readCookingRecipes } from "#src/services/cooking/readCookingRecipes";
import { readMondstadtCookingStovePlace } from "#src/services/cooking/readMondstadtCookingStovePlace";
import { flushReads } from "#src/services/shared/flushReads.test";
import { useWorldCookingStore } from "#src/store/economy/cooking";
import { startTestWorldSession } from "#src/store/session/session.fixture";
import { noop, waitForSynchronizedFunctions } from "@esposter/shared";
import { beforeEach, describe, expect, onTestFinished, test, vi } from "vitest";

const ITEM_ID = 100;
const recipe = { unlockItemIds: [ITEM_ID] } as CookingRecipe;

vi.mock(import("#src/services/cooking/readCookingRecipes"));
vi.mock(import("#src/services/cooking/readMondstadtCookingStovePlace"));

describe(useWorldCookingStore, () => {
  const savedProgress = { learnedRecipeIds: [1], proficiencies: { 1: 2 } };

  beforeEach(() => {
    vi.mocked(readCookingRecipes).mockClear().mockResolvedValue([recipe]);
    vi.mocked(readMondstadtCookingStovePlace).mockClear().mockResolvedValue(undefined);
  });

  const startCooking = () => {
    const worldSessionStore = startTestWorldSession();
    const worldCookingStore = useWorldCookingStore();
    worldCookingStore.start({ cookingProgress: savedProgress, processingJobs: {} });
    worldSessionStore.markWorldReady();
    return worldCookingStore;
  };

  test("the progress the save holds is the store's from the start, and none is left once it stops", () => {
    expect.hasAssertions();

    const worldCookingStore = startCooking();

    expect(worldCookingStore.cookingProgress).toStrictEqual(savedProgress);

    worldCookingStore.stop();

    expect(worldCookingStore.cookingProgress).toStrictEqual({ learnedRecipeIds: [], proficiencies: {} });
  });

  test("the world retries missing recipes without repeating the stove lookup", async () => {
    expect.hasAssertions();

    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    const logged = vi.spyOn(console, "error").mockImplementation(noop);
    onTestFinished(() => {
      vi.useRealTimers();
      logged.mockRestore();
    });
    vi.mocked(readCookingRecipes).mockRejectedValueOnce(new Error("offline"));
    const worldCookingStore = startCooking();
    await waitForSynchronizedFunctions();
    await vi.advanceTimersByTimeAsync(DATA_FETCH_RETRY_MS);

    expect(worldCookingStore.instructionRecipeMap.get(ITEM_ID)).toBe(recipe);
    expect(readMondstadtCookingStovePlace).toHaveBeenCalledTimes(1);
  });

  test("each instruction item opens the dish it teaches once the recipes are read", async () => {
    expect.hasAssertions();

    const worldCookingStore = startCooking();
    await flushReads();

    expect(worldCookingStore.instructionRecipeMap.get(ITEM_ID)).toBe(recipe);
  });
});
