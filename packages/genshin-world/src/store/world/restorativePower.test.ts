import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { RegionId } from "#src/models/shared/RegionId";
import { LandmarkIdStatuePointId } from "#src/models/statue/LandmarkIdStatuePointId";
import { flushReads } from "#src/services/shared/flushReads.test";
import {
  AUTO_RECOVER_THRESHOLD_DEFAULT_PERCENT,
  AUTO_RECOVER_THRESHOLD_MAXIMUM_PERCENT,
} from "#src/services/statue/constants";
import { startTestWorldSession } from "#src/store/session/session.fixture";
import { useWorldMapStore } from "#src/store/world/map";
import { useWorldRestorativePowerStore } from "#src/store/world/restorativePower";
import { storeToRefs } from "pinia";
import { v7 } from "uuid";
import { describe, expect, test } from "vitest";
import { nextTick } from "vue";

describe(useWorldRestorativePowerStore, () => {
  test("a landmark unlocked while the session runs resonates its region, and one unlocked after it stops does not", async () => {
    expect.hasAssertions();

    startTestWorldSession({ gameDataBaseUrl: GAME_DATA_LOCAL_BASE_URL });
    const worldRestorativePowerStore = useWorldRestorativePowerStore();
    const { resonatedRegionIds } = storeToRefs(worldRestorativePowerStore);
    const { start, stop } = worldRestorativePowerStore;
    const worldMapStore = useWorldMapStore();
    const { activateLandmark } = worldMapStore;
    start(new Set());
    activateLandmark(LandmarkIdStatuePointId.WindriseStatueOfTheSeven);
    // The statue is unlocked once the rewards it pays are read
    await flushReads();

    expect(resonatedRegionIds.value).toStrictEqual([RegionId.Mondstadt]);

    stop();
    // Another landmark's unlock changes the set a listener left behind would count the statue from again
    activateLandmark(v7());
    await nextTick();

    expect(resonatedRegionIds.value).toStrictEqual([]);
  });

  test("a second session starts from the defaults the first one left", () => {
    expect.hasAssertions();

    startTestWorldSession();
    const worldRestorativePowerStore = useWorldRestorativePowerStore();
    const { autoRecoverSetting, resonatedRegionIds, restorativePower } = storeToRefs(worldRestorativePowerStore);
    const { start, stop } = worldRestorativePowerStore;
    start(new Set([LandmarkIdStatuePointId.WindriseStatueOfTheSeven]));
    autoRecoverSetting.value = { isOn: true, thresholdPercent: AUTO_RECOVER_THRESHOLD_MAXIMUM_PERCENT };
    stop();
    start(new Set());

    expect(resonatedRegionIds.value).toStrictEqual([]);
    expect(restorativePower.value.amount).toBe(0);
    expect(autoRecoverSetting.value).toStrictEqual({
      isOn: false,
      thresholdPercent: AUTO_RECOVER_THRESHOLD_DEFAULT_PERCENT,
    });
  });
});
