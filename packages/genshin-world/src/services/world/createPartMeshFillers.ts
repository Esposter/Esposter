import type { PlacedGeometry, PlacedMeshFiller, ToonNodeMaterial } from "genshin-engine";

import { PartLight } from "#src/models/world/PartLight";
import { PART_MESH_VERTEX_LIMIT } from "#src/services/constants";
import { chunkPlacedGeometries } from "#src/services/world/chunkPlacedGeometries";
import { createPlacedMeshFiller } from "genshin-engine";

// Parts as meshes of a bounded size for each light any of them gives off, each to be filled (`fillPlacedMesh`). A
// Window or a lamp lies on the wall that holds it, so it is the one that neither casts a shadow nor takes one
export const createPartMeshFillers = (
  placedParts: Readonly<Record<PartLight, readonly PlacedGeometry[]>>,
  materials: Readonly<Record<PartLight, ToonNodeMaterial>>,
): PlacedMeshFiller[] =>
  Object.values(PartLight).flatMap((light) =>
    chunkPlacedGeometries(placedParts[light], PART_MESH_VERTEX_LIMIT).map((chunk) => {
      const filler = createPlacedMeshFiller(chunk, materials[light]);
      filler.mesh.castShadow = light !== PartLight.Glowing;
      filler.mesh.receiveShadow = light !== PartLight.Glowing;
      return filler;
    }),
  );
