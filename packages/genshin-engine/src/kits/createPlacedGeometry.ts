import type { PlacedGeometry } from "#src/models/collision/PlacedGeometry";
import type { BufferGeometry } from "three";

import { mergeGeometryParts } from "#src/kits/mergeGeometryParts";

// Every copy of every geometry given as one geometry, for a thing of several parts that is itself placed many times.
// The geometries must hold the same attributes, and are copied, so each stays its owner's
export const createPlacedGeometry = (placedGeometries: readonly PlacedGeometry[]): BufferGeometry =>
  mergeGeometryParts(
    placedGeometries.flatMap(({ geometry, matrices }) =>
      matrices.map((matrix) => geometry.clone().applyMatrix4(matrix)),
    ),
  );
