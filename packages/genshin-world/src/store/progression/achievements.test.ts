import type { Achievement } from "#src/models/achievement/Achievement";

import { AchievementEventKind } from "#src/models/achievement/AchievementEventKind";
import { Currency } from "#src/models/inventory/Currency";
import { ScreenKind } from "#src/models/screen/ScreenKind";
import { AchievementTextLoaderMap } from "#src/services/achievement/AchievementTextLoaderMap";
import { readAchievements } from "#src/services/achievement/readAchievements";
import { EMPTY_INVENTORY, EMPTY_WALLET } from "#src/services/inventory/constants";
import { flushReads } from "#src/services/shared/flushReads.test";
import { useWorldAchievementsStore } from "#src/store/progression/achievements";
import { useWorldRecordsStore } from "#src/store/session/records";
import { useWorldScreenStore } from "#src/store/session/screen";
import { startTestWorldSession } from "#src/store/session/session.fixture";
import { noop, waitForSynchronizedFunctions } from "@esposter/shared";
import { QualityTier } from "genshin-engine";
import { GameLanguage } from "genshin-text";
import { beforeEach, describe, expect, onTestFinished, test, vi } from "vitest";
import { shallowRef } from "vue";

const ACHIEVEMENT_ID = 1;
const PRIMOGEMS = 5;
const QUEST_ID = "11";
const achievement: Achievement = {
  categoryId: 1,
  descriptionTextId: "",
  id: ACHIEVEMENT_ID,
  isHidden: false,
  orderId: 1,
  preStageAchievementId: 0,
  primogems: PRIMOGEMS,
  progress: 1,
  titleTextId: "",
  trigger: { parameters: [[QUEST_ID]], type: "TRIGGER_FINISH_QUEST_AND" },
};

vi.mock(import("#src/services/achievement/readAchievements"));

describe(useWorldAchievementsStore, () => {
  const EPOCH = Temporal.Instant.fromEpochMilliseconds(0);

  beforeEach(() => {
    vi.mocked(readAchievements)
      .mockClear()
      .mockResolvedValue({ achievements: [achievement], categories: [] });
  });

  test("the next event recovers a missed quest completion and later events reuse the definitions", async () => {
    expect.hasAssertions();

    const logged = vi.spyOn(console, "error").mockImplementation(noop);
    onTestFinished(() => {
      logged.mockRestore();
    });
    vi.mocked(readAchievements).mockRejectedValueOnce(new Error(" "));
    const worldSessionStore = startTestWorldSession({ getWorldNow: () => EPOCH });
    const worldAchievementsStore = useWorldAchievementsStore();
    worldAchievementsStore.start(new Map());
    const finishQuest = (targetId: string) => {
      worldSessionStore.events.emit("achievementEvents", [
        { kind: AchievementEventKind.QuestFinished, quantity: 1, targetId },
      ]);
    };
    finishQuest(QUEST_ID);
    await waitForSynchronizedFunctions();
    finishQuest("12");
    await waitForSynchronizedFunctions();

    expect(worldSessionStore.wallet[Currency.Primogem]).toBe(PRIMOGEMS);

    finishQuest(QUEST_ID);
    await waitForSynchronizedFunctions();

    expect(readAchievements).toHaveBeenCalledTimes(2);
    expect(worldSessionStore.wallet[Currency.Primogem]).toBe(PRIMOGEMS);
  });

  test("a loaded save's finished categories are known once the world is ready, with no event or screen visit", async () => {
    expect.hasAssertions();

    const worldSessionStore = startTestWorldSession();
    const worldAchievementsStore = useWorldAchievementsStore();
    worldAchievementsStore.start(new Map([[ACHIEVEMENT_ID, { count: 1, finishedAt: EPOCH }]]));
    worldSessionStore.markWorldReady();
    await flushReads();

    expect(worldAchievementsStore.achievementData?.achievements).toStrictEqual([achievement]);
  });

  test("a screen visit and a quest share the definitions even when the text fails", async () => {
    expect.hasAssertions();

    const logged = vi.spyOn(console, "error").mockImplementation(noop);
    const text = vi.spyOn(AchievementTextLoaderMap, GameLanguage.English).mockRejectedValueOnce(new Error(" "));
    onTestFinished(() => {
      logged.mockRestore();
      text.mockRestore();
    });
    const worldSessionStore = startTestWorldSession({ getWorldNow: () => EPOCH });
    const worldAchievementsStore = useWorldAchievementsStore();
    const worldRecordsStore = useWorldRecordsStore();
    const worldScreenStore = useWorldScreenStore();
    worldRecordsStore.start();
    worldAchievementsStore.start(new Map());
    worldScreenStore.screenKind = ScreenKind.Achievements;
    worldSessionStore.events.emit("achievementEvents", [
      { kind: AchievementEventKind.QuestFinished, quantity: 1, targetId: QUEST_ID },
    ]);

    await flushReads();

    expect(readAchievements).toHaveBeenCalledTimes(1);
    expect(worldScreenStore.screenKind).not.toBe(ScreenKind.Achievements);
    expect(worldAchievementsStore.achievementProgressMap).toStrictEqual(
      new Map([[ACHIEVEMENT_ID, { count: 1, finishedAt: EPOCH }]]),
    );
    expect(worldSessionStore.wallet[Currency.Primogem]).toBe(PRIMOGEMS);

    text.mockResolvedValue({});
    worldScreenStore.screenKind = ScreenKind.Achievements;
    await flushReads();

    expect(text).toHaveBeenCalledTimes(2);
    expect(readAchievements).toHaveBeenCalledTimes(1);
    expect(worldRecordsStore.isWaitingForRecords).toBe(false);

    worldRecordsStore.stop();
  });

  test("an event whose read lands after its session has stopped advances nothing in the next session", async () => {
    expect.hasAssertions();

    const worldSessionStore = startTestWorldSession({ getWorldNow: () => EPOCH });
    const worldAchievementsStore = useWorldAchievementsStore();
    worldAchievementsStore.start(new Map());
    worldSessionStore.events.emit("achievementEvents", [
      { kind: AchievementEventKind.QuestFinished, quantity: 1, targetId: QUEST_ID },
    ]);
    worldSessionStore.stop();
    worldSessionStore.start(
      { getWorldNow: () => EPOCH, qualityTier: QualityTier.High, worldNow: shallowRef(EPOCH) },
      { inventory: structuredClone(EMPTY_INVENTORY), wallet: { ...EMPTY_WALLET } },
    );
    worldAchievementsStore.start(new Map());

    await flushReads();

    expect(worldAchievementsStore.achievementProgressMap).toStrictEqual(new Map());
    expect(worldSessionStore.wallet[Currency.Primogem]).toBe(0);
  });

  test("the progress the save holds is the store's from the start, and none is left once it stops", () => {
    expect.hasAssertions();

    startTestWorldSession();
    const worldAchievementsStore = useWorldAchievementsStore();
    const savedProgressMap = new Map([[ACHIEVEMENT_ID, { count: 1, finishedAt: EPOCH }]]);
    worldAchievementsStore.start(savedProgressMap);

    expect(worldAchievementsStore.achievementProgressMap).toBe(savedProgressMap);

    worldAchievementsStore.stop();

    expect(worldAchievementsStore.achievementProgressMap).toStrictEqual(new Map());
  });
});
