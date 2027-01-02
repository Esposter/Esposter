import type { Inventory } from "#src/models/inventory/Inventory";
import type { Quest } from "#src/models/quest/Quest";
import type { QuestProgress } from "#src/models/quest/QuestProgress";
import type { Tip, TipTrigger } from "#src/models/tip/Tip";
import type { TipTables } from "#src/models/world/WorldTables";

import { QuestKind } from "#src/models/quest/QuestKind";
import { TipTriggerType } from "#src/models/tip/TipTriggerType";
import { DATA_FETCH_RETRY_MS } from "#src/services/constants";
import { useWorldTipsStore } from "#src/store/progression/tips";
import { restartTestWorldSession, startTestWorldSession } from "#src/store/session/session.fixture";
import { noop, waitForSynchronizedFunctions } from "@esposter/shared";
import { ItemCategory } from "genshin-interface";
import { storeToRefs } from "pinia";
import { describe, expect, onTestFinished, test, vi } from "vitest";

const quest = (id: string): Quest => ({
  descriptionTextId: "",
  id,
  kind: QuestKind.World,
  mainId: id,
  offerTalkIds: [],
  parentQuestIds: [],
  rewards: [],
  steps: [],
  talks: [],
  titleTextId: "",
});
const inventoryOf = (itemIds: number[]): Inventory => ({
  items: itemIds.map((itemId, id) => ({
    definition: { category: ItemCategory.Material, id: itemId, name: "", rank: 0, rarity: 0, stackLimit: 99 },
    id,
    quantity: 1,
  })),
  nextId: itemIds.length,
  quickSwapItemIds: [],
});
const createWorldTips = (tips: Tip[], shown: ReadonlySet<number> = new Set(), queued: readonly number[] = []) => {
  const { events } = startTestWorldSession({ loadTipTables: () => Promise.resolve({ tips, tipText: {} }) });
  const worldTipsStore = useWorldTipsStore();
  worldTipsStore.start({ queuedTipIds: queued, shownTipIds: shown });
  const { closeTip } = worldTipsStore;
  const { queuedTipIds, showingTip, shownTipIds, tipText } = storeToRefs(worldTipsStore);
  return { closeTip, events, queuedTipIds, showingTip, shownTipIds, tipText };
};

