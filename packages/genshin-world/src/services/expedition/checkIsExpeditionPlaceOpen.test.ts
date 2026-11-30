import type { ExpeditionPlace } from "#src/models/expedition/ExpeditionPlace";

import { ExpeditionRegion } from "#src/models/expedition/ExpeditionRegion";
import { checkIsExpeditionPlaceOpen } from "#src/services/expedition/checkIsExpeditionPlaceOpen";
import { GameTextKey } from "genshin-text";
import { describe, expect, test } from "vitest";

describe(checkIsExpeditionPlaceOpen, () => {
  const RANK_LEVEL = 14;
  const STATUE_POINT_ID = 4;
  const QUEST_ID = "39604";
  const place: ExpeditionPlace = {
    descriptionTextId: GameTextKey.WindriseDescription,
    durations: [],
    id: 102,
    nameTextId: GameTextKey.Windrise,
    questId: "",
    rankLevel: RANK_LEVEL,
    region: ExpeditionRegion.Mondstadt,
    statuePointId: STATUE_POINT_ID,
  };
  const unlockedStatuePointIds: ReadonlySet<number> = new Set([STATUE_POINT_ID]);
  // The rank reached with nothing else done, which keeps a place with a statue or a quest closed
  const CLOSED_CONTEXT: Parameters<typeof checkIsExpeditionPlaceOpen>[1] = {
    adventureRank: RANK_LEVEL,
    completedQuestIds: new Set(),
    unlockedStatuePointIds: new Set(),
  };

  test("should open a place once its rank is reached and its statue resonated with", () => {
    expect.hasAssertions();

    expect(
      checkIsExpeditionPlaceOpen(place, {
        adventureRank: RANK_LEVEL,
        completedQuestIds: new Set(),
        unlockedStatuePointIds,
      }),
    ).toBe(true);
  });

  test("should keep a place closed below its rank", () => {
    expect.hasAssertions();

    expect(
      checkIsExpeditionPlaceOpen(place, {
        adventureRank: RANK_LEVEL - 1,
        completedQuestIds: new Set(),
        unlockedStatuePointIds,
      }),
    ).toBe(false);
  });

  test("should keep a place closed until its statue is resonated with", () => {
    expect.hasAssertions();

    expect(checkIsExpeditionPlaceOpen(place, CLOSED_CONTEXT)).toBe(false);
  });

  test("should keep a place closed until its quest is finished", () => {
    expect.hasAssertions();

    const questPlace: ExpeditionPlace = { ...place, questId: QUEST_ID, statuePointId: 0 };

    expect(checkIsExpeditionPlaceOpen(questPlace, CLOSED_CONTEXT)).toBe(false);
    expect(
      checkIsExpeditionPlaceOpen(questPlace, {
        adventureRank: RANK_LEVEL,
        completedQuestIds: new Set([QUEST_ID]),
        unlockedStatuePointIds: new Set(),
      }),
    ).toBe(true);
  });
});
