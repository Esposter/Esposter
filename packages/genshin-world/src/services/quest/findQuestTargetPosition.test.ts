import { QuestObjectiveKind } from "#src/models/quest/QuestObjectiveKind";
import { createQuest } from "#src/services/quest/createQuest.test";
import { createRegionData } from "#src/services/quest/createRegionData.test";
import { findQuestTargetPosition } from "#src/services/quest/findQuestTargetPosition";
import { getQuestTargetId } from "#src/services/quest/getQuestTargetId";
import { describe, expect, test } from "vitest";

describe(findQuestTargetPosition, () => {
  const quest = createQuest({
    steps: [
      { id: "0", objectives: [{ count: 1, kind: QuestObjectiveKind.GoTo, targetIds: ["place"] }], textId: "textId" },
    ],
  });
  const regionData = createRegionData({ goToPlaces: [{ id: "place", position: { x: 30, z: 40 }, radius: 10 }] });

  test("tracking a go-to step points the beam at its place", () => {
    expect.hasAssertions();

    const targetId = getQuestTargetId(quest, { objectiveCounts: [], stepIndex: 0 });

    expect(findQuestTargetPosition(new Map([[regionData.id, regionData]]), new Map(), targetId)).toStrictEqual({
      x: 30,
      z: 40,
    });
  });
});
