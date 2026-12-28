import type { WorldPlace } from "#src/models/genshinAssets/world/WorldPlace";

import { toPlaceMatrix } from "#src/services/genshinAssets/shared/toPlaceMatrix";
import { Quaternion, Vector3 } from "three";

// A place given within another, as the place it is in what holds the other
export const composePlace = (outer: WorldPlace, inner: WorldPlace): WorldPlace => {
  const [position, rotation, scale] = [new Vector3(), new Quaternion(), new Vector3()];
  toPlaceMatrix(outer).multiply(toPlaceMatrix(inner)).decompose(position, rotation, scale);
  return { position: position.toArray(), rotation: rotation.toArray(), scale: scale.toArray() };
};
