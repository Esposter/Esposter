import type { PartLight } from "#src/models/world/PartLight";
import type { Loft, ToonNodeMaterial } from "genshin-engine";
import type { BatchedMesh } from "three";

import { MATRIX_SIZE } from "#src/services/constants";
import { computePlacedLofts } from "#src/services/world/computePlacedLofts";
import { createPartMeshFillers } from "#src/services/world/createPartMeshFillers";
import { toPlacedGeometries } from "#src/services/world/toPlacedGeometries";
import { fillPlacedMesh } from "genshin-engine";

const PART = "";
const LOFT: Loft = {
  color: 0,
  outline: [
    [0, 1],
    [1, 1],
    [1, 0],
  ],
  rings: [[0, 0, 0, 1, 1]],
  rotation: [0, 0, 0, 1],
};
// A mesh for each light a part gives off, of one face scaled to nothing, so drawing it shows nothing and builds the
// Program every part of that light is drawn by. Drawn while the world loads, it keeps the first region to arrive from
// Building them on the frame it is first seen
export const createPartStandInMeshes = (materials: Readonly<Record<PartLight, ToonNodeMaterial>>): BatchedMesh[] => {
  const lofts: Loft[] = [
    LOFT,
    { ...LOFT, glow: [0, 0, 0] },
    { ...LOFT, shine: { color: [0, 0, 0], rimColor: [0, 0, 0], rimPower: 1 } },
  ];
  const placedLofts = computePlacedLofts({ [PART]: lofts }, new Map([[PART, new Float32Array(MATRIX_SIZE)]]));
  const fillers = createPartMeshFillers(toPlacedGeometries(placedLofts), materials);
  for (const filler of fillers) {
    fillPlacedMesh(filler);
    // Nothing of it is ever in view, so it is drawn wherever the camera looks
    filler.mesh.frustumCulled = false;
    filler.mesh.perObjectFrustumCulled = false;
  }
  return fillers.map(({ mesh }) => mesh);
};
