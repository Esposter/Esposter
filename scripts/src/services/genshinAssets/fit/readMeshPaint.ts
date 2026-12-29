import type { MeshPaint } from "#src/models/genshinAssets/fit/MeshPaint";
import type { PartSource } from "#src/models/genshinAssets/fit/PartSource";
import type { ExportedMesh } from "#src/models/genshinAssets/shared/ExportedMesh";
import type { SceneMaterial } from "genshin-engine";

import { CrystalShaderProperty } from "#src/models/genshinAssets/fit/CrystalShaderProperty";
import { EffectShaderProperty } from "#src/models/genshinAssets/fit/EffectShaderProperty";
import { IceShaderProperty } from "#src/models/genshinAssets/fit/IceShaderProperty";
import { LeafShaderProperty } from "#src/models/genshinAssets/fit/LeafShaderProperty";
import { StoneShaderProperty } from "#src/models/genshinAssets/fit/StoneShaderProperty";
import { TerrainShaderProperty } from "#src/models/genshinAssets/fit/TerrainShaderProperty";
import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { computeDotProduct } from "#src/services/genshinAssets/fit/computeDotProduct";
import { createEffectPaintReader } from "#src/services/genshinAssets/fit/createEffectPaintReader";
import { createIcePaintReader } from "#src/services/genshinAssets/fit/createIcePaintReader";
import { createLeafPaintReader } from "#src/services/genshinAssets/fit/createLeafPaintReader";
import {
  createMaterialPaintReader,
  getMaterialTextureNames,
} from "#src/services/genshinAssets/fit/createMaterialPaintReader";
import { createSheetPaintReader } from "#src/services/genshinAssets/fit/createSheetPaintReader";
import { createShineReader } from "#src/services/genshinAssets/fit/createShineReader";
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
// What a material draws at a point, by the shader it is saved for: the leaf's, which alone names a leaf's light colour,
// The terrain's, which alone reads a splat map, the stone's, which alone reads a stone's normal map, the ice's, which
// Alone reads its sides' detail, the ice sheet's, which reads the ice's top detail with no sides' and a map of its own
// Laid over it whole, the effect's, which alone drifts a third texture, or the building's, with a crystal's or a lamp's
// Glass's own light over it where its keywords draw one (`createShineReader`)
const readMaterialPaint = async (
  assets: string,
  material: SceneMaterial,
  farTints: PartSource["farTints"],
): Promise<ReturnType<typeof createMaterialPaintReader>> => {
  const readNamedTexture = (name?: string, type: AssetType = AssetType.Texture2D) =>
    name ? readOptionalTexture(join(assets, type, `${name}.png`)) : Promise.resolve(undefined);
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
    const [diffuse, normal, thickness, ...layers] = await Promise.all(
      [
        textures[StoneShaderProperty.Diffuse]?.name,
        normalName,
        textures[StoneShaderProperty.Thickness]?.name,
        ...STONE_LAYERS.map(({ texture }) => textures[texture]?.name),
      ].map((name) => readNamedTexture(name)),
    );
    return createStonePaintReader(material, { diffuse, layers, normal, thickness });
  }
  if (textures[IceShaderProperty.SideDetail]) {
    const [near, side, structure, top, underlayer] = await Promise.all(
      [
        IceShaderProperty.NearDetail,
        IceShaderProperty.SideDetail,
        IceShaderProperty.StructureDetail,
        IceShaderProperty.TopDetail,
        IceShaderProperty.Underlayer,
      ].map((slot) => readNamedTexture(textures[slot]?.name)),
    );
    return createIcePaintReader(material, { near, side, structure, top, underlayer });
  }
  if (textures[IceShaderProperty.TopDetail]) {
    const [near, sheet, top, underlayer] = await Promise.all(
      [
        IceShaderProperty.NearDetail,
        IceShaderProperty.SheetTint,
        IceShaderProperty.TopDetail,
        IceShaderProperty.Underlayer,
      ].map((slot) => readNamedTexture(textures[slot]?.name)),
    );
    if (sheet) return createSheetPaintReader(material, { near, sheet, top, underlayer });
  }
  if (textures[EffectShaderProperty.ThirdTexture]) {
    const [first, second, third] = await Promise.all(
      [EffectShaderProperty.FirstTexture, EffectShaderProperty.SecondTexture, EffectShaderProperty.ThirdTexture].map(
        (slot) => readNamedTexture(textures[slot]?.name),
      ),
    );
    return createEffectPaintReader(material, { first, second, third });
  }
  const { covers, ...names } = getMaterialTextureNames(material);
  const [base, mask, room, roomTint, firstLayer, secondLayer, layerMask, ice] = await Promise.all(
    [
      names.base,
      names.mask,
      names.room,
      names.roomTint,
      ...[
        CrystalShaderProperty.LayerTexture,
        `${CrystalShaderProperty.LayerTexture}${CrystalShaderProperty.SecondLayer}`,
        CrystalShaderProperty.LayerMask,
        CrystalShaderProperty.IceTexture,
      ].map((slot) => textures[slot]?.name),
    ].map((name) => readNamedTexture(name)),
  );
  const coverTextures = await Promise.all(
    covers.map(async (cover) => ({
      mask: await readNamedTexture(cover.mask),
      texture: await readNamedTexture(cover.texture),
    })),
  );
  const readPaint = createMaterialPaintReader(
    material,
    { base, covers: coverTextures, mask, room, roomTint },
    farTints,
  );
  const cube = await readNamedTexture(textures[CrystalShaderProperty.CubeMap]?.name, AssetType.Cubemap);
  const readShine = createShineReader(material, { cube, firstLayer, ice, layerMask, mask, secondLayer });
  if (!readShine) return readPaint;
  return (point) => {
    const paint = readPaint(point);
    return { ...paint, ...readShine(point, paint.colour) };
  };
};
// A part's mesh and what its materials paint it with. The export's groups are the mesh's submeshes in order, one
// Material each, and a mesh with more submeshes than materials draws the rest in its last. The JSON export beside it
// Holds what the OBJ drops, its vertices' colours, in the OBJ's own order
export const readMeshPaint = async (assets: string, { farTints, materials, mesh }: PartSource): Promise<MeshPaint> => {
  const [{ faceGroups, faces, faceUvs, uvs, vertices }, exportedJson] = await Promise.all([
    readObjMesh(join(assets, AssetType.Mesh, `${mesh}.obj`)),
    readFile(join(assets, AssetType.Mesh, `${mesh}.json`), "utf8"),
  ]);
  const { m_Colors: vertexColours, m_Normals: normals } = parseMachineJson<ExportedMesh>(exportedJson);
  if (materials.length === 0) throw new InvalidOperationError(Operation.Read, mesh, "draws with no exported material");
  const readers = await Promise.all(materials.map((material) => readMaterialPaint(assets, material, farTints)));
  const groupMaterialMap = new Map(
    Array.from(new Set(faceGroups), (group, index) => [group, Math.min(index, materials.length - 1)] as const),
  );
  return {
    faces,
    readFacePaint: (face, weights, up) => {
      const corners = takeOne(faceUvs, face).map((uv): readonly [number, number] => uvs[uv] ?? [0, 0]);
      const vertexColour = Array.from({ length: COLOUR_SIZE }, (_channel, channel) =>
        computeDotProduct(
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
          computeDotProduct(
            corners.map(([u]) => u),
            weights,
          ),
          computeDotProduct(
            corners.map(([, v]) => v),
            weights,
          ),
        ],
        vertexColour,
      });
    },
    readUp: (face, weights) =>
      computeDotProduct(
        takeOne(faces, face).map((vertex) => normals[vertex * NORMAL_SIZE + 1] ?? 0),
        weights,
      ),
    vertices: vertices.map((vertex) => toRightHanded(vertex)),
  };
};