describe(useWorldTipsStore, () => {
  const QUEST_ID = "1";
  const ITEM_ID = 101;
  const PROGRESS: QuestProgress = { objectiveCounts: [], stepIndex: 0 };
  const tip = (
    id: number,
    trigger: TipTrigger = { paramList: [QUEST_ID], triggerType: TipTriggerType.FinishQuestOr },
  ): Tip => ({ id, subtitleTextId: "", titleTextId: "", trigger });

  test("a triggered tip is shown once when its quest finishes and is kept shown in the save", async () => {
    expect.hasAssertions();

    const tipShown = vi.fn<(tip: Tip) => void>();
    const { events, showingTip, shownTipIds } = createWorldTips([tip(1)]);
    events.on("tipShown", tipShown);
    events.emit("finishQuest", quest(QUEST_ID), PROGRESS, PROGRESS);
    await waitForSynchronizedFunctions();

    expect(showingTip.value).toStrictEqual(tip(1));
    expect(shownTipIds.value.has(1)).toBe(true);
    expect(tipShown).toHaveBeenCalledExactlyOnceWith(tip(1));
  });

  test("a tip the save has shown is not shown again", async () => {
    expect.hasAssertions();

    const { events, showingTip } = createWorldTips([tip(1)], new Set([1]));
    events.emit("finishQuest", quest(QUEST_ID), PROGRESS, PROGRESS);
    await waitForSynchronizedFunctions();

    expect(showingTip.value).toBeUndefined();
  });

  test("a second tip waits until the one on screen is closed", async () => {
    expect.hasAssertions();

    const { closeTip, events, showingTip } = createWorldTips([tip(1), tip(2)]);
    events.emit("finishQuest", quest(QUEST_ID), PROGRESS, PROGRESS);
    await waitForSynchronizedFunctions();

    expect(showingTip.value).toStrictEqual(tip(1));

    closeTip();

    expect(showingTip.value).toStrictEqual(tip(2));

    closeTip();

    expect(showingTip.value).toBeUndefined();
  });

  test("a tip waiting behind the one on screen is kept in the save until it is shown", async () => {
    expect.hasAssertions();

    const { closeTip, events, queuedTipIds, shownTipIds } = createWorldTips([tip(1), tip(2)]);
    events.emit("finishQuest", quest(QUEST_ID), PROGRESS, PROGRESS);
    await waitForSynchronizedFunctions();

    expect(queuedTipIds.value).toStrictEqual([2]);
    expect(shownTipIds.value).toStrictEqual(new Set([1]));

    closeTip();

    expect(queuedTipIds.value).toStrictEqual([]);
    expect(shownTipIds.value).toStrictEqual(new Set([1, 2]));
  });

  test("a tip the save left waiting is shown on the next world event after the save is read back", async () => {
    expect.hasAssertions();

    const { events, showingTip } = createWorldTips([tip(1)], new Set(), [1]);

    expect(showingTip.value).toBeUndefined();

    events.emit("worldLevelUp", 0);

    await waitForSynchronizedFunctions();

    expect(showingTip.value).toStrictEqual(tip(1));
  });

  test("a quest-all tip naming the quest that finishes is shown", async () => {
    expect.hasAssertions();

    const { events, showingTip } = createWorldTips([
      tip(1, { paramList: [QUEST_ID], triggerType: TipTriggerType.FinishQuestAnd }),
    ]);
    events.emit("finishQuest", quest(QUEST_ID), PROGRESS, PROGRESS);
    await waitForSynchronizedFunctions();

    expect(showingTip.value?.id).toBe(1);
  });

  test("a quest-all tip naming several quests is not shown for one of them", async () => {
    expect.hasAssertions();

    const { events, showingTip } = createWorldTips([
      tip(1, { paramList: [QUEST_ID, "2"], triggerType: TipTriggerType.FinishQuestAnd }),
    ]);
    events.emit("finishQuest", quest(QUEST_ID), PROGRESS, PROGRESS);
    await waitForSynchronizedFunctions();

    expect(showingTip.value).toBeUndefined();
  });

  test("an obtain tip is shown once the bag holds one of its items", async () => {
    expect.hasAssertions();

    const { events, showingTip } = createWorldTips([
      tip(1, { paramList: [`${ITEM_ID};${ITEM_ID + 1}`], triggerType: TipTriggerType.ObtainMaterialNum }),
    ]);
    events.emit("bagChange", inventoryOf([ITEM_ID + 1]));
    await waitForSynchronizedFunctions();

    expect(showingTip.value?.id).toBe(1);
  });

  test("an obtain tip is not shown while the bag holds none of its items", async () => {
    expect.hasAssertions();

    const { events, showingTip } = createWorldTips([
      tip(1, { paramList: [String(ITEM_ID)], triggerType: TipTriggerType.ObtainMaterialNum }),
    ]);
    events.emit("bagChange", inventoryOf([ITEM_ID + 1]));
    await waitForSynchronizedFunctions();

    expect(showingTip.value).toBeUndefined();
  });

  test("a parent-quest tip is shown when the main quest it names finishes", async () => {
    expect.hasAssertions();

    const { events, showingTip } = createWorldTips([
      tip(1, { paramList: [QUEST_ID], triggerType: TipTriggerType.FinishParentQuestOr }),
    ]);
    events.emit("parentQuestFinish", "2");
    await waitForSynchronizedFunctions();

    expect(showingTip.value).toBeUndefined();

    events.emit("parentQuestFinish", QUEST_ID);

    await waitForSynchronizedFunctions();

    expect(showingTip.value?.id).toBe(1);
  });

  test("a world level tip is shown when the world level reaches its level", async () => {
    expect.hasAssertions();

    const { events, showingTip } = createWorldTips([
      tip(1, { paramList: ["2"], triggerType: TipTriggerType.WorldLevelUp }),
    ]);
    events.emit("worldLevelUp", 1);
    await waitForSynchronizedFunctions();

    expect(showingTip.value).toBeUndefined();

    events.emit("worldLevelUp", 2);

    await waitForSynchronizedFunctions();

    expect(showingTip.value?.id).toBe(1);
  });

  test("the first unlock of a domain entrance shows the tip on the dungeon entry to be explored, whatever entry it enters", async () => {
    expect.hasAssertions();

    const entryTrigger: TipTrigger = { paramList: ["50"], triggerType: TipTriggerType.DungeonEntryToBeExplored };
    const { events, showingTip } = createWorldTips([tip(1, entryTrigger)]);
    events.emit("domainEntryUnlocked", 2);
    await waitForSynchronizedFunctions();

    expect(showingTip.value).toStrictEqual(tip(1, entryTrigger));
  });

  test("an unrelated event recovers the quest tip missed during a failed read", async () => {
    expect.hasAssertions();

    const loadTipTables = vi
      .fn<() => Promise<{ tips: Tip[]; tipText: Record<string, string> }>>()
      .mockRejectedValueOnce(new Error(" "))
      .mockResolvedValue({ tips: [tip(1)], tipText: {} });
    const { events } = startTestWorldSession({ loadTipTables });
    const worldTipsStore = useWorldTipsStore();
    worldTipsStore.start({ queuedTipIds: [], shownTipIds: new Set() });
    const { showingTip, shownTipIds } = storeToRefs(worldTipsStore);

    events.emit("finishQuest", quest(QUEST_ID), PROGRESS, PROGRESS);
    await waitForSynchronizedFunctions();

    expect(showingTip.value).toBeUndefined();

    events.emit("worldLevelUp", 1);
    await waitForSynchronizedFunctions();

    expect(showingTip.value?.id).toBe(1);
    expect(loadTipTables).toHaveBeenCalledTimes(2);
    expect(shownTipIds.value.has(1)).toBe(true);
  });

  test("one delayed retry restores a burst of triggers in order without another player action", async () => {
    expect.hasAssertions();

    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    const logged = vi.spyOn(console, "error").mockImplementation(noop);
    onTestFinished(() => {
      vi.useRealTimers();
      logged.mockRestore();
    });
    const obtain = tip(2, { paramList: [String(ITEM_ID)], triggerType: TipTriggerType.ObtainMaterialNum });
    const loadTipTables = vi
      .fn<() => Promise<TipTables>>()
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValue({ tips: [tip(1), obtain], tipText: {} });
    const { events } = startTestWorldSession({ loadTipTables });
    const worldTipsStore = useWorldTipsStore();
    worldTipsStore.start({ queuedTipIds: [], shownTipIds: new Set() });
    events.emit("bagChange", inventoryOf([ITEM_ID]));
    events.emit("finishQuest", quest(QUEST_ID), PROGRESS, PROGRESS);
    events.emit("bagChange", inventoryOf([]));
    await waitForSynchronizedFunctions();
    await vi.advanceTimersByTimeAsync(DATA_FETCH_RETRY_MS);

    expect(logged).toHaveBeenCalledTimes(1);
    expect(loadTipTables).toHaveBeenCalledTimes(2);
    expect(worldTipsStore.showingTip).toStrictEqual(obtain);
    expect(worldTipsStore.queuedTipIds).toStrictEqual([1]);
  });

  test("an event whose tip tables arrive after its session has stopped queues no tip", async () => {
    expect.hasAssertions();

    const { promise, resolve } = Promise.withResolvers<TipTables>();
    const worldSessionStore = startTestWorldSession({ loadTipTables: () => promise });
    const worldTipsStore = useWorldTipsStore();
    worldTipsStore.start({ queuedTipIds: [], shownTipIds: new Set() });
    const { queuedTipIds, showingTip } = storeToRefs(worldTipsStore);

    worldSessionStore.events.emit("finishQuest", quest(QUEST_ID), PROGRESS, PROGRESS);
    worldSessionStore.stop();
    worldTipsStore.start({ queuedTipIds: [], shownTipIds: new Set() });
    resolve({ tips: [tip(1)], tipText: {} });
    await waitForSynchronizedFunctions();

    expect(queuedTipIds.value).toStrictEqual([]);
    expect(showingTip.value).toBeUndefined();
  });

  test("a session that starts with other tip tables shows the tips they name, not the tips the session before it loaded", async () => {
    expect.hasAssertions();

    const worldSessionStore = startTestWorldSession({
      loadTipTables: () => Promise.resolve({ tips: [tip(1)], tipText: {} }),
    });
    const worldTipsStore = useWorldTipsStore();
    worldTipsStore.start({ queuedTipIds: [], shownTipIds: new Set() });
    worldSessionStore.events.emit("finishQuest", quest(QUEST_ID), PROGRESS, PROGRESS);
    await waitForSynchronizedFunctions();
    worldSessionStore.stop();
    worldTipsStore.stop();
    restartTestWorldSession({ loadTipTables: () => Promise.resolve({ tips: [tip(2)], tipText: {} }) });
    worldTipsStore.start({ queuedTipIds: [], shownTipIds: new Set() });
    const { showingTip } = storeToRefs(worldTipsStore);

    worldSessionStore.events.emit("finishQuest", quest(QUEST_ID), PROGRESS, PROGRESS);
    await waitForSynchronizedFunctions();

    expect(showingTip.value).toStrictEqual(tip(2));
  });
});
