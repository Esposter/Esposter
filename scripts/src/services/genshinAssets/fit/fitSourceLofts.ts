import type { LoftSource } from "#src/models/genshinAssets/fit/LoftSource";
import type { Vector } from "#src/models/shared/Vector";
import type { Loft } from "genshin-engine";

import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import {
  createMaterialColourReader,
  getDiffuseTextureName,
} from "#src/services/genshinAssets/fit/createMaterialColourReader";
import { fitMeshLofts } from "#src/services/genshinAssets/fit/fitMeshLofts";
import { readOptionalTexture } from "#src/services/genshinAssets/fit/readOptionalTexture";
import { readObjMesh } from "#src/services/genshinAssets/shared/readObjMesh";
import { toRightHanded } from "#src/services/genshinAssets/shared/toRightHanded";
import { InvalidOperationError, Operation, takeOne } from "@esposter/shared";
import { join } from "node:path";

// One built mesh as lofts in its own frame, in three's axes, each in the colour its material paints it. The export's
// Groups are the mesh's submeshes in order, one material each, and a mesh with more submeshes than materials draws the
// Rest in its last
export const fitSourceLofts = async (assets: string, { materials, mesh }: LoftSource): Promise<Loft[]> => {
  const { faceGroups, faces, faceUvs, uvs, vertices } = await readObjMesh(join(assets, AssetType.Mesh, `${mesh}.obj`));
  if (materials.length === 0) throw new InvalidOperationError(Operation.Read, mesh, "draws with no exported material");
  const readers = await Promise.all(
    materials.map(async (material) => {
      const textureName = getDiffuseTextureName(material);
      const texture = textureName
        ? await readOptionalTexture(join(assets, AssetType.Texture2D, `${textureName}.png`))
        : undefined;
      return createMaterialColourReader(material, texture);
    }),
  );
  const groupMaterialMap = new Map(
    Array.from(new Set(faceGroups), (group, index) => [group, Math.min(index, materials.length - 1)] as const),
  );
  return fitMeshLofts(
    vertices.map((vertex) => toRightHanded(vertex)),
    faces,
    (face, weights): Vector => {
      const corners = takeOne(faceUvs, face).map((uv): readonly [number, number] => uvs[uv] ?? [0, 0]);
      const [u, v] = [0, 1].map((axis) =>
        corners.reduce((sum, corner, index) => sum + takeOne(corner, axis) * takeOne(weights, index), 0),
      );
      return takeOne(readers, groupMaterialMap.get(takeOne(faceGroups, face)) ?? 0)([u ?? 0, v ?? 0]);
    },
  );
};
