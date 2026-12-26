import type { WaypointLandmark } from "#src/models/world/WaypointLandmark";

import { LandmarkKind } from "#src/models/world/LandmarkKind";
import { LandmarkModelId } from "#src/models/world/LandmarkModelId";
import { findNearestTeleportWaypoint } from "#src/services/map/findNearestTeleportWaypoint";
import { createStatue } from "#src/services/shared/createStatue.test";
import { describe, expect, test } from "vitest";

describe(findNearestTeleportWaypoint, () => {
  const STATUE_ID = "statue";
  const FAR_WAYPOINT_ID = "far";
  const NEAR_WAYPOINT_ID = "near";

  test("game over offers revive at the nearest waypoint", () => {
    expect.hasAssertions();

    const nearStatue = createStatue(STATUE_ID, 1);
    const farWaypoint: WaypointLandmark = {
      areaId: "",
      arrival: { heightOffset: 0, position: { x: 9, z: 0 }, rotation: 0 },
      heightOffset: 0,
      id: FAR_WAYPOINT_ID,
      kind: LandmarkKind.TeleportWaypoint,
      modelId: LandmarkModelId.Waypoint,
      position: { x: 9, z: 0 },
      rotation: 0,
    };
    const nearWaypoint: WaypointLandmark = {
      ...farWaypoint,
      arrival: { heightOffset: 0, position: { x: 4, z: 0 }, rotation: 0 },
      id: NEAR_WAYPOINT_ID,
      position: { x: 4, z: 0 },
    };

    expect([
      findNearestTeleportWaypoint([nearStatue, farWaypoint, nearWaypoint], { x: 0, z: 0 }),
      findNearestTeleportWaypoint([nearStatue], { x: 0, z: 0 }),
    ]).toStrictEqual([nearWaypoint, undefined]);
  });
});
