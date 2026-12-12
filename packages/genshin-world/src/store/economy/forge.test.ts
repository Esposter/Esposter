import { ScreenKind } from "#src/models/screen/ScreenKind";
import { FIRST_FORGE_RECIPE_ID, FORGE_CLOCK_INTERVAL_MS } from "#src/services/forging/constants";
import { useWorldForgeStore } from "#src/store/economy/forge";
import { useWorldScreenStore } from "#src/store/session/screen";
import { startTestWorldSession } from "#src/store/session/session.fixture";
import { ForgeTab } from "genshin-interface";
import { storeToRefs } from "pinia";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

describe(useWorldForgeStore, () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["setInterval", "clearInterval"] });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  test("the forge clock reads the world's clock each interval while the forge screen is open, and stops with the session", async () => {
    expect.hasAssertions();

    let worldNow = Temporal.Instant.fromEpochMilliseconds(0);
    startTestWorldSession({ getWorldNow: () => worldNow });
    const worldForgeStore = useWorldForgeStore();
    const { forgeNow } = storeToRefs(worldForgeStore);
    const { start, stop } = worldForgeStore;
    const worldScreenStore = useWorldScreenStore();
    const { screenKind } = storeToRefs(worldScreenStore);
    start({ forgeLearnedRecipeIds: [] });
    screenKind.value = ScreenKind.Forge;
    worldNow = Temporal.Instant.fromEpochMilliseconds(FORGE_CLOCK_INTERVAL_MS);
    await vi.advanceTimersByTimeAsync(FORGE_CLOCK_INTERVAL_MS);

    expect(forgeNow.value.epochMilliseconds).toBe(FORGE_CLOCK_INTERVAL_MS);

    stop();
    worldNow = Temporal.Instant.fromEpochMilliseconds(FORGE_CLOCK_INTERVAL_MS * 2);
    await vi.advanceTimersByTimeAsync(FORGE_CLOCK_INTERVAL_MS);

    expect(forgeNow.value.epochMilliseconds).toBe(FORGE_CLOCK_INTERVAL_MS);
  });

  test("a second session starts from the defaults the first one left", () => {
    expect.hasAssertions();

    startTestWorldSession();
    const worldForgeStore = useWorldForgeStore();
    const { forgeAmount, forgeProgress, forgeTab } = storeToRefs(worldForgeStore);
    const { start, stop } = worldForgeStore;
    start({ forgeLearnedRecipeIds: [FIRST_FORGE_RECIPE_ID] });
    forgeAmount.value = 2;
    forgeTab.value = ForgeTab.Queues;
    stop();
    start({ forgeLearnedRecipeIds: [] });

    expect(forgeAmount.value).toBe(1);
    expect(forgeProgress.value.learnedRecipeIds).toStrictEqual([]);
    expect(forgeTab.value).toBe(ForgeTab.Materials);
  });
});
