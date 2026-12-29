import { QuestObjectiveKind } from "#src/models/quest/QuestObjectiveKind";
import { QuestTextLoaderMap } from "#src/services/quest/QuestTextLoaderMap";
import { readQuests } from "#src/services/quest/readQuests";
import { readQuestChaptersOrEmpty } from "#src/services/readQuestChaptersOrEmpty";
import { flushReads } from "#src/services/shared/flushReads.test";
import { useWorldQuestsStore } from "#src/store/progression/quests";
import { createInteractQuest, createMainQuest } from "#src/store/progression/quests.fixture";
import { restartTestWorldSession, startTestWorldSession } from "#src/store/session/session.fixture";
import { GameLanguage } from "genshin-text";
import { describe, expect, test, vi } from "vitest";

vi.mock(import("#src/services/quest/readQuests"));
vi.mock(import("#src/services/readQuestChaptersOrEmpty"));

describe(useWorldQuestsStore, () => {
  // A main quest of one step that asks for a place to be reached
  const QUEST = createMainQuest(7);

  const setUpQuests = () => {
    const worldSessionStore = startTestWorldSession();
    const worldQuestsStore = useWorldQuestsStore();
    worldQuestsStore.quests = [QUEST];
    worldQuestsStore.questProgressMap = new Map([[QUEST.id, { objectiveCounts: [], stepIndex: 0 }]]);
    return { worldQuestsStore, worldSessionStore };
  };

  test("an objective reached during loading counts only in the session that reached it", async () => {
    expect.hasAssertions();

    const worldSessionStore = startTestWorldSession();
    const worldQuestsStore = useWorldQuestsStore();
    const progress = new Map([[QUEST.id, { objectiveCounts: [], stepIndex: 0 }]]);
    const arrival = { kind: QuestObjectiveKind.GoTo, targetId: "0" };
    vi.spyOn(QuestTextLoaderMap, GameLanguage.English).mockResolvedValue({});
    vi.mocked(readQuestChaptersOrEmpty).mockResolvedValue([]);
    const objective = { count: 2, kind: arrival.kind, targetIds: [arrival.targetId] };
    vi.mocked(readQuests).mockResolvedValue([{ ...QUEST, steps: [{ id: "0", objectives: [objective], textId: "1" }] }]);
    worldQuestsStore.start(progress);
    worldSessionStore.events.emit("questEvent", arrival);
    worldQuestsStore.stop();
    worldSessionStore.stop();
    restartTestWorldSession();
    worldQuestsStore.start(progress);
    worldSessionStore.events.emit("questEvent", arrival);
    await flushReads();

    expect(worldQuestsStore.questProgressMap.get(QUEST.id)).toStrictEqual({ objectiveCounts: [1], stepIndex: 0 });
  });

  test("a quest event that meets the last objective finishes the quest and says so once", () => {
    expect.hasAssertions();

    const { worldQuestsStore, worldSessionStore } = setUpQuests();
    const onFinishQuest = vi.fn<() => void>().mockImplementationOnce(() => {
      worldQuestsStore.doQuestEvent({ kind: QuestObjectiveKind.GoTo, targetId: "0" });
    });
    worldSessionStore.events.on("finishQuest", onFinishQuest);
    worldQuestsStore.doQuestEvent({ kind: QuestObjectiveKind.GoTo, targetId: "0" });

    expect({
      finishedMainQuestIds: [...worldQuestsStore.finishedMainQuestIds],
      finishQuestCalls: onFinishQuest.mock.calls.length,
      questsInProgress: worldQuestsStore.questsInProgress,
    }).toStrictEqual({ finishedMainQuestIds: [7], finishQuestCalls: 1, questsInProgress: [] });
  });

  test("finishing the navigated quest leaves the next quest visible without navigating to it", () => {
    expect.hasAssertions();

    const { worldQuestsStore } = setUpQuests();
    const other = createInteractQuest(8);
    worldQuestsStore.quests = [QUEST, other];
    worldQuestsStore.acceptQuest(other.id);
    worldQuestsStore.trackedQuestId = QUEST.id;
    worldQuestsStore.doQuestEvent({ kind: QuestObjectiveKind.GoTo, targetId: "0" });

    expect({
      target: worldQuestsStore.questTargetId,
      tracked: worldQuestsStore.trackedQuestId,
      visible: worldQuestsStore.trackerQuest?.id,
    }).toStrictEqual({ target: "", tracked: "", visible: other.id });
  });

  test("a quest event for another target leaves the quest in progress", () => {
    expect.hasAssertions();

    const { worldQuestsStore } = setUpQuests();
    worldQuestsStore.doQuestEvent({ kind: QuestObjectiveKind.GoTo, targetId: "1" });

    expect({
      finishedMainQuestIds: [...worldQuestsStore.finishedMainQuestIds],
      questsInProgress: worldQuestsStore.questsInProgress,
    }).toStrictEqual({ finishedMainQuestIds: [], questsInProgress: [QUEST] });
  });

  test("stopping the store forgets the quests", () => {
    expect.hasAssertions();

    const { worldQuestsStore } = setUpQuests();
    worldQuestsStore.stop();

    expect({ progress: worldQuestsStore.questProgressMap.size, quests: worldQuestsStore.quests }).toStrictEqual({
      progress: 0,
      quests: [],
    });
  });
});
