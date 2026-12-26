import type { MeshPaint } from "#src/models/genshinAssets/fit/MeshPaint";
import type { PartSource } from "#src/models/genshinAssets/fit/PartSource";
import type { ExportedMesh } from "#src/models/genshinAssets/shared/ExportedMesh";

import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import {
  createMaterialPaintReader,
  getMaterialTextureNames,
} from "#src/services/genshinAssets/fit/createMaterialPaintReader";
import { readOptionalTexture } from "#src/services/genshinAssets/fit/readOptionalTexture";
import { readObjMesh } from "#src/services/genshinAssets/shared/readObjMesh";
import { toRightHanded } from "#src/services/genshinAssets/shared/toRightHanded";
import { parseMachineJson } from "#src/services/shared/parseMachineJson";
import { InvalidOperationError, Operation, takeOne } from "@esposter/shared";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

// A vertex's colour's channels, red, green, blue and alpha
const COLOUR_SIZE = 4;
// A part's mesh and what its materials paint it with. The export's groups are the mesh's submeshes in order, one
// Material each, and a mesh with more submeshes than materials draws the rest in its last. The JSON export beside it
// Holds what the OBJ drops, its vertices' colours, in the OBJ's own order
export const readMeshPaint = async (assets: string, { materials, mesh }: PartSource): Promise<MeshPaint> => {
  const [{ faceGroups, faces, faceUvs, uvs, vertices }, exportedJson] = await Promise.all([
    readObjMesh(join(assets, AssetType.Mesh, `${mesh}.obj`)),
    readFile(join(assets, AssetType.Mesh, `${mesh}.json`), "utf8"),
  ]);
  const { m_Colors: vertexColours } = parseMachineJson<ExportedMesh>(exportedJson);
  if (materials.length === 0) throw new InvalidOperationError(Operation.Read, mesh, "draws with no exported material");
  const readers = await Promise.all(
    materials.map(async (material) => {
      const names = getMaterialTextureNames(material);
      const [base, cover, glowMask, roomTint] = await Promise.all(
        [names.base, names.cover, names.glowMask, names.roomTint].map(async (name) =>
          name ? readOptionalTexture(join(assets, AssetType.Texture2D, `${name}.png`)) : undefined,
        ),
      );
      return createMaterialPaintReader(material, { base, cover, glowMask, roomTint });
    }),
  );
  const groupMaterialMap = new Map(
    Array.from(new Set(faceGroups), (group, index) => [group, Math.min(index, materials.length - 1)] as const),
  );
  return {
    faces,
    readFacePaint: (face, weights, up) => {
      const corners = takeOne(faceUvs, face).map((uv): readonly [number, number] => uvs[uv] ?? [0, 0]);
      const weigh = (values: readonly number[]): number =>
        values.reduce((sum, value, index) => sum + value * takeOne(weights, index), 0);
      const vertexColour = Array.from({ length: COLOUR_SIZE }, (_channel, channel) =>
        weigh(takeOne(faces, face).map((vertex) => vertexColours?.[vertex * COLOUR_SIZE + channel] ?? 1)),
      );
      return takeOne(
        readers,
        groupMaterialMap.get(takeOne(faceGroups, face)) ?? 0,
      )({ up, uv: [weigh(corners.map(([u]) => u)), weigh(corners.map(([, v]) => v))], vertexColour });
    },
    vertices: vertices.map((vertex) => toRightHanded(vertex)),
  };
};
