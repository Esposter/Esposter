import type { AvatarMaterial } from "#src/models/avatar/AvatarMaterial";
import type { AvatarMaterialOptions } from "#src/models/avatar/AvatarMaterialOptions";
import type { AvatarMaterialRecord } from "#src/models/avatar/AvatarMaterialRecord";
import type { PmxMaterial } from "genshin-engine";
import type { Texture } from "three";

import { AVATAR_TEXTURE_SLOTS, BLACK, WHITE } from "#src/services/character/avatar/constants";
import { createAvatarShadingInputs } from "#src/services/character/avatar/createAvatarShadingInputs";
import { getMaterialKind } from "#src/services/character/avatar/getMaterialKind";
import { readColour } from "#src/services/character/avatar/readColour";
import { readMaterialValue } from "#src/services/character/avatar/readMaterialValue";
import { CharacterMaterialKind, createCharacterMaterial, OUTLINE_WIDTH_SCALE, PmxSphereMode } from "genshin-engine";

// One of the game's materials, shaded by the game's own inputs. Its PMX side is the plain one the shading reads for
// What the game's values do not give: an opaque body, outlined by the world's own outline, with no sphere map or toon
// Of its own
export const createAvatarMaterial = (
  materialName: string,
  avatarMaterial: AvatarMaterial,
  { lightUniforms, rampTexture, textureFileMap }: AvatarMaterialOptions,
  indexCount: number,
): AvatarMaterialRecord => {
  const slotTextureMap = new Map<(typeof AVATAR_TEXTURE_SLOTS)[number]["slot"], Texture>();
  for (const { slot } of AVATAR_TEXTURE_SLOTS) {
    const file = avatarMaterial.textures[slot];
    const texture = file === undefined ? undefined : textureFileMap.get(file);
    if (texture) slotTextureMap.set(slot, texture);
  }
  // The game's outline is the material's own edge, in its width; its colour is read per pixel from the material's
  // Regions, which the shading inputs carry, so the edge gives only its alpha
  const materialColour = readColour(avatarMaterial.colors, "_Color") ?? WHITE;
  const outlineColour = readMaterialValue(avatarMaterial.colors, "_OutlineColor") ?? [...BLACK, 1];
  const pmxMaterial: PmxMaterial = {
    ambientColor: [0, 0, 0],
    diffuseColor: [materialColour[0], materialColour[1], materialColour[2], 1],
    edgeColor: outlineColour,
    edgeSize: (readMaterialValue(avatarMaterial.floats, "_OutlineWidth") ?? 0) * OUTLINE_WIDTH_SCALE,
    indexCount,
    isDoubleSided: false,
    isOutlined: true,
    isToonShared: false,
    name: materialName,
    specularColor: [0, 0, 0],
    specularity: 1,
    sphereMode: PmxSphereMode.Disabled,
    sphereTextureIndex: -1,
    textureIndex: -1,
    toonIndex: -1,
  };
  const kind = getMaterialKind(materialName);
  const shadingInputs = createAvatarShadingInputs(avatarMaterial, kind, slotTextureMap);
  return {
    faceDraw: kind === CharacterMaterialKind.Face ? shadingInputs.faceDraw : undefined,
    material: createCharacterMaterial({
      lightUniforms,
      pmxMaterial,
      rampTexture,
      shadingInputs,
      texture: slotTextureMap.get("_MainTex"),
    }),
  };
};
