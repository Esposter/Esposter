import type { PlacedGeometry, ToonNodeMaterial } from "genshin-engine";
import type { BatchedMesh } from "three";

import { PartLight } from "#src/models/world/PartLight";
import { createPlacedMesh } from "genshin-engine";

// Parts as a mesh for each light any of them gives off. A window or a lamp lies on the wall that holds it, so it is the
// One that neither casts a shadow nor takes one
export const createPartMeshes = (
  placedParts: Readonly<Record<PartLight, readonly PlacedGeometry[]>>,
  materials: Readonly<Record<PartLight, ToonNodeMaterial>>,
): BatchedMesh[] =>
  Object.values(PartLight).flatMap((light) => {
    if (placedParts[light].length === 0) return [];
    const mesh = createPlacedMesh(placedParts[light], materials[light]);
    mesh.castShadow = light !== PartLight.Glowing;
    mesh.receiveShadow = light !== PartLight.Glowing;
    return [mesh];
  });
