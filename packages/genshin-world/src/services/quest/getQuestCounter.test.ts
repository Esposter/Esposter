import type { QuestStep } from "#src/models/quest/QuestStep";

import { QuestObjectiveKind } from "#src/models/quest/QuestObjectiveKind";
import { getQuestCounter } from "#src/services/quest/getQuestCounter";
import { describe, expect, test } from "vitest";

describe(getQuestCounter, () => {
  // A talk, then two of an item
  const step: QuestStep = {
    id: "0",
    objectives: [
      { count: 1, kind: QuestObjectiveKind.TalkTo, targetIds: ["0"] },
      { count: 2, kind: QuestObjectiveKind.Collect, targetIds: ["0"] },
    ],
    textId: "textId",
  };

  test("counts the first objective counted past one, none met before the first", () => {
    expect.hasAssertions();

    expect([getQuestCounter(step, [1, 1]), getQuestCounter(step, [])]).toStrictEqual(["(1/2)", "(0/2)"]);
  });

  test("moves the counter to the next unfinished collection", () => {
    expect.hasAssertions();

    const objectives = [...step.objectives, { count: 3, kind: QuestObjectiveKind.Collect, targetIds: ["1"] }];

    expect(getQuestCounter({ ...step, objectives }, [1, 2, 1])).toBe("(1/3)");
  });

  test("shows nothing for a step with no objective counted past one", () => {
    expect.hasAssertions();

    expect(getQuestCounter({ ...step, objectives: step.objectives.slice(0, 1) }, [0])).toBe("");
  });
});
