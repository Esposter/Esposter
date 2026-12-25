import type { Vector } from "#src/models/shared/Vector";
import type { StatueStack } from "genshin-engine";

import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { createFaceColourReader } from "#src/services/genshinAssets/fit/createFaceColourReader";
import { fitMeshPieces } from "#src/services/genshinAssets/fit/fitMeshPieces";
import { readTexture } from "#src/services/genshinAssets/fit/readTexture";
import { roundStack } from "#src/services/genshinAssets/fit/roundStack";
import { WEAPON_STACK_FIT_OPTIONS } from "#src/services/genshinAssets/shared/constants";
import { readObjMesh } from "#src/services/genshinAssets/shared/readObjMesh";
import { toRightHanded } from "#src/services/genshinAssets/shared/toRightHanded";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { existsSync } from "node:fs";
import { join } from "node:path";

const MESH_SUFFIX_REGEX = /_Model$/u;
// What a weapon's own texture is named past its folder: unawakened, or the one state a weapon with no awakening has
const DIFFUSE_SUFFIXES: readonly string[] = ["_01_Tex_Diffuse.png", "_Tex_Diffuse.png"];
// One held mesh as the statue kit's stacks in the mesh's own frame, the frame its prefab hangs it in at rest, painted
// By the weapon's own unawakened texture. The texture is found by the weapon's name and not by a material: a prop can
// Draw the mesh in another weapon's colours, and the materials a weapon draws its own mesh with read this one texture
// Untinted, its effects' ones too save for a couple of weapons' glow cards
export const fitWeaponModel = async (assetDirectory: string, mesh: string): Promise<StatueStack[]> => {
  const folder = mesh.replace(MESH_SUFFIX_REGEX, "");
  const diffusePath = DIFFUSE_SUFFIXES.map((suffix) =>
    join(assetDirectory, AssetType.Texture2D, `${folder}${suffix}`),
  ).find((path) => existsSync(path));
  if (!diffusePath)
    throw new InvalidOperationError(Operation.Read, mesh, "has no exported texture of its own to colour it");
  const [{ faces, faceUvs, uvs, vertices }, texture] = await Promise.all([
    readObjMesh(join(assetDirectory, AssetType.Mesh, `${mesh}.obj`)),
    readTexture(diffusePath),
  ]);
  return fitMeshPieces(
    vertices.map((vertex): Vector => toRightHanded(vertex)),
    faces,
    createFaceColourReader({ faceUvs, uvs }, texture, [1, 1, 1]),
    WEAPON_STACK_FIT_OPTIONS,
  ).flatMap(({ stacks }) => stacks.map((stack) => roundStack(stack)));
};
