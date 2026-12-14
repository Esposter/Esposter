import type { CharacterMotionRecord } from "#src/models/character/CharacterMotion";
import type { CharacterPackReader } from "#src/models/character/CharacterPackReader";
import type { CharacterMaterialOptions, ToonNodeMaterial } from "genshin-engine";
import type { BufferGeometry, SkinnedMesh } from "three";

import { characterMotionRecordSchema } from "#src/models/character/CharacterMotion";
import { CHARACTER_MODEL_PATH, CHARACTER_MOTION_PATH } from "#src/services/character/constants";
import { decodeCharacterTextures } from "#src/services/character/decodeCharacterTextures";
import { getCharacterColourTextureIndices } from "#src/services/character/getCharacterColourTextureIndices";
import { getCharacterMaterialTextureIndices } from "#src/services/character/getCharacterMaterialTextureIndices";
import { getCharacterPmxUnitMetres } from "#src/services/character/getCharacterPmxUnitMetres";
import { createCharacterClips } from "#src/services/character/motion/createCharacterClips";
import { getResultAsync, InvalidOperationError, jsonDateParse, Operation } from "@esposter/shared";
import {
  checkTransparentTexels,
  createCharacterMaterial,
  createPmxMesh,
  createPmxTexture,
  createPmxToonTexture,
  parsePmx,
} from "genshin-engine";
import { z } from "zod";

// Validate each optional clip independently while keeping the publisher's record schema strict
const motionEntries = z.record(characterMotionRecordSchema.keyType, z.unknown());

// A character's model from its pack: the PMX is read, then every texture a material draws with, read once.
// Its texture, its sphere map and its toon ramp are each read where the file names one in the model's list.
// Each is decoded for each role it is drawn in, as a colour and as a toon ramp, since a toon is read differently.
// A material's shared toon ramp is the world's own, so no file of it is read.
// A texture the pack does not hold draws its material without it, logged once for the model.
// A listed texture that fails to arrive rejects. Optional motion can fail without losing the model.
// The model stands at its character's unit of metres, which the published measure gives its id.
export const readCharacterMesh = (
  characterPackReader: CharacterPackReader,
  {
    characterId,
    gameDataBaseUrl,
    lightUniforms,
    rampTexture,
  }: { characterId: number; gameDataBaseUrl: string } & Pick<CharacterMaterialOptions, "lightUniforms" | "rampTexture">,
): ReturnType<typeof getResultAsync<SkinnedMesh<BufferGeometry, ToonNodeMaterial[]>>> =>
  getResultAsync(async () => {
    const [modelBlob, unitMetres, motion] = await Promise.all([
      characterPackReader.readFile(CHARACTER_MODEL_PATH),
      getCharacterPmxUnitMetres(gameDataBaseUrl, characterId),
      getResultAsync(async () => {
        const file = await characterPackReader.readFile(CHARACTER_MOTION_PATH);
        if (!file) return undefined;
        const entries = motionEntries.parse(jsonDateParse(await file.text()));
        const motion: CharacterMotionRecord = {};
        for (const [name, entry] of Object.entries(entries)) {
          const clip = characterMotionRecordSchema.valueType.safeParse(entry);
          if (clip.success) motion[name] = clip.data;
          else console.warn(`Ignoring invalid motion clip ${name}`, clip.error);
        }
        return motion;
      }).match(
        (record) => record,
        (error) => {
          // Optional motion must never make a usable model disappear.
          console.error(error);
          return undefined;
        },
      ),
    ]);
    if (modelBlob === undefined)
      throw new InvalidOperationError(Operation.Read, CHARACTER_MODEL_PATH, "is no file of the pack");
    const pmxModel = parsePmx(await modelBlob.arrayBuffer());
    const drawnTextureIndices = new Set(
      pmxModel.materials.flatMap((material) => getCharacterMaterialTextureIndices(material)),
    );
    const colourTextureIndices = new Set(
      pmxModel.materials.flatMap((material) => getCharacterColourTextureIndices(material)),
    );
    const toonTextureIndices = new Set(
      pmxModel.materials.filter(({ isToonShared }) => !isToonShared).map(({ toonIndex }) => toonIndex),
    );
    const missingTexturePaths: string[] = [];
    const blobs = await Promise.all(
      pmxModel.textures.map(async (path, textureIndex) => {
        if (!drawnTextureIndices.has(textureIndex)) return undefined;
        const textureBlob = await characterPackReader.readFile(path);
        if (textureBlob === undefined) missingTexturePaths.push(path);
        return textureBlob;
      }),
    );
    if (missingTexturePaths.length > 0)
      console.warn(`The model draws untextured the textures its release lacks: ${missingTexturePaths.join(", ")}`);
    // A toon is flipped and read without sRGB, so a texture drawn both as a colour and as a toon is decoded once each
    // Way Rather than shared, where the one decoded as a toon would draw its colour flipped and unconverted
    const colourTextures = await decodeCharacterTextures(blobs, colourTextureIndices, createPmxTexture);
    const toonTextures = await decodeCharacterTextures(blobs, toonTextureIndices, createPmxToonTexture);
    const transparentTextureIndices = new Set(
      [...new Set(pmxModel.materials.map(({ textureIndex }) => textureIndex))].filter((textureIndex) => {
        const image = colourTextures[textureIndex]?.image;
        return image instanceof ImageBitmap && checkTransparentTexels(image);
      }),
    );
    const materials = pmxModel.materials.map((pmxMaterial) =>
      createCharacterMaterial({
        isTextureTransparent: transparentTextureIndices.has(pmxMaterial.textureIndex),
        lightUniforms,
        pmxMaterial,
        rampTexture,
        sphereTexture: colourTextures[pmxMaterial.sphereTextureIndex],
        texture: colourTextures[pmxMaterial.textureIndex],
        toonTexture: pmxMaterial.isToonShared ? undefined : toonTextures[pmxMaterial.toonIndex],
      }),
    );
    const mesh = createPmxMesh(pmxModel, materials, unitMetres);
    if (motion) mesh.animations = createCharacterClips(mesh.skeleton, motion);
    return mesh;
  });
