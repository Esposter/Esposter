import type { Halo, SceneLayout } from "genshin-engine";

import { roundFitted } from "#src/services/genshinAssets/fit/roundFitted";
import { roundRotation } from "#src/services/genshinAssets/fit/roundRotation";
import { SCALE_DECIMALS } from "#src/services/genshinAssets/shared/constants";

// Where a witness placement stands, its numbers rounded as a published record writes them. The layout is already in
// Three's axes round the origin, so nothing is turned or moved again
export const roundPlacement = ({
  position,
  rotation,
  scale,
}: Pick<SceneLayout["placements"][number], "position" | "rotation" | "scale">): Pick<
  Halo,
  "position" | "rotation" | "scale"
> => {
  const [x = 0, y = 0, z = 0] = position.map((value) => roundFitted(value));
  const [turnX = 0, turnY = 0, turnZ = 0, turnW = 1] = rotation.map((value) => roundRotation(value));
  const [width = 1, height = 1, depth = 1] = scale.map((value) => roundFitted(value, SCALE_DECIMALS));
  return { position: [x, y, z], rotation: [turnX, turnY, turnZ, turnW], scale: [width, height, depth] };
};
