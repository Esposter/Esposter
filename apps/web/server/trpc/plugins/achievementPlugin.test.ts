import type { Context } from "#server/trpc/context";
import type { TRPCRouter } from "#server/trpc/routers/index";
import type { DecorateRouterRecord } from "@trpc/server/unstable-core-do-not-import";

import { setupMockStorageBucket } from "#server/services/storage/setupMockStorageBucket.test";
import { createMockContext } from "#server/trpc/createMockContext.test";
import { createCallerFactory } from "#server/trpc/index";
import { trpcRouter } from "#server/trpc/routers/index";
import { ClickerSave } from "#shared/models/clicker/data/ClickerSave";
import { achievementDefinitions } from "#shared/services/achievement/achievementDefinitions";
import { deleteDirectory } from "@esposter/db";
import { achievementsInAchievement, ClickerAchievementName, StorageBucket } from "@esposter/db-schema";
import { noop } from "@esposter/shared";
import { afterEach, assert, beforeAll, beforeEach, describe, expect, test, vi } from "vitest";

describe("achievementPlugin", () => {
  let mockContext: Context;
  let caller: DecorateRouterRecord<TRPCRouter["_def"]["procedures"]>;
  const { getMockBucket } = setupMockStorageBucket(StorageBucket.ClickerAssets);

  beforeAll(async () => {
    mockContext = await createMockContext();
    caller = createCallerFactory(trpcRouter)(mockContext);
  });

  // `unlockedAt` is stamped from `new Date()`, so a frozen clock makes it exactly assertable
  beforeEach(() => {
    vi.useFakeTimers({ now: 0, toFake: ["Date"] });
  });

  afterEach(async () => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    await deleteDirectory(getMockBucket());
    await mockContext.db.delete(achievementsInAchievement);
  });

  test("mutation succeeds when achievement processing fails", async () => {
    expect.hasAssertions();

    const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(noop);
    // The plugin reaches the database only through insert upserts, and the mutation itself saves to blob storage
    vi.spyOn(mockContext.db, "insert").mockImplementation(() => {
      throw new Error(" ");
    });
    const clickerSave = new ClickerSave();
    await caller.clicker.saveClicker({ data: clickerSave });
    const { data: storedClickerSave } = await caller.clicker.readClicker();
    const userAchievements = await caller.achievement.readUserAchievements();

    expect(storedClickerSave).toStrictEqual(clickerSave);
    expect(userAchievements).toStrictEqual([]);
    expect(consoleErrorSpy).toHaveBeenCalledTimes(
      achievementDefinitions.filter(({ condition, triggerPath }) => triggerPath === "clicker.saveClicker" && !condition)
        .length,
    );
  });

  test("processes achievements on the happy path", async () => {
    expect.hasAssertions();

    await caller.clicker.saveClicker({ data: new ClickerSave() });
    const userAchievements = await caller.achievement.readUserAchievements();
    const clickerNovice = userAchievements.find(
      ({ achievement }) => achievement.name === ClickerAchievementName.ClickerNovice,
    );

    assert.exists(clickerNovice);

    expect(clickerNovice.amount).toBe(1);
    expect(clickerNovice.unlockedAt).toStrictEqual(new Date(0));
  });

  test("counts every increment across saves", async () => {
    expect.hasAssertions();

    // Each save is sent under the etag the last one returned, since two saves over one blob at once are a conflict
    const { etag } = await caller.clicker.saveClicker({ data: new ClickerSave() });
    await caller.clicker.saveClicker({ data: new ClickerSave(), etag });
    const userAchievements = await caller.achievement.readUserAchievements();
    // Novice unlocks on the first save, so a still-locked achievement is what proves neither increment was lost
    const clickerSaver = userAchievements.find(
      ({ achievement }) => achievement.name === ClickerAchievementName.ClickerSaver,
    );

    assert.exists(clickerSaver);

    expect(clickerSaver.amount).toBe(2);
    expect(clickerSaver.unlockedAt).toBeNull();
  });
});
