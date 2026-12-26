import type { DumpedScenePoint } from "#src/models/genshinAssets/world/DumpedScenePoint";
import type { ScenePlace } from "#src/models/genshinAssets/world/ScenePlace";
import type { ScenePointExemplar } from "#src/models/genshinAssets/world/ScenePointExemplar";

import { toDumpedVector } from "#src/services/genshinAssets/world/toDumpedVector";

// The place a point holds in the fields named, none where it holds no position there, and facing zero where it holds
// No turn, which the dump leaves out at its default
export const toScenePlace = (
  point: DumpedScenePoint,
  { position, rotation }: Pick<ScenePointExemplar, "position" | "rotation">,
): ScenePlace | undefined => {
  const vector = point[position];
  if (typeof vector !== "object") return undefined;
  const { x = 0, y = 0, z = 0 } = toDumpedVector(vector);
  return { height: y, position: { x, z }, turnDegrees: toDumpedVector(point[rotation]).y ?? 0 };
};
