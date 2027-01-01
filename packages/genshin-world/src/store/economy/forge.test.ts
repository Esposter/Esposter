import { genshinSaveSchema } from "#src/models/save/GenshinSave";
import { ScreenKind } from "#src/models/screen/ScreenKind";
import { computeForgeOrderDoneCount } from "#src/services/forging/computeForgeOrderDoneCount";
import { FIRST_FORGE_RECIPE_ID, FORGE_CLOCK_INTERVAL_MS } from "#src/services/forging/constants";
import { readGenshinSave } from "#src/services/save/readGenshinSave";
import { computeGameDay } from "#src/services/time/computeGameDay";
import { useWorldForgeStore } from "#src/store/economy/forge";
import { useWorldSaveStore } from "#src/store/session/save";
import { useWorldScreenStore } from "#src/store/session/screen";
import { startTestWorldSession } from "#src/store/session/session.fixture";
import { ForgeTab } from "genshin-interface";
import { storeToRefs } from "pinia";
import { afterEach, assert, beforeEach, describe, expect, test, vi } from "vitest";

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
    start({});
    screenKind.value = ScreenKind.Forge;
    worldNow = Temporal.Instant.fromEpochMilliseconds(FORGE_CLOCK_INTERVAL_MS);
    await vi.advanceTimersByTimeAsync(FORGE_CLOCK_INTERVAL_MS);

    expect(forgeNow.value.epochMilliseconds).toBe(FORGE_CLOCK_INTERVAL_MS);

    stop();
    worldNow = Temporal.Instant.fromEpochMilliseconds(FORGE_CLOCK_INTERVAL_MS * 2);
    await vi.advanceTimersByTimeAsync(FORGE_CLOCK_INTERVAL_MS);

    expect(forgeNow.value.epochMilliseconds).toBe(FORGE_CLOCK_INTERVAL_MS);
  });

  test("a paid order continues while the player is away and keeps its daily charge", () => {
    expect.hasAssertions();

    let now = Temporal.Instant.fromEpochMilliseconds(0);
    startTestWorldSession({ getWorldNow: () => now });
    const worldForgeStore = useWorldForgeStore();
    const worldSaveStore = useWorldSaveStore();
    const { forgeProgress } = storeToRefs(worldForgeStore);
    const { start, stop } = worldForgeStore;
    start({});
    const order = { count: 3, queueId: 2, recipeId: FIRST_FORGE_RECIPE_ID, startedAt: now, unitSeconds: 3 };
    forgeProgress.value = { ...forgeProgress.value, forgedPoints: 1200, orders: [order] };
    const saved = genshinSaveSchema.parse(worldSaveStore.toSave());
    stop();
    now = now.add({ seconds: 7 });
    start(readGenshinSave(saved, {}, new Map(), new Map(), new Map()));
    const [restored] = forgeProgress.value.orders;

    assert.exists(restored);

    expect(restored.queueId).toBe(order.queueId);
    expect(computeForgeOrderDoneCount(restored, now)).toBe(2);
    expect(forgeProgress.value.forgedPoints).toBe(1200);

    stop();
  });

  test("a game day reset clears the charge and keeps the uncollected units", () => {
    expect.hasAssertions();

    const now = Temporal.Instant.fromEpochMilliseconds(0);
    startTestWorldSession({ getWorldNow: () => now });
    const worldForgeStore = useWorldForgeStore();
    const { forgeProgress } = storeToRefs(worldForgeStore);
    const { start, stop } = worldForgeStore;
    const startedAt = now.subtract({ hours: 24 });
    const order = {
      count: 2,
      queueId: 1,
      recipeId: FIRST_FORGE_RECIPE_ID,
      startedAt: startedAt.toString(),
      unitSeconds: 3,
    };
    start({
      forging: {
        dailyPoints: { day: computeGameDay(startedAt).toString(), points: 800 },
        learnedRecipeIds: [],
        orders: [order],
      },
    });
    const [restored] = forgeProgress.value.orders;

    assert.exists(restored);

    expect(forgeProgress.value.forgedPoints).toBe(0);
    expect(computeForgeOrderDoneCount(restored, now)).toBe(order.count);

    stop();
  });

  test("collecting the last unit keeps the daily charge through a reload", () => {
    expect.hasAssertions();

    const now = Temporal.Instant.fromEpochMilliseconds(0);
    startTestWorldSession({ getWorldNow: () => now });
    const worldForgeStore = useWorldForgeStore();
    const { forgeProgress } = storeToRefs(worldForgeStore);
    const { start, stop } = worldForgeStore;
    const worldSaveStore = useWorldSaveStore();
    start({});
    forgeProgress.value = { ...forgeProgress.value, forgedPoints: 400 };
    const saved = genshinSaveSchema.parse(worldSaveStore.toSave());
    stop();
    start(readGenshinSave(saved, {}, new Map(), new Map(), new Map()));

    expect(forgeProgress.value.forgedPoints).toBe(400);
    expect(forgeProgress.value.orders).toStrictEqual([]);

    stop();
  });

  test("a second session starts from the defaults the first one left", () => {
    expect.hasAssertions();

    startTestWorldSession();
    const worldForgeStore = useWorldForgeStore();
    const { forgeAmount, forgeProgress, forgeTab } = storeToRefs(worldForgeStore);
    const { start, stop } = worldForgeStore;
    start({ forging: { learnedRecipeIds: [FIRST_FORGE_RECIPE_ID] } });
    forgeAmount.value = 2;
    forgeTab.value = ForgeTab.Queues;
    stop();
    start({});

    expect(forgeAmount.value).toBe(1);
    expect(forgeProgress.value.learnedRecipeIds).toStrictEqual([]);
    expect(forgeTab.value).toBe(ForgeTab.Materials);
  });
});
