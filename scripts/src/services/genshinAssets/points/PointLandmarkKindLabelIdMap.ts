import type { PointLandmarkKind } from "genshin-world";

import {
  INTERACTIVE_MAP_STATUE_LABEL_ID,
  INTERACTIVE_MAP_WAYPOINT_LABEL_ID,
} from "#src/services/genshinAssets/points/constants";
import { LandmarkKind } from "genshin-world/definitions";

// The official map's label each kind of landmark at a transport point is read from. The Statues of the New Moon are
// Filed under the Statue of The Seven's
export const PointLandmarkKindLabelIdMap: Readonly<Record<PointLandmarkKind, number>> = {
  [LandmarkKind.StatueOfTheNewMoon]: INTERACTIVE_MAP_STATUE_LABEL_ID,
  [LandmarkKind.StatueOfTheSeven]: INTERACTIVE_MAP_STATUE_LABEL_ID,
  [LandmarkKind.TeleportWaypoint]: INTERACTIVE_MAP_WAYPOINT_LABEL_ID,
};
