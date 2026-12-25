import type { LaidGround } from "#src/models/world/LaidGround";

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
    const regionGrounds = shallowRef<LaidGround[]>([]);
    const worldGroundStore = useWorldGroundStore();
    worldGroundStore.start({
      getIsInHomeRealm: () => isInHomeRealm.value,
      getLaidGrounds: () => regionGrounds.value,
      getRegionWaters: () => [],
    });
    return { isInHomeRealm, regionGrounds, worldGroundStore };
  };

  test("the ground is built again as a region's ground arrives", () => {
    expect.hasAssertions();

    const { regionGrounds, worldGroundStore } = setUpGround();

    expect(worldGroundStore.getGroundHeight(0, 0)).toBe(BASE_HEIGHT);

    regionGrounds.value = [
      {
        ground: {
          base: BASE_HEIGHT,
          features: [{ falloff: 1, height: PLATEAU_HEIGHT, kind: TerrainFeatureKind.Plateau, radius: 10, x: 0, z: 0 }],
          hills: [],
        },
      },
    ];

    expect(worldGroundStore.getGroundHeight(0, 0)).toBeCloseTo(BASE_HEIGHT + PLATEAU_HEIGHT);
  });

  test("the current height function is the same one until a region's ground arrives or the realm's floor changes", () => {
    expect.hasAssertions();

    const { isInHomeRealm, regionGrounds, worldGroundStore } = setUpGround();
    const heightBefore = worldGroundStore.groundHeight;

    expect(worldGroundStore.groundHeight).toBe(heightBefore);

    regionGrounds.value = [{ ground: { base: BASE_HEIGHT, features: [], hills: [] } }];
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
