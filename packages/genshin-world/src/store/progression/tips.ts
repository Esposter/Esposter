import type { GenshinSave } from "#src/models/save/GenshinSave";
import type { GenshinSaveState } from "#src/models/save/GenshinSaveState";
import type { Tip } from "#src/models/tip/Tip";

import { TipTriggerType } from "#src/models/tip/TipTriggerType";
import { getTipsTriggered } from "#src/services/tip/getTipsTriggered";
import { useWorldSaveStore } from "#src/store/session/save";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldTablesStore } from "#src/store/session/tables";
import { defineStore } from "pinia";
import { shallowRef } from "vue";

// The tips the world has shown, each once by its id, and the tips a world event has triggered and not yet shown.
// Queued tips are shown in turn: the next only once the one on screen is closed.
// Both are kept with the save, so a shown tip is shown once per save.
// A queued one is shown on the next event after a reload.
// The tip tables are read once, at the first event that can trigger a tip, since no tip is shown before one fires
export const useWorldTipsStore = defineStore("world/tips", () => {
  const worldSaveStore = useWorldSaveStore();
  const { register } = worldSaveStore;
  const worldSessionStore = useWorldSessionStore();
  const { createEventRead, events } = worldSessionStore;
  const worldTablesStore = useWorldTablesStore();
  const shownTipIds = shallowRef<ReadonlySet<number>>(new Set());
  const queuedTipIds = shallowRef<readonly number[]>([]);
  const showingTip = shallowRef<Tip>();
  const tipText = shallowRef<Readonly<Record<string, string>>>({});
  let tips: readonly Tip[] = [];
  const showTip = (tip: Tip) => {
    shownTipIds.value = new Set(shownTipIds.value).add(tip.id);
    showingTip.value = tip;
    events.emit("tipShown", tip);
  };
  const showNextTip = () => {
    const [nextTipId] = queuedTipIds.value;
    if (nextTipId === undefined) return;
    queuedTipIds.value = queuedTipIds.value.slice(1);
    const nextTip = tips.find(({ id }) => id === nextTipId);
    if (nextTip) showTip(nextTip);
    else showNextTip();
  };
  const closeTip = () => {
    showingTip.value = undefined;
    showNextTip();
  };
  // The triggered tips join the queue behind the ones waiting, each once, and the first of them is shown if none is on
  // Screen
  const queueTips = (triggeredTips: Tip[]) => {
    const newIds = triggeredTips.map(({ id }) => id).filter((id) => !queuedTipIds.value.includes(id));
    if (newIds.length > 0) queuedTipIds.value = [...queuedTipIds.value, ...newIds];
    if (!showingTip.value) showNextTip();
  };
  // The events are registered as the session starts, since the session clears its emitter as it stops
  // A finished quest triggers the quest-or tips naming it, and the quest-all tips naming only it: a quest-all tip
  // Naming several quests never fires, since the world reads one finished quest at a time
  const start = (savedState: Pick<GenshinSaveState, "queuedTipIds" | "shownTipIds">) => {
    shownTipIds.value = savedState.shownTipIds;
    queuedTipIds.value = savedState.queuedTipIds;
    const { enqueue: queueEventTips } = createEventRead(
      () => worldTablesStore.loadTipTables(),
      (tables, triggers: readonly ((tipList: readonly Tip[]) => Tip[])[]) => {
        tips = tables.tips;
        tipText.value = tables.tipText;
        for (const trigger of triggers) queueTips(trigger(tips));
      },
    );
    events.on("finishQuest", ({ id: questId }) => {
      queueEventTips((tipList) => [
        ...getTipsTriggered(tipList, shownTipIds.value, TipTriggerType.FinishQuestOr, (paramList) =>
          paramList.includes(questId),
        ),
        ...getTipsTriggered(
          tipList,
          shownTipIds.value,
          TipTriggerType.FinishQuestAnd,
          (paramList) => paramList.length === 1 && paramList[0] === questId,
        ),
      ]);
    });
    // A main quest finished triggers the parent-quest tips naming it
    events.on("parentQuestFinish", (mainId) => {
      queueEventTips((tipList) =>
        getTipsTriggered(tipList, shownTipIds.value, TipTriggerType.FinishParentQuestOr, (paramList) =>
          paramList.includes(mainId),
        ),
      );
    });
    // A change to the bag triggers the obtain tips whose item the bag holds one of. A parameter names items by their
    // Ids, joined by ';'
    events.on("bagChange", (inventory) => {
      // A delayed trigger needs only the ids held at the time, not a copy of every old bag.
      const heldIds = new Set<number>();
      for (const item of inventory.items) if (item.quantity > 0) heldIds.add(item.definition.id);
      queueEventTips((tipList) =>
        getTipsTriggered(tipList, shownTipIds.value, TipTriggerType.ObtainMaterialNum, (paramList) =>
          paramList.some((param) => param.split(";").some((itemId) => heldIds.has(Number(itemId)))),
        ),
      );
    });
    // The first unlock of a domain entrance triggers the dungeon-entry tips. Their parameter names a dungeon entry
    // Whose meaning is not read yet, so any entry's first unlock fires them, and the save keeps each shown once
    events.on("domainEntryUnlocked", () => {
      queueEventTips((tipList) =>
        getTipsTriggered(tipList, shownTipIds.value, TipTriggerType.DungeonEntryToBeExplored, () => true),
      );
    });
    // A World Level reached triggers the tips naming that level
    events.on("worldLevelUp", (worldLevel) => {
      queueEventTips((tipList) =>
        getTipsTriggered(tipList, shownTipIds.value, TipTriggerType.WorldLevelUp, (paramList) =>
          paramList.includes(String(worldLevel)),
        ),
      );
    });
  };
  const stop = () => {
    shownTipIds.value = new Set();
    queuedTipIds.value = [];
    showingTip.value = undefined;
    tipText.value = {};
    tips = [];
  };
  const toSave = (): Pick<GenshinSave, "tips"> => ({
    tips: { queued: [...queuedTipIds.value], shown: [...shownTipIds.value] },
  });
  register(toSave);
  return { closeTip, queuedTipIds, showingTip, shownTipIds, start, stop, tipText };
});
