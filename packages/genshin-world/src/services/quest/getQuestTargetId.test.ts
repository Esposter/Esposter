import { QuestObjectiveKind } from "#src/models/quest/QuestObjectiveKind";
import { createQuest } from "#src/services/quest/createQuest.test";
import { getQuestTargetId } from "#src/services/quest/getQuestTargetId";
import { describe, expect, test } from "vitest";

describe(getQuestTargetId, () => {
  // A talk begun on Paimon, then one begun on no one, then a place
  const quest = createQuest({
    steps: [
      { id: "0", objectives: [{ count: 1, kind: QuestObjectiveKind.TalkTo, targetIds: ["talk"] }], textId: "0" },
      { id: "1", objectives: [{ count: 1, kind: QuestObjectiveKind.TalkTo, targetIds: ["lone-talk"] }], textId: "1" },
      { id: "2", objectives: [{ count: 1, kind: QuestObjectiveKind.GoTo, targetIds: ["place"] }], textId: "2" },
    ],
    talks: [
      { id: "talk", lines: [], npcIds: ["paimon", "amber"], startLineId: "0" },
      { id: "lone-talk", lines: [], npcIds: [], startLineId: "0" },
    ],
  });

  test("sends a talk to the first character it begins on, and one begun on no one to itself", () => {
    expect.hasAssertions();

    expect([getQuestTargetId(quest), getQuestTargetId(quest, { objectiveCounts: [], stepIndex: 1 })]).toStrictEqual([
      "paimon",
      "lone-talk",
    ]);
  });

  test("keeps a partial target and moves past it once its count is met", () => {
    expect.hasAssertions();

    const objectives = [
      { count: 2, kind: QuestObjectiveKind.Collect, targetIds: ["item"] },
      { count: 1, kind: QuestObjectiveKind.GoTo, targetIds: ["place"] },
    ];
    const multi = createQuest({ steps: [{ id: "0", objectives, textId: "0" }] });

    expect([
      getQuestTargetId(multi, { objectiveCounts: [1], stepIndex: 0 }),
      getQuestTargetId(multi, { objectiveCounts: [2], stepIndex: 0 }),
    ]).toStrictEqual(["item", "place"]);
  });

  test("sends any other objective to its target, and a quest past its last step nowhere", () => {
    expect.hasAssertions();

    expect([
      getQuestTargetId(quest, { objectiveCounts: [], stepIndex: 2 }),
      getQuestTargetId(quest, { objectiveCounts: [], stepIndex: 3 }),
    ]).toStrictEqual(["place", ""]);
  });
});
