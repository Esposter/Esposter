import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { AchievementEventKind } from "#src/models/achievement/AchievementEventKind";
import { AchievementTriggerEventKind } from "#src/models/achievement/AchievementTriggerEventKind";
import { RegionId, RegionIds } from "#src/models/shared/RegionId";
import { readAchievements } from "#src/services/achievement/readAchievements";
import { readRegionCityIds } from "#src/services/leyLine/readRegionCityIds";
import { computeStatueLevelEvents } from "#src/services/statue/computeStatueLevelEvents";
import { describe, expect, test } from "vitest";

describe(computeStatueLevelEvents, () => {
  test.each([
    [RegionId.Mondstadt, 1, "1"],
    [RegionId.Snezhnaya, 8, "8"],
  ])("a region's first resonance emits level one for its city, %s", (regionId, cityId, targetId) => {
    expect.hasAssertions();

    expect(computeStatueLevelEvents(regionId, 0, 1, { [regionId]: cityId })).toStrictEqual([
      { kind: AchievementEventKind.StatueLevelReached, quantity: 1, targetId },
    ]);
  });

  test("a region whose level does not rise emits nothing", () => {
    expect.hasAssertions();

    expect(computeStatueLevelEvents(RegionId.Mondstadt, 3, 3, { mondstadt: 1 })).toStrictEqual([]);
  });

  test("a region with no city in the joined city table emits nothing", () => {
    expect.hasAssertions();

    expect(computeStatueLevelEvents(RegionId.Liyue, 0, 1, { mondstadt: 1 })).toStrictEqual([]);
  });

  test("every region the joined city table names reaches the city its own level-up achievement watches", async () => {
    expect.hasAssertions();

    const regionCityIds = await readRegionCityIds(GAME_DATA_LOCAL_BASE_URL);
    const { achievements } = await readAchievements(GAME_DATA_LOCAL_BASE_URL);
    for (const regionId of RegionIds) {
      const cityId = regionCityIds[regionId];
      if (!cityId) continue;
      const targetId = String(cityId);
      const watchingRows = achievements.filter(
        ({ trigger }) =>
          trigger.type === AchievementTriggerEventKind.TriggerCityLevelUp && trigger.parameters[0]?.includes(targetId),
      );

      expect(computeStatueLevelEvents(regionId, 0, 10, regionCityIds)).toStrictEqual([
        { kind: AchievementEventKind.StatueLevelReached, quantity: 10, targetId },
      ]);
      expect({ regionId, watchingRowCount: watchingRows.length }).toStrictEqual({ regionId, watchingRowCount: 1 });
    }
  });
});
