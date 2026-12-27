import type { MeshPaint } from "#src/models/genshinAssets/fit/MeshPaint";
import type { PartSource } from "#src/models/genshinAssets/fit/PartSource";
import type { ExportedMesh } from "#src/models/genshinAssets/shared/ExportedMesh";
import type { Vector } from "#src/models/shared/Vector";
import type { SceneMaterial } from "genshin-engine";

import { LeafShaderProperty } from "#src/models/genshinAssets/fit/LeafShaderProperty";
import { StoneShaderProperty } from "#src/models/genshinAssets/fit/StoneShaderProperty";
import { TerrainShaderProperty } from "#src/models/genshinAssets/fit/TerrainShaderProperty";
import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { createLeafPaintReader } from "#src/services/genshinAssets/fit/createLeafPaintReader";
import {
  createMaterialPaintReader,
  getMaterialTextureNames,
} from "#src/services/genshinAssets/fit/createMaterialPaintReader";
import { createStonePaintReader, STONE_LAYERS } from "#src/services/genshinAssets/fit/createStonePaintReader";
import { createTerrainPaintReader, TERRAIN_LAYERS } from "#src/services/genshinAssets/fit/createTerrainPaintReader";
import { readOptionalTexture } from "#src/services/genshinAssets/fit/readOptionalTexture";
import { readObjMesh } from "#src/services/genshinAssets/shared/readObjMesh";
import { toRightHanded } from "#src/services/genshinAssets/shared/toRightHanded";
import { parseMachineJson } from "#src/services/shared/parseMachineJson";
import { InvalidOperationError, Operation, takeOne } from "@esposter/shared";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

// A vertex's colour's channels, red, green, blue and alpha
const COLOUR_SIZE = 4;
// A vertex's normal's axes, its height the second
const NORMAL_SIZE = 3;
// A value read off a face's corners at a point, by the point's weights over them
const weigh = (values: readonly number[], weights: Readonly<Vector>): number =>
  values.reduce((sum, value, index) => sum + value * takeOne(weights, index), 0);
// What a material draws at a point, by the shader it is saved for: the leaf's, which alone names a leaf's light colour,
// The terrain's, which alone reads a splat map, the stone's, which alone reads a stone's normal map, or the building's
const readMaterialPaint = async (
  assets: string,
  material: SceneMaterial,
): Promise<ReturnType<typeof createMaterialPaintReader>> => {
  const readNamedTexture = (name?: string) =>
    name ? readOptionalTexture(join(assets, AssetType.Texture2D, `${name}.png`)) : Promise.resolve(undefined);
  const { colors, textures } = material;
  if (colors[LeafShaderProperty.LightColor]) {
    const [diffuse, masks, palettes] = await Promise.all(
      [LeafShaderProperty.Diffuse, LeafShaderProperty.Masks, LeafShaderProperty.Palettes].map((slot) =>
        readNamedTexture(textures[slot]?.name),
      ),
    );
    return createLeafPaintReader(material, { diffuse, masks, palettes });
  }
  if (textures[TerrainShaderProperty.Splat]) {
    const [splat, tint, ...layers] = await Promise.all(
      [TerrainShaderProperty.Splat, TerrainShaderProperty.Tint, ...TERRAIN_LAYERS.map(({ texture }) => texture)].map(
        (slot) => readNamedTexture(textures[slot]?.name),
      ),
    );
    return createTerrainPaintReader(material, { layers, splat, tint });
  }
  const normalName = textures[StoneShaderProperty.Normal]?.name;
  if (normalName) {
    const [normal, thickness, ...layers] = await Promise.all(
      [
        normalName,
        textures[StoneShaderProperty.Thickness]?.name,
        ...STONE_LAYERS.map(({ texture }) => textures[texture]?.name),
      ].map((name) => readNamedTexture(name)),
    );
    return createStonePaintReader(material, { layers, normal, thickness });
  }
  const names = getMaterialTextureNames(material);
  const [base, cover, coverMask, mask, roomTint] = await Promise.all(
    [names.base, names.cover, names.coverMask, names.mask, names.roomTint].map((name) => readNamedTexture(name)),
  );
  return createMaterialPaintReader(material, { base, cover, coverMask, mask, roomTint });
};
// A part's mesh and what its materials paint it with. The export's groups are the mesh's submeshes in order, one
// Material each, and a mesh with more submeshes than materials draws the rest in its last. The JSON export beside it
// Holds what the OBJ drops, its vertices' colours, in the OBJ's own order
export const readMeshPaint = async (assets: string, { materials, mesh }: PartSource): Promise<MeshPaint> => {
  const [{ faceGroups, faces, faceUvs, uvs, vertices }, exportedJson] = await Promise.all([
    readObjMesh(join(assets, AssetType.Mesh, `${mesh}.obj`)),
    readFile(join(assets, AssetType.Mesh, `${mesh}.json`), "utf8"),
  ]);
  const { m_Colors: vertexColours, m_Normals: normals } = parseMachineJson<ExportedMesh>(exportedJson);
  if (materials.length === 0) throw new InvalidOperationError(Operation.Read, mesh, "draws with no exported material");
  const readers = await Promise.all(materials.map((material) => readMaterialPaint(assets, material)));
  const groupMaterialMap = new Map(
    Array.from(new Set(faceGroups), (group, index) => [group, Math.min(index, materials.length - 1)] as const),
  );
  return {
    faces,
    readFacePaint: (face, weights, up) => {
      const corners = takeOne(faceUvs, face).map((uv): readonly [number, number] => uvs[uv] ?? [0, 0]);
      const vertexColour = Array.from({ length: COLOUR_SIZE }, (_channel, channel) =>
        weigh(
          takeOne(faces, face).map((vertex) => vertexColours?.[vertex * COLOUR_SIZE + channel] ?? 1),
          weights,
        ),
      );
      return takeOne(
        readers,
        groupMaterialMap.get(takeOne(faceGroups, face)) ?? 0,
      )({
        up,
        uv: [
          weigh(
            corners.map(([u]) => u),
            weights,
          ),
          weigh(
            corners.map(([, v]) => v),
            weights,
          ),
        ],
        vertexColour,
      });
    },
    readUp: (face, weights) =>
      weigh(
        takeOne(faces, face).map((vertex) => normals[vertex * NORMAL_SIZE + 1] ?? 0),
        weights,
      ),
    vertices: vertices.map((vertex) => toRightHanded(vertex)),
  };
};
