import { findNearestLandmark } from "#src/services/map/findNearestLandmark";
import { createStatue } from "#src/services/shared/createStatue.test";
import { describe, expect, test } from "vitest";

describe(findNearestLandmark, () => {
  const FAR_STATUE_ID = "far";
  const NEAR_STATUE_ID = "near";

  test("picks the landmark standing nearest the point, or none with no landmark loaded", () => {
    expect.hasAssertions();

    const farStatue = createStatue(FAR_STATUE_ID, 10);
    const nearStatue = createStatue(NEAR_STATUE_ID, 2);

    expect([
      findNearestLandmark([farStatue, nearStatue], { x: 0, z: 0 }),
      findNearestLandmark([], { x: 0, z: 0 }),
    ]).toStrictEqual([nearStatue, undefined]);
  });
});
