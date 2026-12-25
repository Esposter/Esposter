import type { WaypointLandmark } from "#src/models/world/WaypointLandmark";
import type { JumpLandmark } from "#src/services/world/JumpLandmark";
import type { GroundPoint } from "genshin-engine";

import { LandmarkKind } from "#src/models/world/LandmarkKind";
import { findNearestLandmark } from "#src/services/map/findNearestLandmark";

// The Teleport Waypoint standing nearest a point among the unlocked landmarks, where a fallen team revives, or none
// When no waypoint is unlocked. A statue may stand nearer, but it is not a waypoint and takes no revive
export const findNearestTeleportWaypoint = (
  landmarks: readonly JumpLandmark[],
  point: GroundPoint,
): JumpLandmark | undefined =>
  findNearestLandmark(
    landmarks.filter((landmark): landmark is WaypointLandmark => landmark.kind === LandmarkKind.TeleportWaypoint),
    point,
  );
