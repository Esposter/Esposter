import type { AssetPlacement } from "#src/models/genshinAssets/shared/AssetPlacement";

import { toPlaceMatrix } from "#src/services/genshinAssets/shared/toPlaceMatrix";
import { Vector3 } from "three";

// A mesh's vertices where one placement of it stands, in the game's own axes
export const toWorldVertices = (
  vertices: readonly (readonly [number, number, number])[],
  placement: Pick<AssetPlacement, "position" | "rotation" | "scale">,
): [number, number, number][] => {
  const matrix = toPlaceMatrix(placement);
  const vertex = new Vector3();
  return vertices.map(([x, y, z]) => vertex.set(x, y, z).applyMatrix4(matrix).toArray());
};
