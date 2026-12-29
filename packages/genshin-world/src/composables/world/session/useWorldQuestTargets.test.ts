import type { QuestEvent } from "#src/models/quest/QuestEvent";
import type { RegionData } from "#src/models/world/RegionData";

import { useWorldQuestTargets } from "#src/composables/world/session/useWorldQuestTargets";
import { QuestObjectiveKind } from "#src/models/quest/QuestObjectiveKind";
import { RegionId } from "#src/models/shared/RegionId";
import { createRegionData } from "#src/services/quest/createRegionData.test";
import { startTestWorldSession } from "#src/store/session/session.fixture";
import { createIdleInputState } from "genshin-engine";
import { describe, expect, onTestFinished, test } from "vitest";
import { effectScope, nextTick, shallowReactive, shallowRef } from "vue";

describe(useWorldQuestTargets, () => {
  const outside = { facing: 0, x: 30, yaw: 0, z: 40 };
  const inside = { ...outside, x: 3, z: 4 };
  const visit = { kind: QuestObjectiveKind.GoTo, targetId: "place" };
  const region = createRegionData();

  const setUpTargets = () => {
    const { events } = startTestWorldSession();
    const visits: QuestEvent[] = [];
    events.on("questEvent", (event) => {
      visits.push(event);
    });
    const regionDataMap = shallowReactive(new Map<string, RegionData>());
    const mapCamera = shallowRef({ ...outside, x: 0, z: 0 });
    const scope = effectScope();
    onTestFinished(() => {
      scope.stop();
    });
    scope.run(() =>
      useWorldQuestTargets({
        inputState: createIdleInputState(),
        mapCamera,
        windrise: shallowRef({ regionDataMap, residentSpots: new Map() }),
      }),
    );
    return { mapCamera, regionDataMap, visits };
  };

  test("only the first player position can start a visit at the camera's initial coordinates", async () => {
    expect.hasAssertions();

    const { mapCamera, regionDataMap, visits } = setUpTargets();
    regionDataMap.set(region.id, region);
    await nextTick();

    expect(visits).toStrictEqual([]);

    mapCamera.value = { ...mapCamera.value };
    await nextTick();

    expect(visits).toStrictEqual([visit]);
  });

  test("a region loading after arrival credits the visit once until the player leaves and returns", async () => {
    expect.hasAssertions();

    const { mapCamera, regionDataMap, visits } = setUpTargets();
    mapCamera.value = outside;
    await nextTick();
    mapCamera.value = inside;
    await nextTick();
    regionDataMap.set(region.id, region);
    await nextTick();

    expect(visits).toStrictEqual([visit]);

    const neighbour = createRegionData({ goToPlaces: [], id: RegionId.Liyue });
    regionDataMap.set(neighbour.id, neighbour);
    await nextTick();
    mapCamera.value = outside;
    await nextTick();
    mapCamera.value = inside;
    await nextTick();

    expect(visits).toStrictEqual([visit, visit]);
  });
});
