import type { GenshinSave } from "#src/models/save/GenshinSave";
import type { GenshinSaveState } from "#src/models/save/GenshinSaveState";
import type { Tip } from "#src/models/tip/Tip";
import type { TipTables } from "#src/models/world/WorldTables";

import { TipTriggerType } from "#src/models/tip/TipTriggerType";
import { countInventoryItem } from "#src/services/inventory/countInventoryItem";
import { getTipsTriggered } from "#src/services/tip/getTipsTriggered";
import { useWorldSaveStore } from "#src/store/session/save";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldTablesStore } from "#src/store/session/tables";
import { getResultAsync, getSynchronizedFunction } from "@esposter/shared";
import { defineStore } from "pinia";
import { shallowRef } from "vue";

// The tips the world has shown, each once by its id, and the tips it has triggered and not yet shown.
// Both are kept with the save. The save collects them as they change
// The tips the world shows: each tip a world event triggers and the save has not shown is shown in turn, the next only
// Once the one on screen is closed. A tip is kept in the save once it is shown, so it is shown once per save. A tip
// Still waiting in the queue is kept in the save too, so a reload shows it on the next event, as the save left it.
// The tip tables are read once, at the first event that can trigger a tip, since no tip is shown before one fires
export const useWorldTipsStore = defineStore("world/tips", () => {
  const worldSaveStore = useWorldSaveStore();
  const { register } = worldSaveStore;
  const worldSessionStore = useWorldSessionStore();
  const { events, getGeneration } = worldSessionStore;
  const worldTablesStore = useWorldTablesStore();
  const { loadTipTables } = worldTablesStore;
  const shownTipIds = shallowRef<ReadonlySet<number>>(new Set());
  const queuedTipIds = shallowRef<readonly number[]>([]);
  const showingTip = shallowRef<Tip>();
  const tipText = shallowRef<Readonly<Record<string, string>>>({});
  let tipTablesRequest: Promise<TipTables> | undefined;
  let tips: readonly Tip[] = [];
  const getTipTables = () => {
    tipTablesRequest ??= loadTipTables();
    return tipTablesRequest;
  };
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
    queuedTipIds.value = [
      ...queuedTipIds.value,
      ...triggeredTips.map(({ id }) => id).filter((id) => !queuedTipIds.value.includes(id)),
    ];
    if (!showingTip.value) showNextTip();
  };
  // Each event's tips are queued once the tables have arrived, in the order the events fired. A read that fails is
  // Logged, the event triggers nothing, and the next event reads the tables again. Tips queued by an event whose tables
  // Arrive after its session has stopped are dropped, as the tips store outlives the session and the next reads it
  const queueEventTips = getSynchronizedFunction((getTriggeredTips: (tipList: readonly Tip[]) => Tip[]) => {
    const startedGeneration = getGeneration();
    return getResultAsync(getTipTables).match(
      ({ tips: nextTips, tipText: nextTipText }) => {
        if (startedGeneration !== getGeneration()) return;
        tips = nextTips;
        tipText.value = nextTipText;
        queueTips(getTriggeredTips(nextTips));
      },
      (error) => {
        tipTablesRequest = undefined;
        console.error(error);
      },
    );
  });
  // The events are registered as the session starts, since the session clears its emitter as it stops
  // A finished quest triggers the quest-or tips naming it, and the quest-all tips naming only it: a quest-all tip
  // Naming several quests never fires, since the world reads one finished quest at a time
  const start = (savedState: Pick<GenshinSaveState, "queuedTipIds" | "shownTipIds">) => {
    shownTipIds.value = savedState.shownTipIds;
    queuedTipIds.value = savedState.queuedTipIds;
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
      queueEventTips((tipList) =>
        getTipsTriggered(tipList, shownTipIds.value, TipTriggerType.ObtainMaterialNum, (paramList) =>
          paramList.some((param) =>
            param.split(";").some((itemId) => countInventoryItem(inventory.items, Number(itemId)) > 0),
          ),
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
    tipTablesRequest = undefined;
    tips = [];
  };
  const toSave = (): Pick<GenshinSave, "tips"> => ({
    tips: { queued: [...queuedTipIds.value], shown: [...shownTipIds.value] },
  });
  register(toSave);
  return { closeTip, queuedTipIds, showingTip, shownTipIds, start, stop, tipText };
});
