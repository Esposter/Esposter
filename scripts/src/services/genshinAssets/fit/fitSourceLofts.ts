import type { LoftSource } from "#src/models/genshinAssets/fit/LoftSource";
import type { ExportedMesh } from "#src/models/genshinAssets/shared/ExportedMesh";
import type { Loft } from "genshin-engine";

import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import {
  createMaterialPaintReader,
  getMaterialTextureNames,
} from "#src/services/genshinAssets/fit/createMaterialPaintReader";
import { fitMeshLofts } from "#src/services/genshinAssets/fit/fitMeshLofts";
import { readOptionalTexture } from "#src/services/genshinAssets/fit/readOptionalTexture";
import { readObjMesh } from "#src/services/genshinAssets/shared/readObjMesh";
import { toRightHanded } from "#src/services/genshinAssets/shared/toRightHanded";
import { parseMachineJson } from "#src/services/shared/parseMachineJson";
import { InvalidOperationError, Operation, takeOne } from "@esposter/shared";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

// A vertex's colour's channels, red, green, blue and alpha
const COLOUR_SIZE = 4;
// One built mesh as lofts in its own frame, in three's axes, each in the colour its material paints it. The export's
// Groups are the mesh's submeshes in order, one material each, and a mesh with more submeshes than materials draws the
// Rest in its last. The JSON export beside it holds what the OBJ drops, its vertices' colours, in the OBJ's own order
export const fitSourceLofts = async (assets: string, { materials, mesh }: LoftSource): Promise<Loft[]> => {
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
  return fitMeshLofts(
    vertices.map((vertex) => toRightHanded(vertex)),
    faces,
    (face, weights, up) => {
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
  );
};
