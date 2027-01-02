import type { AchievementEvent } from "#src/models/achievement/AchievementEvent";
import type { Quest } from "#src/models/quest/Quest";
import type { QuestChapter } from "#src/models/quest/QuestChapter";
import type { QuestEvent } from "#src/models/quest/QuestEvent";
import type { QuestProgress } from "#src/models/quest/QuestProgress";
import type { GenshinSave } from "#src/models/save/GenshinSave";
import type { WorldEventMap } from "#src/models/world/WorldEventMap";

import { AchievementEventKind } from "#src/models/achievement/AchievementEventKind";
import { ScreenKind } from "#src/models/screen/ScreenKind";
import { advanceQuest } from "#src/services/quest/advanceQuest";
import { checkIsQuestFinished } from "#src/services/quest/checkIsQuestFinished";
import { checkIsSpecialStoryModeActive } from "#src/services/quest/checkIsSpecialStoryModeActive";
import { computeQuestStepTargets } from "#src/services/quest/computeQuestStepTargets";
import { getFinishedQuestEvents } from "#src/services/quest/getFinishedQuestEvents";
import { getQuestTargetId } from "#src/services/quest/getQuestTargetId";
import { QuestTextLoaderMap } from "#src/services/quest/QuestTextLoaderMap";
import { readQuests } from "#src/services/quest/readQuests";
import { startQuests } from "#src/services/quest/startQuests";
import { readQuestChaptersOrEmpty } from "#src/services/readQuestChaptersOrEmpty";
import { useWorldRecordsStore } from "#src/store/session/records";
import { useWorldSaveStore } from "#src/store/session/save";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldTablesStore } from "#src/store/session/tables";
import { defineStore } from "pinia";
import { computed, ref, shallowRef } from "vue";

