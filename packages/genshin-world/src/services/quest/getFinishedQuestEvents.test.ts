import type { Quest } from "#src/models/quest/Quest";

import { AchievementEventKind } from "#src/models/achievement/AchievementEventKind";
import { QuestObjectiveKind } from "#src/models/quest/QuestObjectiveKind";
import { createQuest } from "#src/services/quest/createQuest.test";
import { getFinishedQuestEvents } from "#src/services/quest/getFinishedQuestEvents";
import { describe, expect, test } from "vitest";

const createStep = (id: string) => ({
  id,
  objectives: [{ count: 1, kind: QuestObjectiveKind.GoTo, targetIds: ["0"] }],
  textId: "textId",
});

describe(getFinishedQuestEvents, () => {
  const quest = createQuest({ id: "1", mainId: "1", steps: [createStep("10"), createStep("11")] });

  test("finishes the sub-quest of each step moved past", () => {
    expect.hasAssertions();

    expect(
      getFinishedQuestEvents(quest, { objectiveCounts: [], stepIndex: 0 }, { objectiveCounts: [], stepIndex: 1 }),
    ).toStrictEqual([{ kind: AchievementEventKind.QuestFinished, quantity: 1, targetId: "10" }]);
  });

  test("finishes the main quest once its last step is done, and not again", () => {
    expect.hasAssertions();

    const finished = { objectiveCounts: [], stepIndex: 2 };

    expect(getFinishedQuestEvents(quest, { objectiveCounts: [], stepIndex: 1 }, finished)).toStrictEqual([
      { kind: AchievementEventKind.QuestFinished, quantity: 1, targetId: "11" },
      { kind: AchievementEventKind.ParentQuestFinished, quantity: 1, targetId: "1" },
    ]);
    expect(getFinishedQuestEvents(quest, finished, finished)).toStrictEqual([]);
  });

  test("finishes no main quest when a Reputation request is done, only its sub quest", () => {
    expect.hasAssertions();

    const request: Quest = { ...quest, id: "2", mainId: "1", steps: [createStep("20")] };

    expect(
      getFinishedQuestEvents(request, { objectiveCounts: [], stepIndex: 0 }, { objectiveCounts: [], stepIndex: 1 }),
    ).toStrictEqual([{ kind: AchievementEventKind.QuestFinished, quantity: 1, targetId: "20" }]);
  });
});
