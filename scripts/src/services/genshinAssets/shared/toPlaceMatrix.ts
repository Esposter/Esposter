import type { WorldPlace } from "#src/models/genshinAssets/world/WorldPlace";

import { Matrix4, Quaternion, Vector3 } from "three";

// The matrix that sets something down at a place, its turn made a unit one, which a rounded record's is not quite
export const toPlaceMatrix = ({ position, rotation, scale }: WorldPlace): Matrix4 =>
  new Matrix4().compose(new Vector3(...position), new Quaternion(...rotation).normalize(), new Vector3(...scale));