// The carried quests, read as the world starts, with how far each has come. A quest shows once it starts, and a
// Finished one stays in the progress map at its last step, so the quests in progress are those started and not
// Yet finished. Each quest event the world records is handed to every quest in progress, the steps and quests it
// Finishes reach the achievements and the Travel Log, and a talk that ends starts each quest it offers
export const useWorldQuestsStore = defineStore("world/quests", () => {
  const worldRecordsStore = useWorldRecordsStore();
  const { registerScreenRead } = worldRecordsStore;
  const worldSaveStore = useWorldSaveStore();
  const { register } = worldSaveStore;
  const worldSessionStore = useWorldSessionStore();
  const worldTablesStore = useWorldTablesStore();
  const { events } = worldSessionStore;
  const quests = shallowRef<Quest[]>([]);
  const questChapters = shallowRef<QuestChapter[]>([]);
  const questProgressMap = shallowRef<ReadonlyMap<string, QuestProgress>>(new Map());
  const questsInProgress = computed(() =>
    quests.value.filter((quest) => {
      const progress = questProgressMap.value.get(quest.id);
      return progress !== undefined && !checkIsQuestFinished(quest, progress);
    }),
  );
  // The targets the quests in progress name at their current steps, which the commissions hold places for and the sight
  // Leads trails to
  const questTargetIds = computed(() =>
    questsInProgress.value.map((quest) => getQuestTargetId(quest, questProgressMap.value.get(quest.id))),
  );
  const isPaimonMenuLocked = computed(() =>
    checkIsSpecialStoryModeActive(questsInProgress.value, questProgressMap.value),
  );
  // The quests a talk offers that have not started yet, whose offering talks the world holds until one of them ends
  const questsOffered = computed(() =>
    quests.value.filter(({ id, offerTalkIds }) => offerTalkIds.length > 0 && !questProgressMap.value.has(id)),
  );
  // The Interact targets the quests name, and those their reached steps name, which hide a listed transport point
  const questStepTargets = computed(() => computeQuestStepTargets(quests.value, questProgressMap.value));
  const questTextMap = shallowRef<Readonly<Record<string, string>>>({});
  // The main quests done, by id. The Archive opens once the quest it opens after is among them
  const finishedMainQuestIds = computed(
    () =>
      new Set(
        quests.value
          .filter((quest) => checkIsQuestFinished(quest, questProgressMap.value.get(quest.id)))
          .map(({ id }) => Number(id)),
      ),
  );
  const trackedQuestId = ref("");
  // The quest on the HUD's tracker, the one navigated to or with none the first in progress, which V navigates to, and
  // The navigated one's objective, which its beam rises over
  const trackerQuest = computed(
    () => questsInProgress.value.find(({ id }) => id === trackedQuestId.value) ?? questsInProgress.value[0],
  );
  // What the navigated quest's step sends the player to, which the beam rises over
  const questTargetId = computed(() =>
    trackedQuestId.value && trackerQuest.value
      ? getQuestTargetId(trackerQuest.value, questProgressMap.value.get(trackerQuest.value.id))
      : "",
  );
  // A quest the player accepts from a Reputation request's offer starts at its first step, once, as the carried quests
  // Do
  const acceptQuest = (questId: string) => {
    questProgressMap.value = startQuests(quests.value, questProgressMap.value, undefined, questChapters.value, questId);
  };
  // An arrival or pickup can precede the quest definitions, even for a quest already in the save.
  let pendingQuestEvents: QuestEvent[] | undefined;
  const doQuestEvent = (questEvent: QuestEvent) => {
    if (pendingQuestEvents) {
      pendingQuestEvents.push(questEvent);
      return;
    }
    const nextProgressMap = new Map(questProgressMap.value);
    const achievementEvents: AchievementEvent[] = [];
    const completions: Parameters<WorldEventMap["finishQuest"]>[] = [];
    for (const quest of questsInProgress.value) {
      const progress = nextProgressMap.get(quest.id);
      if (!progress) continue;
      const nextProgress = advanceQuest(quest, progress, questEvent);
      nextProgressMap.set(quest.id, nextProgress);
      achievementEvents.push(...getFinishedQuestEvents(quest, progress, nextProgress));
      if (checkIsQuestFinished(quest, nextProgress)) {
        if (quest.id === trackedQuestId.value) trackedQuestId.value = "";
        completions.push([quest, progress, nextProgress]);
      }
    }
    questProgressMap.value = startQuests(quests.value, nextProgressMap, questEvent, questChapters.value);
    // Reward listeners can trigger more events. They must see every completion from this action.
    for (const completion of completions) events.emit("finishQuest", ...completion);
    events.emit("achievementEvents", achievementEvents);
    for (const { targetId } of achievementEvents.filter(
      ({ kind }) => kind === AchievementEventKind.ParentQuestFinished,
    ))
      events.emit("parentQuestFinish", targetId);
  };
  const start = (savedQuestProgressMap: ReadonlyMap<string, QuestProgress>) => {
    questProgressMap.value = savedQuestProgressMap;
    pendingQuestEvents = [];
    events.on("questEvent", doQuestEvent);
    const loadQuests = registerScreenRead(
      ScreenKind.Quests,
      () =>
        Promise.all([
          readQuests(worldTablesStore.gameDataBaseUrl),
          readQuestChaptersOrEmpty(worldTablesStore.gameDataBaseUrl),
        ]),
      ([newQuests, newQuestChapters]) => {
        quests.value = newQuests;
        questChapters.value = newQuestChapters;
        questProgressMap.value = startQuests(newQuests, questProgressMap.value, undefined, newQuestChapters);
        const pending = pendingQuestEvents;
        pendingQuestEvents = undefined;
        for (const event of pending ?? []) doQuestEvent(event);
      },
    );
    const loadText = registerScreenRead(
      ScreenKind.Quests,
      () => QuestTextLoaderMap[worldTablesStore.language](worldTablesStore.gameDataBaseUrl),
      (newQuestTextMap) => {
        questTextMap.value = newQuestTextMap;
      },
    );
    loadQuests();
    loadText();
  };
  const stop = () => {
    pendingQuestEvents = undefined;
    quests.value = [];
    questChapters.value = [];
    questProgressMap.value = new Map();
    questTextMap.value = {};
    trackedQuestId.value = "";
  };
  // The progress of each carried quest by its id, as the save holds it
  const toSave = (): Pick<GenshinSave, "quests"> => ({ quests: Object.fromEntries(questProgressMap.value) });
  register(toSave);
  return {
    acceptQuest,
    doQuestEvent,
    finishedMainQuestIds,
    isPaimonMenuLocked,
    questChapters,
    questProgressMap,
    quests,
    questsInProgress,
    questsOffered,
    questStepTargets,
    questTargetId,
    questTargetIds,
    questTextMap,
    start,
    stop,
    trackedQuestId,
    trackerQuest,
  };
});
