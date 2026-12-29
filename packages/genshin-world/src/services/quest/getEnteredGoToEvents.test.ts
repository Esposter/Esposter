import type { QuestProgress } from "#src/models/quest/QuestProgress";

import { QuestObjectiveKind } from "#src/models/quest/QuestObjectiveKind";
import { advanceQuest } from "#src/services/quest/advanceQuest";
import { createQuest } from "#src/services/quest/createQuest.test";
import { createRegionData } from "#src/services/quest/createRegionData.test";
import { getEnteredGoToEvents } from "#src/services/quest/getEnteredGoToEvents";
import { describe, expect, test } from "vitest";

describe(getEnteredGoToEvents, () => {
  const quest = createQuest({
    steps: [
      { id: "0", objectives: [{ count: 1, kind: QuestObjectiveKind.GoTo, targetIds: ["place"] }], textId: "textId" },
    ],
  });
  const regions = new Set([createRegionData()]);

  test("reaching a go-to place completes the step", () => {
    expect.hasAssertions();

    const questEvents = getEnteredGoToEvents(regions, { x: 30, z: 40 }, { x: 3, z: 4 }, regions);

    expect(questEvents).toStrictEqual([{ kind: QuestObjectiveKind.GoTo, targetId: "place" }]);
    expect(
      questEvents.reduce<QuestProgress>((progress, questEvent) => advanceQuest(quest, progress, questEvent), {
        objectiveCounts: [],
        stepIndex: 0,
      }),
    ).toStrictEqual({ objectiveCounts: [], stepIndex: 1 });
  });

  test("standing outside the radius leaves the step open", () => {
    expect.hasAssertions();

    expect(getEnteredGoToEvents(regions, { x: 30, z: 40 }, { x: 30, z: 41 }, regions)).toStrictEqual([]);
  });
});
