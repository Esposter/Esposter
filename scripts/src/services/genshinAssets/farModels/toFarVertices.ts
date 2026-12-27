import type { FarVertex } from "#src/models/genshinAssets/farModels/FarVertex";
import type { ExportedMesh } from "#src/models/genshinAssets/shared/ExportedMesh";
import type { Vector } from "#src/models/shared/Vector";

import { toRightHanded } from "#src/services/genshinAssets/shared/toRightHanded";
import { mapVector } from "#src/services/shared/mapVector";
import { takeOne } from "@esposter/shared";

const VERTEX_SIZE = 3;
const COLOUR_SIZE = 4;
// An exported far model's vertices, set at the place its root is saved at in the world, in its region's own frame. A
// Mesh with no colours holds nothing to be read here
export const toFarVertices = (
  {
    m_Colors: colours,
    m_Normals: normals,
    m_Vertices: vertices,
  }: Pick<ExportedMesh, "m_Colors" | "m_Normals" | "m_Vertices">,
  place: Readonly<Vector>,
  origin: Readonly<Vector>,
): FarVertex[] =>
  Array.from({ length: colours ? vertices.length / VERTEX_SIZE : 0 }, (_vertex, index) => {
    const readVector = (values: readonly number[], size: number): Vector =>
      mapVector((channel) => takeOne(values, index * size + channel));
    const point = readVector(vertices, VERTEX_SIZE);
    return {
      colour: readVector(colours ?? [], COLOUR_SIZE),
      normal: toRightHanded(readVector(normals, VERTEX_SIZE)),
      position: toRightHanded(mapVector((axis) => point[axis] + place[axis] - origin[axis])),
    };
  });
