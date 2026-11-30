import type { AvatarMaterial } from "#src/models/avatar/AvatarMaterial";
import type { AVATAR_TEXTURE_SLOTS } from "#src/services/character/avatar/constants";
import type { CharacterMaterialKind, CharacterShadingInputs } from "genshin-engine";
import type { Texture, Vector3Tuple } from "three";

import { BLACK, WHITE } from "#src/services/character/avatar/constants";
import { readColour } from "#src/services/character/avatar/readColour";
import { readOutlineOffset } from "#src/services/character/avatar/readOutlineOffset";
import { readOutlineWidthKnots } from "#src/services/character/avatar/readOutlineWidthKnots";
import { readRegionColors } from "#src/services/character/avatar/readRegionColors";
import { readRegionFloats } from "#src/services/character/avatar/readRegionFloats";
import { readSwitch } from "#src/services/character/avatar/readSwitch";
import { omitUndefined } from "@esposter/shared";
import { createFaceDraw } from "genshin-engine";

// A material's shading inputs as the game's own values give them, the values by property name and the textures by the
// Slot they are read from. A top-level input the material does not hold is left out, so the shading takes its default
// For it, and a region's value is never left out: each region takes the explicit fallback written beside it
export const createAvatarShadingInputs = (
  { colors, floats }: AvatarMaterial,
  kind: CharacterMaterialKind,
  slotTextureMap: ReadonlyMap<(typeof AVATAR_TEXTURE_SLOTS)[number]["slot"], Texture>,
): Partial<CharacterShadingInputs> => {
  const color: Vector3Tuple = readColour(colors, "_Color") ?? WHITE;
  const nameFloatMap = new Map(Object.entries(floats));
  // A key left undefined would override the shading's default with nothing, so only the keys the material holds stay
  const shadingInputs: Partial<CharacterShadingInputs> = omitUndefined({
    color,
    coolShadowMultiplyColors: readRegionColors(colors, "_CoolShadowMultColor"),
    faceDraw: createFaceDraw(
      omitUndefined({
        flipFactor: nameFloatMap.get("_FaceFlipFactor"),
        rotateOffset: nameFloatMap.get("_FaceMapRotateOffset"),
      }),
    ),
    faceMap: slotTextureMap.get("_FaceMapTex"),
    faceSoftness: nameFloatMap.get("_FaceMapSoftness"),
    isCoolShadow: readSwitch(nameFloatMap, "_UseCoolShadowColorOrTex"),
    isLightMapAo: readSwitch(nameFloatMap, "_UseLightMapColorAO"),
    // The game's outline weights its width by each vertex's colour alpha, so its width is read from the vertex, not the
    // Material
    isOutlineVertexWeighted: true,
    isVertexAo: readSwitch(nameFloatMap, "_UseVertexColorAO"),
    isVertexRampWidth: readSwitch(nameFloatMap, "_UseVertexRampWidth"),
    kind,
    lightArea: nameFloatMap.get("_LightArea"),
    lightMapTexture: slotTextureMap.get("_LightMapTex"),
    mainTexture: slotTextureMap.get("_MainTex"),
    metalDarkColor: readColour(colors, "_MTMapDarkColor"),
    metalLightColor: readColour(colors, "_MTMapLightColor"),
    metalTexture: slotTextureMap.get("_MTMap"),
    outlineOffset: readOutlineOffset(nameFloatMap),
    outlineRegions: {
      colors: readRegionColors(colors, "_OutlineColor", BLACK),
      intensities: readRegionFloats(nameFloatMap, "_OutLineIntensity"),
    },
    outlineWidthKnots: readOutlineWidthKnots(colors),
    rampTexture: slotTextureMap.get("_PackedShadowRampTex"),
    rampWidth: nameFloatMap.get("_ShadowRampWidth"),
    // A region the material holds no colour for takes the material's own, as a region with no tint of its own does
    regionTints: {
      five: readColour(colors, "_Color5") ?? color,
      four: readColour(colors, "_Color4") ?? color,
      three: readColour(colors, "_Color3") ?? color,
      two: readColour(colors, "_Color2") ?? color,
    },
    // A later region is the lightmap's to select only where the material turns it on, "_UseMaterial2" to
    // "_UseMaterial5"
    regionToggles: {
      five: readSwitch(nameFloatMap, "_UseMaterial5") ?? false,
      four: readSwitch(nameFloatMap, "_UseMaterial4") ?? false,
      three: readSwitch(nameFloatMap, "_UseMaterial3") ?? false,
      two: readSwitch(nameFloatMap, "_UseMaterial2") ?? false,
    },
    shadowMultiplyColors: readRegionColors(colors, "_FirstShadowMultColor"),
    shininess: nameFloatMap.get("_Shininess"),
    specularColor: readColour(colors, "_SpecularColor"),
    specularMultiplier: nameFloatMap.get("_SpecMulti"),
  });
  return shadingInputs;
};
