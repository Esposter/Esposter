import type { Inventory } from "#src/models/inventory/Inventory";
import type { Quest } from "#src/models/quest/Quest";
import type { QuestProgress } from "#src/models/quest/QuestProgress";
import type { Tip, TipTrigger } from "#src/models/tip/Tip";

import { useWorldTips } from "#src/composables/useWorldTips";
import { QuestKind } from "#src/models/quest/QuestKind";
import { TipTriggerType } from "#src/models/tip/TipTriggerType";
import { startTestWorldSession } from "#src/store/session.fixture";
import { ItemCategory } from "genshin-interface";
import { describe, expect, test, vi } from "vitest";
import { shallowRef } from "vue";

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
  const { events } = startTestWorldSession();
  const queuedTipIds = shallowRef<readonly number[]>(queued);
  const shownTipIds = shallowRef<ReadonlySet<number>>(shown);
  return { events, queuedTipIds, shownTipIds, ...useWorldTips({ queuedTipIds, shownTipIds, tips }) };
};

describe(useWorldTips, () => {
  const QUEST_ID = "1";
  const ITEM_ID = 101;
  const PROGRESS: QuestProgress = { objectiveCounts: [], stepIndex: 0 };
  const tip = (
    id: number,
    trigger: TipTrigger = { paramList: [QUEST_ID], triggerType: TipTriggerType.FinishQuestOr },
  ): Tip => ({ id, subtitleTextId: "", titleTextId: "", trigger });

  test("a triggered tip is shown once when its quest finishes and is kept shown in the save", () => {
    expect.hasAssertions();

    const tipShown = vi.fn<(tip: Tip) => void>();
    const { events, showingTip, shownTipIds } = createWorldTips([tip(1)]);
    events.on("tipShown", tipShown);
    events.emit("finishQuest", quest(QUEST_ID), PROGRESS, PROGRESS);

    expect(showingTip.value).toStrictEqual(tip(1));
    expect(shownTipIds.value.has(1)).toBe(true);
    expect(tipShown).toHaveBeenCalledExactlyOnceWith(tip(1));
  });

  test("a tip the save has shown is not shown again", () => {
    expect.hasAssertions();

    const { events, showingTip } = createWorldTips([tip(1)], new Set([1]));
    events.emit("finishQuest", quest(QUEST_ID), PROGRESS, PROGRESS);

    expect(showingTip.value).toBeUndefined();
  });

  test("a second tip waits until the one on screen is closed", () => {
    expect.hasAssertions();

    const { closeTip, events, showingTip } = createWorldTips([tip(1), tip(2)]);
    events.emit("finishQuest", quest(QUEST_ID), PROGRESS, PROGRESS);

    expect(showingTip.value).toStrictEqual(tip(1));

    closeTip();

    expect(showingTip.value).toStrictEqual(tip(2));

    closeTip();

    expect(showingTip.value).toBeUndefined();
  });

  test("a tip waiting behind the one on screen is kept in the save until it is shown", () => {
    expect.hasAssertions();

    const { closeTip, events, queuedTipIds, shownTipIds } = createWorldTips([tip(1), tip(2)]);
    events.emit("finishQuest", quest(QUEST_ID), PROGRESS, PROGRESS);

    expect(queuedTipIds.value).toStrictEqual([2]);
    expect(shownTipIds.value).toStrictEqual(new Set([1]));

    closeTip();

    expect(queuedTipIds.value).toStrictEqual([]);
    expect(shownTipIds.value).toStrictEqual(new Set([1, 2]));
  });

  test("a tip the save left waiting is shown on the next world event after the save is read back", () => {
    expect.hasAssertions();

    const { events, showingTip } = createWorldTips([tip(1)], new Set(), [1]);

    expect(showingTip.value).toBeUndefined();

    events.emit("worldLevelUp", 99);

    expect(showingTip.value).toStrictEqual(tip(1));
  });

  test("a quest-all tip naming the quest that finishes is shown", () => {
    expect.hasAssertions();

    const { events, showingTip } = createWorldTips([
      tip(1, { paramList: [QUEST_ID], triggerType: TipTriggerType.FinishQuestAnd }),
    ]);
    events.emit("finishQuest", quest(QUEST_ID), PROGRESS, PROGRESS);

    expect(showingTip.value?.id).toBe(1);
  });

  test("a quest-all tip naming several quests is not shown for one of them", () => {
    expect.hasAssertions();

    const { events, showingTip } = createWorldTips([
      tip(1, { paramList: [QUEST_ID, "2"], triggerType: TipTriggerType.FinishQuestAnd }),
    ]);
    events.emit("finishQuest", quest(QUEST_ID), PROGRESS, PROGRESS);

    expect(showingTip.value).toBeUndefined();
  });

  test("an obtain tip is shown once the bag holds one of its items", () => {
    expect.hasAssertions();

    const { events, showingTip } = createWorldTips([
      tip(1, { paramList: [`${ITEM_ID};${ITEM_ID + 1}`], triggerType: TipTriggerType.ObtainMaterialNum }),
    ]);
    events.emit("bagChange", inventoryOf([ITEM_ID + 1]));

    expect(showingTip.value?.id).toBe(1);
  });

  test("an obtain tip is not shown while the bag holds none of its items", () => {
    expect.hasAssertions();

    const { events, showingTip } = createWorldTips([
      tip(1, { paramList: [String(ITEM_ID)], triggerType: TipTriggerType.ObtainMaterialNum }),
    ]);
    events.emit("bagChange", inventoryOf([ITEM_ID + 1]));

    expect(showingTip.value).toBeUndefined();
  });

  test("a parent-quest tip is shown when the main quest it names finishes", () => {
    expect.hasAssertions();

    const { events, showingTip } = createWorldTips([
      tip(1, { paramList: [QUEST_ID], triggerType: TipTriggerType.FinishParentQuestOr }),
    ]);
    events.emit("parentQuestFinish", "2");

    expect(showingTip.value).toBeUndefined();

    events.emit("parentQuestFinish", QUEST_ID);

    expect(showingTip.value?.id).toBe(1);
  });

  test("a world level tip is shown when the world level reaches its level", () => {
    expect.hasAssertions();

    const { events, showingTip } = createWorldTips([
      tip(1, { paramList: ["2"], triggerType: TipTriggerType.WorldLevelUp }),
    ]);
    events.emit("worldLevelUp", 1);

    expect(showingTip.value).toBeUndefined();

    events.emit("worldLevelUp", 2);

    expect(showingTip.value?.id).toBe(1);
  });

  test("the first unlock of a domain entrance shows the tip on the dungeon entry to be explored, whatever entry it enters", () => {
    expect.hasAssertions();

    const entryTrigger: TipTrigger = { paramList: ["50"], triggerType: TipTriggerType.DungeonEntryToBeExplored };
    const { events, showingTip } = createWorldTips([tip(1, entryTrigger)]);
    events.emit("domainEntryUnlocked", 2);

    expect(showingTip.value).toStrictEqual(tip(1, entryTrigger));
  });
});
