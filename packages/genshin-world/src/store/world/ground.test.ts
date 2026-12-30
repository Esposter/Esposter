import type { LaidRegion } from "#src/models/world/LaidRegion";

import { HOME_REALM_GROUND_HEIGHT } from "#src/services/home/constants";
import { startTestWorldSession } from "#src/store/session/session.fixture";
import { worldTables } from "#src/store/session/worldTables.fixture";
import { useWorldGroundStore } from "#src/store/world/ground";
import { TerrainFeatureKind } from "genshin-engine";
import { describe, expect, test } from "vitest";
import { shallowRef } from "vue";

describe(useWorldGroundStore, () => {
  const BASE_HEIGHT = 3;
  const PLATEAU_HEIGHT = 4;

  const setUpGround = () => {
    startTestWorldSession({
      windriseData: { ...worldTables.windriseData, baseGrounds: [{ base: BASE_HEIGHT, features: [], hills: [] }] },
    });
    const isInHomeRealm = shallowRef(false);
    const laidRegions = shallowRef<LaidRegion[]>([]);
    const worldGroundStore = useWorldGroundStore();
    worldGroundStore.start({
      getIsInHomeRealm: () => isInHomeRealm.value,
      getLaidRegions: () => laidRegions.value,
      getRegionWaters: () => [],
    });
    return { isInHomeRealm, laidRegions, worldGroundStore };
  };

  test("the ground is built again as a region's ground arrives", () => {
    expect.hasAssertions();

    const { laidRegions, worldGroundStore } = setUpGround();

    expect(worldGroundStore.getGroundHeight(0, 0)).toBe(BASE_HEIGHT);

    laidRegions.value = [
      {
        grounds: [
          {
            ground: {
              base: BASE_HEIGHT,
              features: [
                { falloff: 1, height: PLATEAU_HEIGHT, kind: TerrainFeatureKind.Plateau, radius: 10, x: 0, z: 0 },
              ],
              hills: [],
            },
          },
        ],
      },
    ];

    expect(worldGroundStore.getGroundHeight(0, 0)).toBeCloseTo(BASE_HEIGHT + PLATEAU_HEIGHT);
  });

  test("the current height function is the same one until a region's ground arrives or the realm's floor changes", () => {
    expect.hasAssertions();

    const { isInHomeRealm, laidRegions, worldGroundStore } = setUpGround();
    const heightBefore = worldGroundStore.groundHeight;

    expect(worldGroundStore.groundHeight).toBe(heightBefore);

    laidRegions.value = [{ grounds: [{ ground: { base: BASE_HEIGHT, features: [], hills: [] } }] }];
    const heightAfterGround = worldGroundStore.groundHeight;

    expect(heightAfterGround).not.toBe(heightBefore);

    isInHomeRealm.value = true;

    expect(worldGroundStore.groundHeight).not.toBe(heightAfterGround);
  });

  test("the realm's floor is flat while the player is in the realm", () => {
    expect.hasAssertions();

    const { isInHomeRealm, worldGroundStore } = setUpGround();
    isInHomeRealm.value = true;

    expect(worldGroundStore.getGroundHeight(0, 0)).toBe(HOME_REALM_GROUND_HEIGHT);
  });

  test("a ground read after the store stops is refused", () => {
    expect.hasAssertions();

    const { worldGroundStore } = setUpGround();
    worldGroundStore.stop();

    expect(() => worldGroundStore.getGroundHeight(0, 0)).toThrowErrorMatchingInlineSnapshot(
      `[NotInitializedError: WorldGroundStore is not initialized]`,
    );
  });
});
